import { NextResponse, type NextRequest } from "next/server";
import { getVerifiedAdmin, writeAuditLog } from "@/lib/admin-auth";
import { getAdminDb } from "@/lib/firebase-admin";
import { getClientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

function csvCell(v: unknown): string {
  let s = String(v ?? "").replace(/\r?\n/g, " ");
  // Chống CSV formula injection khi mở bằng Excel
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const admin = await getVerifiedAdmin();
  if (!admin) return new NextResponse(null, { status: 404 });

  const db = getAdminDb();
  if (!db) return new NextResponse("DB unavailable", { status: 503 });

  const type = req.nextUrl.searchParams.get("type") === "waitlist" ? "waitlist" : "subscribers";
  const rows: string[] = [];

  if (type === "waitlist") {
    const snap = await db.collection("waitlist_entries").orderBy("createdAt", "desc").limit(2000).get();
    rows.push(["productSlug", "email", "painPoint", "sourcePost"].map(csvCell).join(","));
    for (const d of snap.docs) {
      const x = d.data();
      rows.push([x.productSlug, x.email, x.painPoint, x.sourcePost].map(csvCell).join(","));
    }
  } else {
    const snap = await db.collection("subscribers").orderBy("createdAt", "desc").limit(5000).get();
    rows.push(["email", "status", "tags", "sourcePost", "leadMagnet"].map(csvCell).join(","));
    for (const d of snap.docs) {
      const x = d.data();
      const tags = Array.isArray(x.tags) ? x.tags.join("|") : "";
      rows.push([x.email, x.status, tags, x.sourcePost, x.leadMagnet].map(csvCell).join(","));
    }
  }

  await writeAuditLog({
    actorUid: admin.uid,
    action: "csv_export",
    target: type,
    ip: getClientIp(req),
  });

  // Thêm UTF-8 BOM để mở tiếng Việt chuẩn trong Excel
  return new NextResponse(`\uFEFF${rows.join("\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="xuannhadev-${type}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
