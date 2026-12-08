"use client";

import { useState } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import type { WaitlistProductDef } from "@/lib/site";
import TurnstileWidget from "./TurnstileWidget";

export default function WaitlistBox({
  product,
  sourcePost = "tools",
}: {
  product: WaitlistProductDef;
  sourcePost?: string;
}) {
  const [email, setEmail] = useState("");
  const [painPoint, setPainPoint] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetSignal, setResetSignal] = useState(0);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug: product.slug,
          email,
          painPoint,
          sourcePost,
          turnstileToken,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setError(data.error || "Chưa thể lưu đăng ký, thử lại sau.");
        setResetSignal((n) => n + 1);
        return;
      }
      setStatus("done");
      setEmail("");
      setPainPoint("");
    } catch {
      setStatus("error");
      setError("Lỗi kết nối mạng.");
      setResetSignal((n) => n + 1);
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
          <Sparkles className="h-3.5 w-3.5" />
          {product.status}
        </span>
      </div>
      <h3 className="mt-2 text-lg font-semibold tracking-tight text-[var(--fg)]">{product.name}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-muted)]">{product.pitch}</p>

      {status === "done" ? (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-[var(--success)]/10 px-4 py-3 text-sm font-medium text-[var(--fg)]">
          <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
          Đã ghi nhận vào danh sách chờ. Cảm ơn góp ý thực tế của bạn!
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--fg-secondary)]">
              {product.question}
            </label>
            <textarea
              rows={2}
              value={painPoint}
              onChange={(e) => setPainPoint(e.target.value)}
              placeholder={product.placeholder}
              maxLength={400}
              className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email nhận bản thử nghiệm sớm"
              aria-label="Email đăng ký danh sách chờ"
              className="flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === "submitting"}
              className="rounded-full bg-[var(--fg)] px-5 py-2.5 text-sm font-medium text-[var(--bg)] transition hover:opacity-85 disabled:opacity-50"
            >
              {status === "submitting" ? "Đang gửi..." : "Đăng ký chờ"}
            </button>
          </div>
          <TurnstileWidget onToken={setTurnstileToken} resetSignal={resetSignal} />
          {status === "error" && error ? (
            <p role="alert" className="m-0 text-xs text-[var(--danger)]">
              {error}
            </p>
          ) : null}
        </form>
      )}
    </div>
  );
}
