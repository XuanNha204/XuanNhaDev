import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getVerifiedAdmin, writeAuditLog } from "@/lib/admin-auth";
import {
  AffiliateLinkSchema,
  deleteAffiliateLink,
  seedAffiliatesIfEmpty,
  upsertAffiliateLink,
} from "@/lib/affiliates";
import { getClientIp, verifySameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) return new NextResponse(null, { status: 404 });
  const admin = await getVerifiedAdmin();
  if (!admin) return new NextResponse(null, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  if (typeof body === "object" && body !== null && (body as { action?: string }).action === "seed") {
    const count = await seedAffiliatesIfEmpty();
    await writeAuditLog({
      actorUid: admin.uid,
      action: "affiliate_seed",
      target: `${count} links`,
      ip: getClientIp(req),
    });
    return NextResponse.json({ ok: true, seeded: count });
  }

  const parsed = AffiliateLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Dữ liệu link không hợp lệ." },
      { status: 400 },
    );
  }

  const saved = await upsertAffiliateLink(parsed.data);
  await writeAuditLog({
    actorUid: admin.uid,
    action: "affiliate_upsert",
    target: saved.slug,
    ip: getClientIp(req),
  });
  return NextResponse.json({ ok: true, link: saved });
}

const DeleteSchema = z.object({
  slug: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
});

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) return new NextResponse(null, { status: 404 });
  const admin = await getVerifiedAdmin();
  if (!admin) return new NextResponse(null, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  const parsed = DeleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Slug không hợp lệ." }, { status: 400 });
  }

  await deleteAffiliateLink(parsed.data.slug);
  await writeAuditLog({
    actorUid: admin.uid,
    action: "affiliate_delete",
    target: parsed.data.slug,
    ip: getClientIp(req),
  });
  return NextResponse.json({ ok: true });
}
