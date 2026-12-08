import * as jsxRuntime from "react/jsx-runtime";
import { evaluate } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { ArrowUpRight, CheckCircle2, Cpu, ShieldCheck, Tag, XCircle } from "lucide-react";
import { getAffiliateBySlug } from "@/lib/affiliates";
import { formatDateVi } from "@/lib/text";
import CopyButton from "@/components/CopyButton";

function QuickVerdict({
  summary,
  bestFor,
  avoidIf,
  score,
}: {
  summary: string;
  bestFor?: string;
  avoidIf?: string;
  score?: number;
}) {
  return (
    <aside className="my-7 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Tóm tắt nhanh
        </p>
        {typeof score === "number" ? (
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--accent)]">
            Điểm đánh giá: {score}/10
          </span>
        ) : null}
      </div>
      <p className="mt-2.5 text-[15.5px] leading-relaxed text-[var(--fg)]">{summary}</p>
      {(bestFor || avoidIf) ? (
        <div className="mt-4 grid gap-3 border-t border-[var(--border)] pt-4 text-sm sm:grid-cols-2">
          {bestFor ? (
            <div className="flex gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
              <div>
                <strong className="block text-[var(--fg)]">Nên chọn nếu</strong>
                <span className="text-[var(--fg-muted)]">{bestFor}</span>
              </div>
            </div>
          ) : null}
          {avoidIf ? (
            <div className="flex gap-2">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--warning)]" />
              <div>
                <strong className="block text-[var(--fg)]">Cân nhắc tránh nếu</strong>
                <span className="text-[var(--fg-muted)]">{avoidIf}</span>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </aside>
  );
}

function ProofBox({
  testedAt,
  environment,
  metrics = [],
}: {
  testedAt: string;
  environment: string;
  metrics?: { label: string; value: string }[];
}) {
  return (
    <aside className="my-7 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[var(--success)]">
          <ShieldCheck className="h-4 w-4" />
          Bằng chứng đo đạc thực tế
        </span>
        <span className="text-[var(--fg-muted)]">Kiểm chứng: {testedAt}</span>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--fg-muted)]">
        <Cpu className="h-3.5 w-3.5 shrink-0" />
        <span>{environment}</span>
      </p>
      {metrics.length > 0 ? (
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
            >
              <dt className="text-xs text-[var(--fg-muted)]">{m.label}</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-[var(--fg)]">{m.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </aside>
  );
}

function CompareTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="my-7 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx}>
              {row.map((cell, cIdx) => (
                <td key={cIdx} className={cIdx === 0 ? "font-medium text-[var(--fg)]" : ""}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProsCons({ pros, cons }: { pros: string[]; cons: string[] }) {
  return (
    <div className="my-7 grid gap-4 sm:grid-cols-2">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="m-0 flex items-center gap-1.5 text-sm font-semibold text-[var(--success)]">
          <CheckCircle2 className="h-4 w-4" />
          Điểm mạnh
        </p>
        <ul className="mt-3 list-none space-y-2 p-0 text-sm text-[var(--fg-secondary)]">
          {pros.map((item) => (
            <li key={item} className="m-0 flex gap-2">
              <span className="text-[var(--success)]">+</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="m-0 flex items-center gap-1.5 text-sm font-semibold text-[var(--warning)]">
          <XCircle className="h-4 w-4" />
          Hạn chế cần biết
        </p>
        <ul className="mt-3 list-none space-y-2 p-0 text-sm text-[var(--fg-secondary)]">
          {cons.map((item) => (
            <li key={item} className="m-0 flex gap-2">
              <span className="text-[var(--warning)]">–</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

async function AffiliateCard({
  slug,
  placement = "inline",
  postSlug = "",
}: {
  slug: string;
  placement?: string;
  postSlug?: string;
}) {
  const link = await getAffiliateBySlug(slug);
  if (!link) return null;

  const qs = new URLSearchParams();
  if (postSlug) qs.set("post", postSlug);
  if (placement) qs.set("placement", placement);
  const href = `/go/${link.slug}${qs.toString() ? `?${qs.toString()}` : ""}`;

  return (
    <aside className="my-7 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)] p-5 shadow-xs">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--fg-muted)]">
            <span className="font-semibold text-[var(--fg)]">{link.merchant}</span>
            {link.priceHint ? <span>· {link.priceHint}</span> : null}
            {link.lastVerifiedAt ? (
              <span>· Kiểm chứng {formatDateVi(link.lastVerifiedAt)}</span>
            ) : null}
          </div>
          <p className="mt-1 text-base font-semibold text-[var(--fg)]">{link.name}</p>
          {link.tagline ? (
            <p className="mt-1 text-sm text-[var(--fg-muted)]">{link.tagline}</p>
          ) : null}
          {link.discountNote ? (
            <p className="mt-1.5 text-xs font-medium text-[var(--accent)]">{link.discountNote}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {link.couponCode ? (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs">
              <Tag className="h-3.5 w-3.5 text-[var(--accent)]" />
              <code className="!border-0 !bg-transparent !p-0 font-semibold text-[var(--fg)]">
                {link.couponCode}
              </code>
              <CopyButton value={link.couponCode} label="Copy mã" copiedLabel="Đã copy" />
            </div>
          ) : null}
          <a
            href={href}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fg)] px-4 py-2.5 text-sm font-medium !text-[var(--bg)] !no-underline transition hover:opacity-85"
          >
            <span>Xem chi tiết</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </aside>
  );
}

function PreBlock(props: React.ComponentPropsWithoutRef<"pre">) {
  const child = props.children as React.ReactElement<{ children?: string; className?: string }> | undefined;
  const codeText = typeof child?.props?.children === "string" ? child.props.children.trimEnd() : "";
  const lang = child?.props?.className?.replace(/^language-/, "") || "";

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--code-bg)]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-zinc-400">
        <span className="font-mono uppercase tracking-wider">{lang || "code"}</span>
        {codeText ? (
          <CopyButton
            value={codeText}
            label="Sao chép"
            copiedLabel="Đã chép"
            className="border-white/15 bg-white/5 text-zinc-200 hover:border-white/30"
          />
        ) : null}
      </div>
      <pre {...props} />
    </div>
  );
}

export default async function MdxContent({
  source,
  postSlug,
}: {
  source: string;
  postSlug: string;
}) {
  const { default: MDX } = await evaluate(source, {
    ...jsxRuntime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug],
  });

  return (
    <div className="prose-article">
      <MDX
        components={{
          pre: PreBlock,
          QuickVerdict,
          ProofBox,
          CompareTable,
          ProsCons,
          AffiliateCard: (props: { slug: string; placement?: string }) => (
            <AffiliateCard {...props} postSlug={postSlug} />
          ),
        }}
      />
    </div>
  );
}
