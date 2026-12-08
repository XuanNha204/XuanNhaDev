import type { Metadata } from "next";
import { getSearchIndex } from "@/lib/posts";
import SearchCatalog from "@/components/SearchCatalog";

export const metadata: Metadata = {
  title: "Tất cả bài viết",
  description:
    "Kho bài hướng dẫn VPS, Cloudflare, AI lập trình, so sánh hosting và kinh nghiệm xây sản phẩm thực chiến.",
  alternates: { canonical: "/bai-viet" },
};

export default function ArticlesPage() {
  const items = getSearchIndex();

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Kho kiến thức
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
          Bài viết & Đánh giá thực chiến
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--fg-muted)]">
          Tìm kiếm tức thì không phân biệt dấu tiếng Việt, lọc theo chuyên mục hoặc dạng bài viết.
        </p>
      </header>
      <SearchCatalog items={items} />
    </div>
  );
}
