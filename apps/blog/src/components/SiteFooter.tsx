import Link from "next/link";
import { CATEGORY_LIST, SITE } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--surface-elevated)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Link href="/" className="text-base font-semibold tracking-tight text-[var(--fg)]">
            XuanNha<span className="text-[var(--fg-muted)]">.Dev</span>
          </Link>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--fg-muted)]">
            {SITE.description}
          </p>
          <p className="mt-4 text-xs text-[var(--fg-muted)]">
            Tác giả:{" "}
            <a
              href={SITE.infoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--fg)] underline underline-offset-4"
            >
              {SITE.author.name}
            </a>{" "}
            ·{" "}
            <a
              href={SITE.author.github}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-[var(--fg)]"
            >
              GitHub
            </a>
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
            Chuyên mục
          </h2>
          <ul className="mt-3 flex list-none flex-col gap-2 p-0 text-sm text-[var(--fg-secondary)]">
            {CATEGORY_LIST.map((cat) => (
              <li key={cat.slug}>
                <Link href={`/chuyen-muc/${cat.slug}`} className="transition hover:text-[var(--fg)]">
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/tools" className="transition hover:text-[var(--fg)]">
                Công cụ & SaaS
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
            Minh bạch & Kết nối
          </h2>
          <ul className="mt-3 flex list-none flex-col gap-2 p-0 text-sm text-[var(--fg-secondary)]">
            <li>
              <Link href="/cong-khai-tiep-thi-lien-ket" className="transition hover:text-[var(--fg)]">
                Công khai tiếp thị liên kết
              </Link>
            </li>
            <li>
              <Link href="/chinh-sach-quyen-rieng-tu" className="transition hover:text-[var(--fg)]">
                Chính sách quyền riêng tư
              </Link>
            </li>
            <li>
              <Link href="/dieu-khoan" className="transition hover:text-[var(--fg)]">
                Điều khoản sử dụng
              </Link>
            </li>
            <li>
              <Link href="/lien-he" className="transition hover:text-[var(--fg)]">
                Liên hệ & Hợp tác
              </Link>
            </li>
            <li className="flex gap-3 pt-1 text-xs text-[var(--fg-muted)]">
              <a href="/rss.xml" className="hover:text-[var(--fg)]">
                RSS
              </a>
              <a href="/llms.txt" className="hover:text-[var(--fg)]">
                llms.txt
              </a>
              <a href="/sitemap.xml" className="hover:text-[var(--fg)]">
                Sitemap
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--border)] px-5 py-5 text-center text-xs text-[var(--fg-muted)]">
        © 2026 {SITE.name}. Một số liên kết sản phẩm trên trang là liên kết tiếp thị liên kết không làm tăng chi phí của bạn.
      </div>
    </footer>
  );
}
