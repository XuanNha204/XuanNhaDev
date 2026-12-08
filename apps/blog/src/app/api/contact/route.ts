import { NextResponse, type NextRequest } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase-admin";
import { sendContactNotification } from "@/lib/mailer";
import { checkRateLimit, getClientIp, hmacHash, verifyTurnstile } from "@/lib/security";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Tên tối thiểu 2 ký tự").max(80),
  email: z.string().trim().email("Email không hợp lệ").max(160),
  topic: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10, "Nội dung tối thiểu 10 ký tự").max(2500),
  turnstileToken: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`contact:${hmacHash(ip, "rl")}`, 4, 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau ít phút." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Vui lòng kiểm tra lại thông tin." },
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
      { ok: false, error: "Hộp thư đang được kết nối cơ sở dữ liệu. Vui lòng gửi qua email trực tiếp." },
      { status: 503 },
    );
  }

  const docRef = await db.collection("contact_messages").add({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    topic: parsed.data.topic,
    message: parsed.data.message,
    status: "new",
    ipHash: hmacHash(ip, "ip"),
    emailNotified: false,
    createdAt: FieldValue.serverTimestamp(),
  });

  const mail = await sendContactNotification({
    name: parsed.data.name,
    email: parsed.data.email,
    topic: parsed.data.topic,
    message: parsed.data.message,
  });

  if (mail.sent) {
    await docRef.set({ emailNotified: true, mailProvider: mail.provider }, { merge: true });
  }

  return NextResponse.json({ ok: true });
}
