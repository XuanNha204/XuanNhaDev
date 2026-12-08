import { NextResponse } from "next/server";
import { getVerifiedAdmin } from "@/lib/admin-auth";
import { listAffiliateLinks } from "@/lib/affiliates";
import { getAdminDb } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

function tsToIso(v: unknown): string {
  if (!v) return "";
  if (typeof v === "string") return v;
  if (typeof v === "object" && "toDate" in v && typeof (v as { toDate: () => Date }).toDate === "function") {
    return (v as { toDate: () => Date }).toDate().toISOString();
  }
  return "";
}

export async function GET() {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return new NextResponse(null, { status: 404 });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ ok: false, error: "Firebase Admin chưa sẵn sàng." }, { status: 503 });
  }

  const [affiliates, dailySnap, msgSnap, fbSnap, subSnap, waitSnap, auditSnap] = await Promise.all([
    listAffiliateLinks({ includeInactive: true, bypassCache: true }),
    db.collection("stats_daily").orderBy("date", "desc").limit(30).get(),
    db.collection("contact_messages").orderBy("createdAt", "desc").limit(50).get(),
    db.collection("post_feedback").orderBy("createdAt", "desc").limit(50).get(),
    db.collection("subscribers").orderBy("createdAt", "desc").limit(100).get(),
    db.collection("waitlist_entries").orderBy("createdAt", "desc").limit(100).get(),
    db.collection("audit_logs").orderBy("createdAt", "desc").limit(30).get(),
  ]);

  const daily = dailySnap.docs.map((d) => {
    const data = d.data();
    return {
      date: String(data.date || d.id),
      totalClicks: Number(data.totalClicks || 0),
      newSubscribers: Number(data.newSubscribers || 0),
      newWaitlist: Number(data.newWaitlist || 0),
      bySlug: (data.bySlug as Record<string, number> | undefined) ?? {},
      byPost: (data.byPost as Record<string, number> | undefined) ?? {},
    };
  });

  const clicks7d = daily.slice(0, 7).reduce((acc, d) => acc + d.totalClicks, 0);
  const clicks30d = daily.reduce((acc, d) => acc + d.totalClicks, 0);

  const byPostAgg: Record<string, number> = {};
  for (const d of daily) {
    for (const [k, v] of Object.entries(d.byPost)) {
      byPostAgg[k] = (byPostAgg[k] || 0) + Number(v || 0);
    }
  }
  const topPosts = Object.entries(byPostAgg)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([post, clicks]) => ({ post, clicks }));

  const messages = msgSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: String(data.name || ""),
      email: String(data.email || ""),
      topic: String(data.topic || ""),
      message: String(data.message || ""),
      status: String(data.status || "new"),
      createdAt: tsToIso(data.createdAt),
    };
  });

  const feedback = fbSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      postSlug: String(data.postSlug || ""),
      kind: String(data.kind || ""),
      note: String(data.note || ""),
      status: String(data.status || "open"),
      createdAt: tsToIso(data.createdAt),
    };
  });

  const subscribers = subSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      email: String(data.email || ""),
      status: String(data.status || "pending"),
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      sourcePost: String(data.sourcePost || ""),
      leadMagnet: String(data.leadMagnet || ""),
      createdAt: tsToIso(data.createdAt),
    };
  });

  const waitlist = waitSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      productSlug: String(data.productSlug || ""),
      email: String(data.email || ""),
      painPoint: String(data.painPoint || ""),
      sourcePost: String(data.sourcePost || ""),
      createdAt: tsToIso(data.createdAt),
    };
  });

  const audits = auditSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      action: String(data.action || ""),
      target: String(data.target || ""),
      createdAt: tsToIso(data.createdAt),
    };
  });

  return NextResponse.json(
    {
      ok: true,
      admin,
      summary: {
        clicks7d,
        clicks30d,
        activeSubscribers: subscribers.filter((s) => s.status === "active").length,
        pendingSubscribers: subscribers.filter((s) => s.status === "pending").length,
        unreadMessages: messages.filter((m) => m.status === "new").length,
        openBrokenLinks: feedback.filter((f) => f.kind === "broken_link" && f.status === "open").length,
        totalWaitlist: waitlist.length,
      },
      topPosts,
      affiliates,
      messages,
      feedback,
      subscribers,
      waitlist,
      audits,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
