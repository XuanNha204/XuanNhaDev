import Link from "next/link";
import { Clock, ShieldCheck } from "lucide-react";
import type { PostMeta } from "@/lib/posts";
import { CATEGORIES, POST_FORMAT_LABEL } from "@/lib/site";
import { formatDateVi } from "@/lib/text";

export default function PostCard({ post }: { post: PostMeta }) {
  const cat = CATEGORIES[post.category];
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--border-strong)]">
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href={`/chuyen-muc/${cat.slug}`}
            className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-1 font-medium text-[var(--fg)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
          >
            {cat.shortName}
          </Link>
          <span className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-[var(--fg-muted)]">
            {POST_FORMAT_LABEL[post.format]}
          </span>
          {post.proof ? (
            <span className="inline-flex items-center gap-1 text-[var(--success)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Test thật
            </span>
          ) : null}
        </div>

        <h3 className="mt-4 text-xl font-semibold leading-snug tracking-tight text-[var(--fg)] group-hover:text-[var(--accent)]">
          <Link href={`/bai-viet/${post.slug}`} className="focus:outline-none">
            {post.title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--fg-muted)]">
          {post.description}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs text-[var(--fg-muted)]">
        <time dateTime={post.updatedAt}>Cập nhật {formatDateVi(post.updatedAt)}</time>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {post.readingMinutes} phút đọc
        </span>
      </div>
    </article>
  );
}
