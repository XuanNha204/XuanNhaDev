import { NextResponse, type NextRequest } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getAdminDb } from "@/lib/firebase-admin";
import { checkRateLimit, getClientIp, hmacHash } from "@/lib/security";

const FeedbackSchema = z.object({
  postSlug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/i),
  kind: z.enum(["helpful_yes", "helpful_no", "broken_link"]),
  note: z.string().trim().max(300).optional().default(""),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`fb:${hmacHash(ip, "rl")}`, 10, 60_000)) {
    return NextResponse.json({ ok: false, error: "Quá nhiều phản hồi." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = FeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Phản hồi không hợp lệ." }, { status: 400 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ ok: true });
  }

  await db.collection("post_feedback").add({
    postSlug: parsed.data.postSlug,
    kind: parsed.data.kind,
    note: parsed.data.note,
    status: parsed.data.kind === "broken_link" ? "open" : "logged",
    createdAt: FieldValue.serverTimestamp(),
  });

  return NextResponse.json({ ok: true });
}
