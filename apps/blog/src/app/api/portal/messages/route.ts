import { NextResponse, type NextRequest } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getVerifiedAdmin, writeAuditLog } from "@/lib/admin-auth";
import { getAdminDb } from "@/lib/firebase-admin";
import { getClientIp, verifySameOrigin } from "@/lib/security";

const PatchSchema = z.object({
  collection: z.enum(["contact_messages", "post_feedback"]),
  id: z.string().min(4).max(80),
  status: z.enum(["new", "replied", "archived", "open", "resolved"]),
});

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) return new NextResponse(null, { status: 404 });
  const admin = await getVerifiedAdmin();
  if (!admin) return new NextResponse(null, { status: 404 });

  const db = getAdminDb();
  if (!db) return NextResponse.json({ ok: false }, { status: 503 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  await db
    .collection(parsed.data.collection)
    .doc(parsed.data.id)
    .set({ status: parsed.data.status, updatedAt: FieldValue.serverTimestamp() }, { merge: true });

  await writeAuditLog({
    actorUid: admin.uid,
    action: `${parsed.data.collection}_status`,
    target: `${parsed.data.id}:${parsed.data.status}`,
    ip: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}

const DeleteSubSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{64}$/),
});

/** Xóa dữ liệu người đăng ký theo yêu cầu (Nghị định 13/2023). */
export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) return new NextResponse(null, { status: 404 });
  const admin = await getVerifiedAdmin();
  if (!admin) return new NextResponse(null, { status: 404 });

  const db = getAdminDb();
  if (!db) return NextResponse.json({ ok: false }, { status: 503 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = DeleteSubSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  await db.collection("subscribers").doc(parsed.data.id).delete();
  await writeAuditLog({
    actorUid: admin.uid,
    action: "subscriber_delete",
    target: parsed.data.id.slice(0, 12),
    ip: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}
