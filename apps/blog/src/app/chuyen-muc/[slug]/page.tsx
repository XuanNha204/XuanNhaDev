import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSearchIndex } from "@/lib/posts";
import { CATEGORIES, CATEGORY_LIST, type CategorySlug } from "@/lib/site";
import SearchCatalog from "@/components/SearchCatalog";

export function generateStaticParams() {
  return CATEGORY_LIST.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORIES[slug as CategorySlug];
  if (!cat) return { title: "Không tìm thấy chuyên mục" };
  return {
    title: cat.name,
    description: cat.description,
    alternates: { canonical: `/chuyen-muc/${cat.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = CATEGORIES[slug as CategorySlug];
  if (!cat) notFound();

  const items = getSearchIndex();

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Chuyên mục
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
          {cat.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--fg-muted)]">{cat.description}</p>
      </header>
      <SearchCatalog items={items} initialCategory={cat.slug} />
    </div>
  );
}
