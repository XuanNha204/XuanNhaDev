import Link from "next/link";
import { FieldValue } from "firebase-admin/firestore";
import { CheckCircle2, XCircle } from "lucide-react";
import { getAdminDb } from "@/lib/firebase-admin";
import { hmacHash, safeEqual } from "@/lib/security";

export const dynamic = "force-dynamic";

export default async function NewsletterUnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; token?: string }>;
}) {
  const { id, token } = await searchParams;
  let done = false;

  if (id && token && /^[a-f0-9]{64}$/.test(id)) {
    const db = getAdminDb();
    if (db) {
      const ref = db.collection("subscribers").doc(id);
      const snap = await ref.get();
      const data = snap.data();
      if (snap.exists && data?.unsubTokenHash) {
        const expected = hmacHash(token, "unsub");
        if (safeEqual(String(data.unsubTokenHash), expected)) {
          await ref.set(
            {
              status: "unsubscribed",
              unsubscribedAt: FieldValue.serverTimestamp(),
              updatedAt: FieldValue.serverTimestamp(),
            },
            { merge: true },
          );
          done = true;
        }
      }
    }
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-20 text-center">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8">
        {done ? (
          <>
            <CheckCircle2 className="mx-auto h-11 w-11 text-[var(--success)]" />
            <h1 className="mt-4 text-2xl font-semibold text-[var(--fg)]">Đã hủy đăng ký nhận tin</h1>
            <p className="mt-2 text-sm text-[var(--fg-muted)]">
              Bạn sẽ không còn nhận email định kỳ từ XuanNha.Dev nữa.
            </p>
          </>
        ) : (
          <>
            <XCircle className="mx-auto h-11 w-11 text-[var(--warning)]" />
            <h1 className="mt-4 text-2xl font-semibold text-[var(--fg)]">
              Không tìm thấy yêu cầu hủy
            </h1>
            <p className="mt-2 text-sm text-[var(--fg-muted)]">
              Liên kết hủy đăng ký không hợp lệ. Bạn có thể gửi email trực tiếp để yêu cầu xóa dữ
              liệu.
            </p>
          </>
        )}
        <Link
          href="/"
          className="mt-6 inline-block rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm font-medium text-[var(--fg)]"
        >
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
