"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, ThumbsDown, ThumbsUp } from "lucide-react";

export default function PostFeedback({ postSlug }: { postSlug: string }) {
  const [voted, setVoted] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [doneMsg, setDoneMsg] = useState("");

  const send = async (kind: "helpful_yes" | "helpful_no" | "broken_link", text = "") => {
    setBusy(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postSlug, kind, note: text }),
      });
      if (res.ok) {
        if (kind === "broken_link") {
          setDoneMsg("Đã gửi báo cáo link/mã lỗi. Mình sẽ kiểm tra và cập nhật sớm!");
          setShowReport(false);
          setNote("");
        } else {
          setVoted(kind);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="my-10 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-[var(--fg)]">Bài viết này có hữu ích không?</span>
          {voted ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--success)]">
              <CheckCircle2 className="h-4 w-4" />
              Cảm ơn phản hồi của bạn!
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void send("helpful_yes")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg)] transition hover:border-[var(--accent)]"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                Có ích
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void send("helpful_no")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--fg-muted)] transition hover:text-[var(--fg)]"
              >
                <ThumbsDown className="h-3.5 w-3.5" />
                Chưa đủ rõ
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowReport((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-muted)] underline underline-offset-4 hover:text-[var(--fg)]"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Báo link hoặc mã giảm giá hỏng
        </button>
      </div>

      {doneMsg ? (
        <p className="mt-3 text-xs font-medium text-[var(--success)]">{doneMsg}</p>
      ) : null}

      {showReport ? (
        <form
          className="mt-4 flex flex-col gap-2.5 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            void send("broken_link", note.trim());
          }}
        >
          <input
            type="text"
            required
            maxLength={300}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Mô tả ngắn link hỏng, mã hết hạn hoặc lệnh bị lỗi..."
            className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2 text-xs text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[var(--fg)] px-4 py-2 text-xs font-semibold text-[var(--bg)] disabled:opacity-50"
          >
            Gửi báo lỗi
          </button>
        </form>
      ) : null}
    </div>
  );
}
