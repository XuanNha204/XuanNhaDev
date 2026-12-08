import { NextResponse, type NextRequest } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase-admin";
import { checkRateLimit, getClientIp, hmacHash, verifyTurnstile } from "@/lib/security";
import { WAITLIST_PRODUCTS } from "@/lib/site";
import { todayKeyUtc7 } from "@/lib/text";

const VALID_SLUGS = new Set(WAITLIST_PRODUCTS.map((p) => p.slug));

const WaitlistSchema = z.object({
  productSlug: z.string().trim().refine((s) => VALID_SLUGS.has(s), "Sản phẩm không hợp lệ"),
  email: z.string().trim().email("Email không hợp lệ").max(160),
  painPoint: z.string().trim().max(400).optional().default(""),
  sourcePost: z.string().trim().max(120).optional().default("tools"),
  turnstileToken: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`waitlist:${hmacHash(ip, "rl")}`, 5, 60_000)) {
    return NextResponse.json({ ok: false, error: "Thao tác quá nhanh." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = WaitlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Thông tin chưa hợp lệ." },
      { status: 400 },
    );
  }

  const okTurnstile = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!okTurnstile) {
    return NextResponse.json(
      { ok: false, error: "Xác minh chống spam thất bại." },
      { status: 400 },
    );
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ ok: false, error: "Hệ thống đang khởi tạo DB." }, { status: 503 });
  }

  const day = todayKeyUtc7();
  await db.collection("waitlist_entries").add({
    productSlug: parsed.data.productSlug,
    email: parsed.data.email.toLowerCase(),
    painPoint: parsed.data.painPoint,
    sourcePost: parsed.data.sourcePost,
    createdAt: FieldValue.serverTimestamp(),
  });

  await db
    .collection("stats_daily")
    .doc(day)
    .set(
      { date: day, newWaitlist: FieldValue.increment(1), updatedAt: FieldValue.serverTimestamp() },
      { merge: true },
    );

  return NextResponse.json({ ok: true });
}
