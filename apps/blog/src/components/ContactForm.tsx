"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import TurnstileWidget from "./TurnstileWidget";

const TOPICS = [
  "Hợp tác nội dung / Review sản phẩm",
  "Nhận dự án website / MVP",
  "Đề xuất bài viết / Hỏi kỹ thuật",
  "Khác",
];

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]!);
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetSignal, setResetSignal] = useState(0);
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errMsg, setErrMsg] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message, turnstileToken }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrMsg(data.error || "Không gửi được tin nhắn lúc này.");
        setResetSignal((n) => n + 1);
        return;
      }
      setStatus("done");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setErrMsg("Lỗi kết nối mạng. Vui lòng thử lại.");
      setResetSignal((n) => n + 1);
    }
  };

  if (status === "done") {
    return (
      <div className="rounded-3xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--success)]" />
        <h2 className="mt-3 text-xl font-semibold text-[var(--fg)]">Đã nhận lời nhắn của bạn</h2>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Cảm ơn bạn đã liên hệ. Mình sẽ xem và phản hồi qua email sớm nhất có thể.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 rounded-full border border-[var(--border-strong)] px-5 py-2 text-sm font-medium text-[var(--fg)]"
        >
          Gửi tin nhắn khác
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="block text-xs font-medium text-[var(--fg-secondary)]">
            Tên của bạn
          </label>
          <input
            id="c-name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nguyễn Văn A"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="c-email" className="block text-xs font-medium text-[var(--fg-secondary)]">
            Email phản hồi
          </label>
          <input
            id="c-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@congty.com"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="c-topic" className="block text-xs font-medium text-[var(--fg-secondary)]">
          Chủ đề
        </label>
        <select
          id="c-topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
        >
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="c-msg" className="block text-xs font-medium text-[var(--fg-secondary)]">
          Nội dung
        </label>
        <textarea
          id="c-msg"
          rows={5}
          required
          minLength={10}
          maxLength={2500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Chia sẻ ngắn gọn mục tiêu, thời gian hoặc câu hỏi của bạn..."
          className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <TurnstileWidget onToken={setTurnstileToken} resetSignal={resetSignal} />

      {status === "error" && errMsg ? (
        <p role="alert" className="m-0 text-xs font-medium text-[var(--danger)]">
          {errMsg}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--fg)] px-6 py-3 text-sm font-semibold text-[var(--bg)] transition hover:opacity-85 disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        <span>{status === "submitting" ? "Đang gửi..." : "Gửi lời nhắn"}</span>
      </button>
    </form>
  );
}
