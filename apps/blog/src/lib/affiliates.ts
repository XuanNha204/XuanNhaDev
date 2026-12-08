import { readFileSync } from "node:fs";
import path from "node:path";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { TtlCache } from "./cache";
import { getAdminDb } from "./firebase-admin";
import { isSafeHttpUrl, todayKeyUtc7 } from "./text";

export const AffiliateStatusSchema = z.enum(["active", "paused", "expired"]);
export type AffiliateStatus = z.infer<typeof AffiliateStatusSchema>;

export const AffiliateLinkSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9][a-z0-9-]*$/, "Slug chỉ gồm chữ thường, số và dấu gạch ngang"),
  name: z.string().trim().min(2).max(120),
  merchant: z.string().trim().min(2).max(80),
  category: z.enum(["vps-hosting", "ai-cho-dev", "huong-dan", "goc-lam-viec"]).default("vps-hosting"),
  tagline: z.string().trim().max(200).default(""),
  targetUrl: z.string().trim().refine(isSafeHttpUrl, "URL đích phải là http hoặc https"),
  fallbackUrl: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((v) => v === "" || isSafeHttpUrl(v), "URL dự phòng không hợp lệ"),
  couponCode: z.string().trim().max(48).optional().default(""),
  discountNote: z.string().trim().max(120).optional().default(""),
  priceHint: z.string().trim().max(64).optional().default(""),
  subIdParam: z
    .string()
    .trim()
    .max(32)
    .optional()
    .default("")
    .refine((v) => v === "" || /^[a-zA-Z0-9_]+$/.test(v), "Tên tham số subId chỉ gồm chữ, số, gạch dưới"),
  expiresAt: z.string().trim().optional().default(""),
  lastVerifiedAt: z.string().trim().optional().default(""),
  status: AffiliateStatusSchema.default("active"),
  featuredOnLinks: z.boolean().optional().default(false),
  totalClicks: z.number().int().nonnegative().optional().default(0),
});

export type AffiliateLink = z.infer<typeof AffiliateLinkSchema>;

const CACHE_TTL_MS = 120_000;
const listCache = new TtlCache<AffiliateLink[]>(10);

function loadSeedLinks(): AffiliateLink[] {
  try {
    const file = path.join(process.cwd(), "content", "affiliates.seed.json");
    const raw = JSON.parse(readFileSync(file, "utf8")) as unknown[];
    return raw
      .map((item) => AffiliateLinkSchema.safeParse(item))
      .filter((r): r is { success: true; data: AffiliateLink } => r.success)
      .map((r) => r.data);
  } catch {
    return [];
  }
}

export function invalidateAffiliateCache(): void {
  listCache.clear();
}

export async function listAffiliateLinks(options?: {
  includeInactive?: boolean;
  bypassCache?: boolean;
}): Promise<AffiliateLink[]> {
  const cacheKey = "all";
  let all = options?.bypassCache ? undefined : listCache.get(cacheKey);

  if (!all) {
    const db = getAdminDb();
    if (db) {
      try {
        const snap = await db.collection("affiliate_links").orderBy("name").get();
        if (!snap.empty) {
          all = snap.docs
            .map((doc) => AffiliateLinkSchema.safeParse({ slug: doc.id, ...doc.data() }))
            .filter((r): r is { success: true; data: AffiliateLink } => r.success)
            .map((r) => r.data);
        } else {
          all = loadSeedLinks();
        }
      } catch (err) {
        console.error("[affiliates] Lỗi đọc Firestore, dùng seed dự phòng:", err);
        all = loadSeedLinks();
      }
    } else {
      all = loadSeedLinks();
    }
    listCache.set(cacheKey, all, CACHE_TTL_MS);
  }

  if (options?.includeInactive) return all;
  return all.filter((item) => item.status === "active");
}

export async function getAffiliateBySlug(slug: string): Promise<AffiliateLink | null> {
  const clean = slug.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]*$/.test(clean)) return null;
  const all = await listAffiliateLinks({ includeInactive: true });
  return all.find((item) => item.slug === clean) ?? null;
}

