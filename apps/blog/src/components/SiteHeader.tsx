"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { SITE } from "@/lib/site";
import ThemeToggle from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/bai-viet", label: "Bài viết" },
  { href: "/tools", label: "Công cụ & SaaS" },
  { href: "/links", label: "Liên kết" },
  { href: "/lien-he", label: "Liên hệ" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_84%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="text-[16px] font-semibold tracking-tight text-[var(--fg)] transition hover:opacity-75"
        >
          Xnha<span className="font-medium text-[var(--fg-muted)]">.Dev</span>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-[var(--surface-subtle)] text-[var(--fg)]"
                    : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={SITE.infoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium text-[var(--fg-muted)] transition hover:text-[var(--fg)]"
          >
            Hồ sơ
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Đóng menu" : "Mở menu"}
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--fg)] md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          aria-label="Điều hướng di động"
          className="border-t border-[var(--border)] bg-[var(--bg)] px-5 py-4 md:hidden"
        >
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-[15px] font-medium text-[var(--fg)] hover:bg-[var(--surface-subtle)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={SITE.infoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[15px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-subtle)]"
              >
                <span>Hồ sơ Huỳnh Xuân Nhã</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
