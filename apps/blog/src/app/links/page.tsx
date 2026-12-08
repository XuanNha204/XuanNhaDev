import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Download, Sparkles, Tag, User } from "lucide-react";
import { listAffiliateLinks } from "@/lib/affiliates";
import { getAllPosts } from "@/lib/posts";
import { SITE } from "@/lib/site";
import CopyButton from "@/components/CopyButton";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Liên kết nhanh — Công cụ & Bài viết nổi bật",
  description:
    "Tổng hợp công cụ VPS, AI lập trình, mã giảm giá mới nhất và tài liệu miễn phí từ kênh XuanNha.Dev.",
  alternates: { canonical: "/links" },
};

export default async function LinksBioPage() {
  const tools = (await listAffiliateLinks()).filter((l) => l.featuredOnLinks);
  const recentPosts = getAllPosts().slice(0, 3);

  return (
    <div className="mx-auto max-w-lg px-5 py-12">
      <header className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
          XuanNha.Dev
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--fg)]">
          {SITE.author.name}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--fg-muted)]">
          VPS · AI lập trình · Hướng dẫn thực chiến
        </p>
      </header>

      <div className="mt-8 space-y-3">
        <Link
          href="/#main-content"
          className="flex items-center justify-between rounded-2xl bg-[var(--fg)] px-5 py-4 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90"
        >
          <span className="flex items-center gap-2.5">
            <Download className="h-4 w-4" />
            Nhận Checklist bảo mật VPS + Cloudflare miễn phí
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </Link>

        <a
          href={SITE.infoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-4 text-sm font-medium text-[var(--fg)] transition hover:bg-[var(--surface-subtle)]"
        >
          <span className="flex items-center gap-2.5">
            <User className="h-4 w-4 text-[var(--accent)]" />
            Trang giới thiệu nghệ thuật (info.xuannhadev.com)
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
        </a>

        <Link
          href="/tools"
          className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-sm font-medium text-[var(--fg)] transition hover:bg-[var(--surface-subtle)]"
        >
          <span className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            Công cụ miễn phí & Danh sách chờ SaaS
          </span>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
        </Link>
      </div>

      {tools.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
            Công cụ & dịch vụ khuyên dùng
          </h2>
          <div className="mt-3 space-y-3">
            {tools.map((item) => (
              <div
                key={item.slug}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--fg)]">{item.name}</p>
                    <p className="mt-0.5 text-xs text-[var(--fg-muted)]">{item.tagline}</p>
                  </div>
                  <a
                    href={`/go/${item.slug}?post=links&placement=bio&utm_source=social`}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="shrink-0 rounded-full bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)]"
                  >
                    Mở ↗
                  </a>
                </div>
                {item.couponCode ? (
                  <div className="mt-3 flex items-center gap-2 border-t border-[var(--border)] pt-2.5 text-xs">
                    <Tag className="h-3.5 w-3.5 text-[var(--accent)]" />
                    <span className="text-[var(--fg-muted)]">Mã:</span>
                    <CopyButton value={item.couponCode} label={item.couponCode} copiedLabel="Đã copy" />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
          Bài viết mới nhất
        </h2>
        <div className="mt-3 space-y-2.5">
          {recentPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/bai-viet/${post.slug}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 text-sm font-medium text-[var(--fg)] transition hover:border-[var(--border-strong)]"
            >
              <span className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
                <span className="line-clamp-2">{post.title}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
