import { NextResponse, type NextRequest } from "next/server";
import {
  getAffiliateBySlug,
  recordAffiliateClick,
  resolveAffiliateRedirectUrl,
} from "@/lib/affiliates";
import { detectDevice, getClientCountry, isBotUserAgent } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const link = await getAffiliateBySlug(slug);
  if (!link) {
    return NextResponse.redirect(new URL("/bai-viet", req.url), { status: 302 });
  }

  const sp = req.nextUrl.searchParams;
  const sourcePost = (sp.get("post") || "direct").slice(0, 80);
  const placement = (sp.get("placement") || "inline").slice(0, 48);
  const utmSource = (sp.get("utm_source") || "").slice(0, 48);
  const subId = `${sourcePost}_${placement}`;

  const target = resolveAffiliateRedirectUrl(link, subId);
  if (!target) {
    return NextResponse.redirect(new URL("/bai-viet", req.url), { status: 302 });
  }

  const ua = req.headers.get("user-agent");
  if (!isBotUserAgent(ua)) {
    // Ghi thống kê không chặn tốc độ chuyển hướng người dùng
    void recordAffiliateClick({
      slug: link.slug,
      sourcePost,
      placement,
      utmSource,
      device: detectDevice(ua),
      country: getClientCountry(req),
    });
  }

  const res = NextResponse.redirect(target, { status: 302 });
  res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Referrer-Policy", "no-referrer-when-downgrade");
  return res;
}
