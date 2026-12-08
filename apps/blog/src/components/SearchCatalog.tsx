"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Clock, Search, X } from "lucide-react";
import type { SearchItem } from "@/lib/posts";
import { CATEGORIES, CATEGORY_LIST, POST_FORMAT_LABEL, type CategorySlug, type PostFormat } from "@/lib/site";
import { formatDateVi, normalizeVi } from "@/lib/text";

export default function SearchCatalog({
  items,
  initialCategory = "all",
}: {
  items: SearchItem[];
  initialCategory?: CategorySlug | "all";
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategorySlug | "all">(initialCategory);
  const [format, setFormat] = useState<PostFormat | "all">("all");

  const filtered = useMemo(() => {
    const q = normalizeVi(query);
    return items.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (format !== "all" && item.format !== format) return false;
      if (!q) return true;
      return q.split(" ").every((word) => item.searchBlob.includes(word));
    });
  }, [items, query, category, format]);

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài viết (gõ có dấu hoặc không dấu, VD: cloudflare waf, vps)..."
            aria-label="Tìm kiếm bài viết"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pl-10 pr-10 text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Xóa từ khóa"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--fg-muted)] hover:text-[var(--fg)]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                category === "all"
                  ? "bg-[var(--fg)] text-[var(--bg)]"
                  : "border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)]"
              }`}
            >
              Tất cả chuyên mục
            </button>
            {CATEGORY_LIST.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  category === cat.slug
                    ? "bg-[var(--fg)] text-[var(--bg)]"
                    : "border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)]"
                }`}
              >
                {cat.shortName}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["all", "huong-dan", "so-sanh", "review"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  format === fmt
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {fmt === "all" ? "Mọi dạng" : POST_FORMAT_LABEL[fmt]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-[var(--fg-muted)]">
        Hiển thị <strong className="text-[var(--fg)]">{filtered.length}</strong> bài viết
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[var(--border-strong)] p-10 text-center text-sm text-[var(--fg-muted)]">
          Chưa tìm thấy bài viết khớp từ khóa. Thử đổi chuyên mục hoặc từ khóa ngắn hơn.
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const cat = CATEGORIES[item.category];
            return (
              <article
                key={item.slug}
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 font-medium text-[var(--fg)]">
                      {cat.shortName}
                    </span>
                    <span className="text-[var(--fg-muted)]">{POST_FORMAT_LABEL[item.format]}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-[var(--fg)] group-hover:text-[var(--accent)]">
                    <Link href={`/bai-viet/${item.slug}`}>{item.title}</Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                    {item.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3.5 text-xs text-[var(--fg-muted)]">
                  <time dateTime={item.publishedAt}>{formatDateVi(item.publishedAt)}</time>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {item.readingMinutes} phút
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
