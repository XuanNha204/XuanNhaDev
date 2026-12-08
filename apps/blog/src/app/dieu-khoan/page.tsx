import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: "Điều khoản sử dụng nội dung, mã nguồn ví dụ và công cụ miễn phí trên XuanNha.Dev.",
  alternates: { canonical: "/dieu-khoan" },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--fg)]">Điều khoản sử dụng</h1>
      <p className="mt-2 text-xs text-[var(--fg-muted)]">Cập nhật: 08/12/2026</p>

      <div className="prose-article mt-8">
        <p>
          Khi truy cập và sử dụng nội dung trên <strong>{SITE.name}</strong>, bạn đồng ý với các
          nguyên tắc sau:
        </p>
        <ul>
          <li>
            <strong>Mục đích tham khảo kỹ thuật:</strong> các câu lệnh cấu hình máy chủ, tường lửa,
            mã nguồn mẫu và số liệu so sánh được cung cấp theo kinh nghiệm thực tế tại thời điểm
            viết. Vui lòng luôn sao lưu hệ thống trước khi áp dụng lên môi trường production.
          </li>
          <li>
            <strong>Giá và chính sách bên thứ ba:</strong> bảng giá VPS, hosting, công cụ AI và điều
            khoản dịch vụ có thể thay đổi bởi nhà cung cấp bất cứ lúc nào.
          </li>
          <li>
            <strong>Bản quyền nội dung:</strong> bạn được trích dẫn ngắn kèm nguồn về{" "}
            <code>xuannhadev.com</code>, vui lòng không sao chép nguyên văn toàn bộ bài viết.
          </li>
        </ul>
      </div>
    </div>
  );
}
