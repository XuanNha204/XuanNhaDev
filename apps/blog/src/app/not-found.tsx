import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60svh] max-w-xl flex-col items-center justify-center px-5 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--fg-muted)]">
        404
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--fg)]">
        Không tìm thấy trang
      </h1>
      <p className="mt-2 text-sm text-[var(--fg-muted)]">
        Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-[var(--fg)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)]"
      >
        Về trang chủ
      </Link>
    </div>
  );
}
