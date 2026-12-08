import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionCookie,
  getSessionCookieOptions,
  getVerifiedAdmin,
  writeAuditLog,
} from "@/lib/admin-auth";
import { getAdminAuth } from "@/lib/firebase-admin";
import {
  checkRateLimit,
  getClientIp,
  getConfiguredAdminPath,
  hmacHash,
  safeEqual,
  verifySameOrigin,
} from "@/lib/security";

const LoginSchema = z.object({
  idToken: z.string().min(40),
  portal: z.string().min(8).max(64),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return new NextResponse(null, { status: 404 });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`admin-login:${hmacHash(ip, "rl")}`, 6, 15 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Quá nhiều lần thử đăng nhập. Vui lòng đợi 15 phút." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new NextResponse(null, { status: 404 });
  }

  const parsed = LoginSchema.safeParse(body);
  const configured = getConfiguredAdminPath();
  if (!parsed.success || !configured || !safeEqual(parsed.data.portal, configured)) {
    return new NextResponse(null, { status: 404 });
  }

  const result = await createAdminSessionCookie(parsed.data.idToken, ip);
  if ("error" in result) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 403 });
  }

  const res = NextResponse.json({ ok: true, user: result.user });
  res.cookies.set({ ...getSessionCookieOptions(), value: result.cookieValue });
  return res;
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return new NextResponse(null, { status: 404 });
  }

  const admin = await getVerifiedAdmin();
  if (admin) {
    const auth = getAdminAuth();
    if (auth) {
      await auth.revokeRefreshTokens(admin.uid).catch(() => {});
    }
    await writeAuditLog({
      actorUid: admin.uid,
      action: "admin_logout",
      target: admin.email,
      ip: getClientIp(req),
    });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return res;
}
