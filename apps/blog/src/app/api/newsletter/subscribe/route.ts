import { NextResponse, type NextRequest } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase-admin";
import { sendDoubleOptInEmail } from "@/lib/mailer";
import {
  checkRateLimit,
  generateToken,
  getClientIp,
  hmacHash,
  verifyTurnstile,
} from "@/lib/security";
import { LEAD_MAGNETS, SITE } from "@/lib/site";
import { todayKeyUtc7 } from "@/lib/text";

const SubscribeSchema = z.object({
  email: z.string().trim().email("Email không hợp lệ").max(160),
  consent: z.literal(true, { errorMap: () => ({ message: "Cần xác nhận đồng ý nhận email." }) }),
  tag: z.string().trim().max(48).optional().default("general"),
  sourcePost: z.string().trim().max(120).optional().default("home"),
  leadMagnet: z.string().trim().max(64).optional().default("vps-cloudflare-checklist"),
  turnstileToken: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`sub:${hmacHash(ip, "rl")}`, 6, 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Bạn thao tác quá nhanh. Vui lòng thử lại sau 1 phút." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = SubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Thông tin chưa hợp lệ." },
      { status: 400 },
    );
  }

  const okTurnstile = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!okTurnstile) {
    return NextResponse.json(
      { ok: false, error: "Xác minh chống spam không thành công. Vui lòng thử lại." },
      { status: 400 },
    );
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json(
      { ok: false, error: "Hệ thống lưu trữ đang được hoàn tất cấu hình. Vui lòng thử lại sau." },
      { status: 503 },
    );
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const docId = hmacHash(normalizedEmail, "subscriber");
  const confirmToken = generateToken(24);
  const unsubToken = generateToken(24);
  const magnet = LEAD_MAGNETS[parsed.data.leadMagnet];
  const day = todayKeyUtc7();

  const ref = db.collection("subscribers").doc(docId);
  const existing = await ref.get();
  const alreadyActive = existing.exists && existing.data()?.status === "active";

  await ref.set(
    {
      email: normalizedEmail,
      status: alreadyActive ? "active" : "pending",
      tags: FieldValue.arrayUnion(parsed.data.tag || "general"),
      sourcePost: parsed.data.sourcePost,
      leadMagnet: magnet?.slug || "",
      confirmTokenHash: hmacHash(confirmToken, "confirm"),
      unsubTokenHash: existing.data()?.unsubTokenHash || hmacHash(unsubToken, "unsub"),
      consentedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      ...(existing.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
    },
    { merge: true },
  );

  if (!existing.exists) {
    await db
      .collection("stats_daily")
      .doc(day)
      .set(
        { date: day, newSubscribers: FieldValue.increment(1), updatedAt: FieldValue.serverTimestamp() },
        { merge: true },
      );
  }

  if (alreadyActive) {
    return NextResponse.json({
      ok: true,
      message: "Email này đã được xác nhận trước đó. Bạn có thể tải ngay tài liệu bên dưới.",
      downloadPath: magnet?.downloadPath,
    });
  }

  const confirmUrl = `${SITE.url}/newsletter/confirm?id=${encodeURIComponent(docId)}&token=${encodeURIComponent(confirmToken)}`;
  const unsubscribeUrl = `${SITE.url}/newsletter/unsubscribe?id=${encodeURIComponent(docId)}&token=${encodeURIComponent(unsubToken)}`;

  const mailResult = await sendDoubleOptInEmail({
    to: normalizedEmail,
    confirmUrl,
    unsubscribeUrl,
    leadMagnetTitle: magnet?.title,
  });

  if (mailResult.sent) {
    return NextResponse.json({
      ok: true,
      message: "Mình đã gửi email xác nhận vào hộp thư của bạn (kiểm tra cả mục Quảng cáo/Spam).",
    });
  }

  // Fallback minh bạch nếu chưa cấu hình SMTP/Resend
  return NextResponse.json({
    ok: true,
    message: "Đã ghi nhận email đăng ký! Bạn có thể tải trực tiếp tài liệu bên dưới.",
    downloadPath: magnet?.downloadPath,
  });
}