export async function upsertAffiliateLink(input: AffiliateLink): Promise<AffiliateLink> {
  const parsed = AffiliateLinkSchema.parse(input);
  const db = getAdminDb();
  if (!db) throw new Error("Firebase Admin chưa được cấu hình.");

  const ref = db.collection("affiliate_links").doc(parsed.slug);
  const existing = await ref.get();
  const payload = {
    ...parsed,
    totalClicks: existing.exists ? Number(existing.data()?.totalClicks ?? parsed.totalClicks ?? 0) : 0,
    lastVerifiedAt: parsed.lastVerifiedAt || todayKeyUtc7(),
    updatedAt: FieldValue.serverTimestamp(),
    ...(existing.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
  };
  await ref.set(payload, { merge: true });
  invalidateAffiliateCache();
  return { ...parsed, totalClicks: payload.totalClicks, lastVerifiedAt: payload.lastVerifiedAt };
}

export async function deleteAffiliateLink(slug: string): Promise<void> {
  const db = getAdminDb();
  if (!db) throw new Error("Firebase Admin chưa được cấu hình.");
  await db.collection("affiliate_links").doc(slug).delete();
  invalidateAffiliateCache();
}

export async function seedAffiliatesIfEmpty(): Promise<number> {
  const db = getAdminDb();
  if (!db) return 0;
  const snap = await db.collection("affiliate_links").limit(1).get();
  if (!snap.empty) return 0;
  const seeds = loadSeedLinks();
  const batch = db.batch();
  for (const item of seeds) {
    const ref = db.collection("affiliate_links").doc(item.slug);
    batch.set(ref, {
      ...item,
      totalClicks: 0,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
  invalidateAffiliateCache();
  return seeds.length;
}

/** Chọn URL đích hợp lệ (tự chuyển fallbackUrl nếu link paused/expired) và gắn sub_id an toàn. */
export function resolveAffiliateRedirectUrl(link: AffiliateLink, subId?: string): string | null {
  const isExpired = Boolean(link.expiresAt && new Date(link.expiresAt).getTime() < Date.now());
  const active = link.status === "active" && !isExpired;
  const chosen = active ? link.targetUrl : link.fallbackUrl || link.targetUrl;
  if (!isSafeHttpUrl(chosen)) return null;

  try {
    const u = new URL(chosen);
    if (link.subIdParam && subId) {
      const safeSub = subId.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 64);
      if (safeSub && !u.searchParams.has(link.subIdParam)) {
        u.searchParams.set(link.subIdParam, safeSub);
      }
    }
    return u.toString();
  } catch {
    return null;
  }
}

export async function recordAffiliateClick(params: {
  slug: string;
  sourcePost: string;
  placement: string;
  utmSource: string;
  device: "mobile" | "tablet" | "desktop";
  country: string;
}): Promise<void> {
  const db = getAdminDb();
  if (!db) return;

  const day = todayKeyUtc7();
  const expireDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // TTL 90 ngày
  const safePostKey = (params.sourcePost || "direct").replace(/[^\w-]/g, "_").slice(0, 64);
  const safeSlugKey = params.slug.replace(/[^\w-]/g, "_").slice(0, 64);

  try {
    const batch = db.batch();

    const eventRef = db.collection("click_events").doc();
    batch.set(eventRef, {
      slug: params.slug,
      sourcePost: params.sourcePost || "direct",
      placement: params.placement || "inline",
      utmSource: params.utmSource || "",
      device: params.device,
      country: params.country,
      createdAt: FieldValue.serverTimestamp(),
      expireAt: Timestamp.fromDate(expireDate),
    });

    const dailyRef = db.collection("stats_daily").doc(day);
    batch.set(
      dailyRef,
      {
        date: day,
        totalClicks: FieldValue.increment(1),
        [`bySlug.${safeSlugKey}`]: FieldValue.increment(1),
        [`byPost.${safePostKey}`]: FieldValue.increment(1),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    const linkRef = db.collection("affiliate_links").doc(params.slug);
    batch.set(
      linkRef,
      { totalClicks: FieldValue.increment(1) },
      { merge: true },
    );

    await batch.commit();
  } catch (err) {
    console.error("[affiliates] Không thể ghi click:", err);
  }
}
