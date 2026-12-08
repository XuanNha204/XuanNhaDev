import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Info, ShieldCheck } from "lucide-react";
import { getAllPosts, getPostBySlug, getRelatedPosts } from "@/lib/posts";
import { CATEGORIES, POST_FORMAT_LABEL, SITE, WAITLIST_PRODUCTS } from "@/lib/site";
import { formatDateVi } from "@/lib/text";
import MdxContent from "@/components/mdx/MdxContent";
import ReadingProgress from "@/components/ReadingProgress";
import PostFeedback from "@/components/PostFeedback";
import NewsletterBox from "@/components/NewsletterBox";
import WaitlistBox from "@/components/WaitlistBox";
import PostCard from "@/components/PostCard";

export const revalidate = 120;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Không tìm thấy bài viết" };

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/bai-viet/${post.slug}` },
    openGraph: {
      type: "article",
      url: `${SITE.url}/bai-viet/${post.slug}`,
      title: post.title,
      description: post.description,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [SITE.author.name],
      tags: post.tags,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const cat = CATEGORIES[post.category];
  const related = getRelatedPosts(post, 3);
  const waitlist = post.waitlistProduct
    ? WAITLIST_PRODUCTS.find((p) => p.slug === post.waitlistProduct)
    : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: post.title,
        description: post.description,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        inLanguage: "vi-VN",
        mainEntityOfPage: `${SITE.url}/bai-viet/${post.slug}`,
        author: {
          "@type": "Person",
          name: SITE.author.name,
          url: SITE.infoUrl,
        },
        publisher: {
          "@type": "Organization",
          name: SITE.name,
          url: SITE.url,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE.url },
          {
            "@type": "ListItem",
            position: 2,
            name: cat.name,
            item: `${SITE.url}/chuyen-muc/${cat.slug}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: `${SITE.url}/bai-viet/${post.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <Link
          href="/bai-viet"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--fg-muted)] transition hover:text-[var(--fg)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại danh sách bài viết
        </Link>

        <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
          <article>
            <header className="border-b border-[var(--border)] pb-8">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link
                  href={`/chuyen-muc/${cat.slug}`}
                  className="rounded-full bg-[var(--surface-subtle)] px-3 py-1 font-semibold text-[var(--fg)] hover:text-[var(--accent)]"
                >
                  {cat.name}
                </Link>
                <span className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[var(--fg-muted)]">
                  {POST_FORMAT_LABEL[post.format]}
                </span>
                {post.proof ? (
                  <span className="inline-flex items-center gap-1 font-medium text-[var(--success)]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Test ngày {post.proof.testedAt}
                  </span>
                ) : null}
              </div>

              <h1 className="mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-[var(--fg)] sm:text-5xl">
                {post.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg">
                {post.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--fg-muted)]">
                <span>
                  Bởi{" "}
                  <a
                    href={SITE.infoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--fg)] underline underline-offset-4"
                  >
                    {SITE.author.name}
                  </a>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Đăng {formatDateVi(post.publishedAt)}
                  {post.updatedAt !== post.publishedAt
                    ? ` · Cập nhật ${formatDateVi(post.updatedAt)}`
                    : ""}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {post.readingMinutes} phút đọc
                </span>
              </div>

              {post.hasAffiliate ? (
                <p className="mt-5 flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--fg-muted)]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                  <span>
                    Bài viết có chứa liên kết tiếp thị liên kết. Nếu bạn mua qua link, mình có thể
                    nhận một khoản hoa hồng nhỏ mà không làm tăng giá của bạn.{" "}
                    <Link href="/cong-khai-tiep-thi-lien-ket" className="underline">
                      Xem nguyên tắc đánh giá
                    </Link>
                    .
                  </span>
                </p>
              ) : null}
            </header>

            {/* TRẢ LỜI NHANH (Tốt cho người đọc vội & AI Search) */}
            {post.quickAnswer ? (
              <div className="mt-7 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] p-5">
                <p className="m-0 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  Trả lời nhanh
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg)]">{post.quickAnswer}</p>
              </div>
            ) : null}

            {/* MỤC LỤC GẬP GỌN CHO MOBILE */}
            {post.toc.length > 0 ? (
              <details className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 lg:hidden">
                <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wider text-[var(--fg)]">
                  Mục lục bài viết ({post.toc.length})
                </summary>
                <ol className="mt-3 list-none space-y-1.5 p-0 text-sm">
                  {post.toc.map((h) => (
                    <li key={h.id} className={h.depth === 3 ? "pl-3 text-xs" : ""}>
                      <a href={`#${h.id}`} className="text-[var(--fg-secondary)] hover:text-[var(--accent)]">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            ) : null}

            {/* NỘI DUNG MDX */}
            <div className="mt-8">
              <MdxContent source={post.content} postSlug={post.slug} />
            </div>

            {/* PHẢN HỒI & BÁO LINK HỎNG */}
            <PostFeedback postSlug={post.slug} />

            {/* LEAD MAGNET / NEWSLETTER */}
            <div className="my-10">
              <NewsletterBox
                leadMagnetSlug={post.leadMagnet}
                tag={post.category}
                sourcePost={post.slug}
              />
            </div>

            {/* WAITLIST SAAS NẾU BÀI CÓ GẮN */}
            {waitlist ? (
              <div className="my-10">
                <WaitlistBox product={waitlist} sourcePost={post.slug} />
              </div>
            ) : null}
          </article>

          {/* MỤC LỤC CỐ ĐỊNH TRÊN DESKTOP */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              {post.toc.length > 0 ? (
                <nav aria-label="Mục lục bài viết">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
                    Mục lục
                  </p>
                  <ul className="mt-3 list-none space-y-2 border-l border-[var(--border)] p-0 pl-3.5 text-xs leading-relaxed">
                    {post.toc.map((h) => (
                      <li key={h.id} className={h.depth === 3 ? "pl-3" : ""}>
                        <a
                          href={`#${h.id}`}
                          className="text-[var(--fg-muted)] transition hover:text-[var(--fg)]"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 text-xs">
                <p className="font-semibold text-[var(--fg)]">{SITE.author.name}</p>
                <p className="mt-1 leading-relaxed text-[var(--fg-muted)]">{SITE.author.role}</p>
                <a
                  href={SITE.infoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block font-medium text-[var(--accent)] hover:underline"
                >
                  Xem hồ sơ →
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* BÀI VIẾT LIÊN QUAN */}
        {related.length > 0 ? (
          <section className="mt-16 border-t border-[var(--border)] pt-12">
            <h2 className="text-xl font-semibold tracking-tight text-[var(--fg)]">
              Bài viết liên quan
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <PostCard key={item.slug} post={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
