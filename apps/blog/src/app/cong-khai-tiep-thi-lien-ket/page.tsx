import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Công khai tiếp thị liên kết",
  description: "Nguyên tắc minh bạch về tiếp thị liên kết (affiliate) và tiêu chuẩn đánh giá trên XuanNha.Dev.",
  alternates: { canonical: "/cong-khai-tiep-thi-lien-ket" },
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--fg)]">
        Công khai tiếp thị liên kết
      </h1>
      <p className="mt-2 text-xs text-[var(--fg-muted)]">Cập nhật: 08/12/2026</p>

      <div className="prose-article mt-8">
        <p>
          <strong>{SITE.name}</strong> hoạt động độc lập và được duy trì một phần nhờ hoa hồng từ
          các chương trình tiếp thị liên kết (affiliate). Khi bạn nhấp vào liên kết dạng{" "}
          <code>/go/...</code> và đăng ký hoặc mua dịch vụ (VPS, tên miền, hosting, công cụ AI, thiết
          bị làm việc), mình có thể nhận được một khoản hoa hồng nhỏ từ nhà cung cấp.
        </p>

        <h2>Cam kết với người đọc</h2>
        <ul>
          <li>
            <strong>Không tăng giá bán:</strong> giá bạn thanh toán hoàn toàn giữ nguyên (thậm chí
            thấp hơn nếu có mã giảm giá kèm theo).
          </li>
          <li>
            <strong>Chỉ giới thiệu thứ mình hiểu và kiểm chứng:</strong> mọi nhận xét về ưu điểm và
            hạn chế đều phản ánh trải nghiệm thực tế, không nhận tiền để che giấu nhược điểm sản
            phẩm.
          </li>
          <li>
            <strong>Đánh dấu rõ ràng:</strong> mọi liên kết tiếp thị liên kết đều gắn thuộc tính{" "}
            <code>rel=&quot;sponsored nofollow&quot;</code> và được thông báo ngay đầu bài viết.
          </li>
        </ul>

        <p>
          Nếu bạn phát hiện liên kết hết hạn, mã giảm giá sai hoặc thông tin cần đính chính, vui lòng
          bấm nút <em>Báo link hỏng</em> cuối bài viết hoặc gửi email về{" "}
          <a href={`mailto:${SITE.author.email}`}>{SITE.author.email}</a>.
        </p>
      </div>
    </div>
  );
}
