import Link from "next/link";
import { FieldValue } from "firebase-admin/firestore";
import { CheckCircle2, Download, XCircle } from "lucide-react";
import { getAdminDb } from "@/lib/firebase-admin";
import { hmacHash, safeEqual } from "@/lib/security";
import { LEAD_MAGNETS } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function NewsletterConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; token?: string }>;
}) {
  const { id, token } = await searchParams;
  let verified = false;
  let downloadPath: string | null = null;
  let deliverableLabel = "Tải tài liệu";

  if (id && token && /^[a-f0-9]{64}$/.test(id)) {
    const db = getAdminDb();
    if (db) {
      const ref = db.collection("subscribers").doc(id);
      const snap = await ref.get();
      const data = snap.data();
      if (snap.exists && data?.confirmTokenHash) {
        const expected = hmacHash(token, "confirm");
        if (safeEqual(String(data.confirmTokenHash), expected)) {
          verified = true;
          await ref.set(
            {
              status: "active",
              confirmedAt: FieldValue.serverTimestamp(),
              updatedAt: FieldValue.serverTimestamp(),
            },
            { merge: true },
          );
          const magnet = data.leadMagnet ? LEAD_MAGNETS[String(data.leadMagnet)] : undefined;
          if (magnet) {
            downloadPath = magnet.downloadPath;
            deliverableLabel = magnet.deliverableLabel;
          }
        }
      }
    }
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-20 text-center">
      {verified ? (
        <div className="rounded-3xl border border-[var(--success)]/30 bg-[var(--surface)] p-8">
          <CheckCircle2 className="mx-auto h-11 w-11 text-[var(--success)]" />
          <h1 className="mt-4 text-2xl font-semibold text-[var(--fg)]">Xác nhận email thành công</h1>
          <p className="mt-2 text-sm text-[var(--fg-muted)]">
            Cảm ơn bạn đã tham gia bản tin XuanNha.Dev. Mình chỉ gửi nội dung thật sự hữu ích, không
            spam.
          </p>
          {downloadPath ? (
            <a
              href={downloadPath}
              download
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--fg)] px-6 py-3 text-sm font-semibold text-[var(--bg)]"
            >
              <Download className="h-4 w-4" />
              {deliverableLabel}
            </a>
          ) : null}
        </div>
      ) : (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8">
          <XCircle className="mx-auto h-11 w-11 text-[var(--danger)]" />
          <h1 className="mt-4 text-2xl font-semibold text-[var(--fg)]">
            Liên kết xác nhận không hợp lệ
          </h1>
          <p className="mt-2 text-sm text-[var(--fg-muted)]">
            Liên kết có thể đã hết hạn hoặc bị cắt bớt. Bạn có thể đăng ký lại ngay trên trang chủ.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-[var(--fg)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)]"
          >
            Về trang chủ
          </Link>
        </div>
      )}
    </div>
  );
}
