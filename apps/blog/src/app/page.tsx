import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck, Tag } from "lucide-react";
import { listAffiliateLinks } from "@/lib/affiliates";
import { getAllPosts } from "@/lib/posts";
import { CATEGORY_LIST, SITE } from "@/lib/site";
import { formatDateVi } from "@/lib/text";
import PostCard from "@/components/PostCard";
import NewsletterBox from "@/components/NewsletterBox";
import CopyButton from "@/components/CopyButton";

export const revalidate = 120;

export default async function HomePage() {
  const posts = getAllPosts();
  const featured = posts.filter((p) => p.featured).slice(0, 3);
  const latest = posts.slice(0, 6);
  const tools = (await listAffiliateLinks()).filter((l) => l.featuredOnLinks).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      {/* HERO */}
      <section className="py-14 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          XuanNha.Dev · Thực chiến & Minh bạch
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--fg)] sm:text-6xl">
          VPS, AI lập trình & công cụ cho dev — chỉ viết thứ đã tự chạy thật.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
          Không viết lại quảng cáo. Mọi bài hướng dẫn, so sánh VPS, bảo mật Cloudflare và công cụ AI
          ở đây đều kèm cấu hình, số đo hoặc mã nguồn đang vận hành thật trên chính hệ thống này.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/bai-viet"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--fg)] px-6 py-3 text-sm font-semibold text-[var(--bg)] transition hover:opacity-85"
          >
            <span>Đọc bài viết</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/tools"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-3 text-sm font-medium text-[var(--fg)] transition hover:bg-[var(--surface-subtle)]"
          >
            Công cụ & SaaS sắp ra mắt
          </Link>
          <a
            href={SITE.infoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[var(--fg-muted)] transition hover:text-[var(--fg)]"
          >
            Về tác giả
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* CHUYÊN MỤC */}
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_LIST.map((cat) => (
            <Link
              key={cat.slug}
              href={`/chuyen-muc/${cat.slug}`}
              className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:border-[var(--border-strong)]"
            >
              <p className="text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--accent)]">
                {cat.name}
              </p>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* BÀI NỔI BẬT / MỚI NHẤT */}
      <section className="border-t border-[var(--border)] py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
              {featured.length > 0 ? "Bài viết nền tảng" : "Bài viết mới nhất"}
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)] sm:text-3xl">
              Hướng dẫn & Đánh giá mới cập nhật
            </h2>
          </div>
          <Link
            href="/bai-viet"
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] hover:underline"
          >
            Xem tất cả ({posts.length})
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      {/* CÔNG CỤ & ƯU ĐÃI ĐÃ KIỂM CHỨNG */}
      {tools.length > 0 ? (
        <section className="border-t border-[var(--border)] py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                Bộ công cụ đang dùng thật
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)]">
                Hạ tầng & dịch vụ khuyên dùng
              </h2>
            </div>
            <Link
              href="/cong-khai-tiep-thi-lien-ket"
              className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-muted)] underline underline-offset-4 hover:text-[var(--fg)]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Chính sách tiếp thị liên kết
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {tools.map((item) => (
              <div
                key={item.slug}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
                    <span className="font-semibold text-[var(--fg)]">{item.merchant}</span>
                    {item.priceHint ? <span>{item.priceHint}</span> : null}
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[var(--fg)]">{item.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                    {item.tagline}
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
                  {item.couponCode ? (
                    <span className="inline-flex items-center gap-1 text-xs">
                      <Tag className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <CopyButton value={item.couponCode} label={item.couponCode} copiedLabel="Đã copy" />
                    </span>
                  ) : (
                    <span className="text-[11px] text-[var(--fg-muted)]">
                      {item.lastVerifiedAt ? `Kiểm tra ${formatDateVi(item.lastVerifiedAt)}` : ""}
                    </span>
                  )}
                  <a
                    href={`/go/${item.slug}?post=home&placement=tools-grid`}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fg)] transition hover:bg-[var(--fg)] hover:text-[var(--bg)]"
                  >
                    Xem ngay
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* LEAD MAGNET & NEWSLETTER */}
      <section className="py-8">
        <NewsletterBox sourcePost="home" tag="vps-hosting" />
      </section>

      {/* THẺ TÁC GIẢ E-E-A-T */}
      <section className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--success)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Tác giả chịu trách nhiệm nội dung
          </p>
          <h2 className="mt-2 text-xl font-semibold text-[var(--fg)]">{SITE.author.name}</h2>
          <p className="mt-1 text-xs font-medium text-[var(--fg-muted)]">{SITE.author.role}</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--fg-secondary)]">
            {SITE.author.bio}
          </p>
        </div>
        <div className="mt-5 flex shrink-0 flex-wrap gap-2.5 sm:mt-0">
          <a
            href={SITE.infoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fg)] px-5 py-2.5 text-sm font-medium text-[var(--bg)]"
          >
            Xem trang Info
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <Link
            href="/lien-he"
            className="inline-flex items-center rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm font-medium text-[var(--fg)]"
          >
            Hợp tác
          </Link>
        </div>
      </section>
    </div>
  );
}
