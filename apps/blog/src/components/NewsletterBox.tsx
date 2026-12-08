"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Download, Mail } from "lucide-react";
import { LEAD_MAGNETS } from "@/lib/site";
import TurnstileWidget from "./TurnstileWidget";

export default function NewsletterBox({
  leadMagnetSlug = "vps-cloudflare-checklist",
  tag = "vps-hosting",
  sourcePost = "home",
}: {
  leadMagnetSlug?: string;
  tag?: string;
  sourcePost?: string;
}) {
  const magnet = LEAD_MAGNETS[leadMagnetSlug] ?? LEAD_MAGNETS["vps-cloudflare-checklist"]!;
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetSignal, setResetSignal] = useState(0);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [directDownload, setDirectDownload] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setStatus("error");
      setMessage("Vui lòng đánh dấu đồng ý nhận email trước khi đăng ký.");
      return;
    }
    setStatus("submitting");
    setMessage("");
    setDirectDownload(null);

    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          consent,
          tag,
          sourcePost,
          leadMagnet: magnet.slug,
          turnstileToken,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        downloadPath?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Không thể đăng ký lúc này. Thử lại sau vài giây.");
        setResetSignal((n) => n + 1);
        return;
      }
      setStatus("done");
      setMessage(data.message || "Kiểm tra hộp thư để xác nhận email và nhận tài liệu.");
      if (data.downloadPath) setDirectDownload(data.downloadPath);
      setEmail("");
      setConsent(false);
    } catch {
      setStatus("error");
      setMessage("Lỗi kết nối mạng. Vui lòng thử lại.");
      setResetSignal((n) => n + 1);
    }
  };

  return (
    <section
      aria-label="Đăng ký nhận tài liệu và bản tin"
      className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-6 sm:p-8"
    >
      <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
        <Download className="h-3.5 w-3.5" />
        Tài liệu miễn phí
      </div>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--fg)]">{magnet.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--fg-muted)]">
        {magnet.description}
      </p>

      {status === "done" ? (
        <div className="mt-5 rounded-2xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-4 text-sm text-[var(--fg)]">
          <p className="m-0 flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
            <span>{message}</span>
          </p>
          {directDownload ? (
            <a
              href={directDownload}
              download
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--fg)] px-4 py-2 text-xs font-semibold text-[var(--bg)]"
            >
              <Download className="h-3.5 w-3.5" />
              {magnet.deliverableLabel}
            </a>
          ) : null}
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--fg-muted)]" />
              <input
                id={`nl-email-${sourcePost}`}
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email-cua-ban@gmail.com"
                aria-label="Địa chỉ email của bạn"
                className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg)] py-3 pl-10 pr-4 text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={status === "submitting"}
              className="rounded-full bg-[var(--fg)] px-6 py-3 text-sm font-semibold text-[var(--bg)] transition hover:opacity-85 disabled:opacity-50"
            >
              {status === "submitting" ? "Đang gửi..." : "Nhận tài liệu"}
            </button>
          </div>

          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--fg-muted)]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-[var(--accent)]"
            />
            <span>
              Tôi đồng ý nhận tài liệu này và bản tin định kỳ (2 tuần/lần) từ XuanNha.Dev. Có thể hủy đăng ký 1 chạm bất cứ lúc nào theo{" "}
              <Link href="/chinh-sach-quyen-rieng-tu" className="underline">
                Chính sách quyền riêng tư
              </Link>
              .
            </span>
          </label>

          <TurnstileWidget onToken={setTurnstileToken} resetSignal={resetSignal} />

          {status === "error" && message ? (
            <p role="alert" className="m-0 text-xs font-medium text-[var(--danger)]">
              {message}
            </p>
          ) : null}
        </form>
      )}
    </section>
  );
}
