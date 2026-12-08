import type { Metadata } from "next";
import { ArrowUpRight, Mail } from "lucide-react";
import { SITE } from "@/lib/site";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Liên hệ & Hợp tác",
  description: "Liên hệ với Huỳnh Xuân Nhã về hợp tác nội dung, review sản phẩm kỹ thuật hoặc dự án web.",
  alternates: { canonical: "/lien-he" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Kết nối
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
          Liên hệ & Hợp tác
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
          Nếu bạn muốn trao đổi về hợp tác nội dung, dùng thử sản phẩm kỹ thuật để review trung thực
          hoặc cần xây dựng website/MVP, hãy gửi lời nhắn bên dưới.
        </p>
        <div className="mt-5 flex flex-wrap gap-4 text-xs text-[var(--fg-muted)]">
          <a
            href={`mailto:${SITE.author.email}`}
            className="inline-flex items-center gap-1.5 font-medium text-[var(--fg)] hover:underline"
          >
            <Mail className="h-3.5 w-3.5" />
            {SITE.author.email}
          </a>
          <a
            href={SITE.infoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
          >
            Hồ sơ cá nhân (info.xuannhadev.com)
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <div className="mt-8">
        <ContactForm />
      </div>
    </div>
  );
}
