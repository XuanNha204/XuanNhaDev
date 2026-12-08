import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Chính sách quyền riêng tư",
  description: "Cách XuanNha.Dev thu thập, bảo vệ và cho phép xóa dữ liệu cá nhân của người dùng.",
  alternates: { canonical: "/chinh-sach-quyen-rieng-tu" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--fg)]">
        Chính sách quyền riêng tư
      </h1>
      <p className="mt-2 text-xs text-[var(--fg-muted)]">Cập nhật: 08/12/2026</p>

      <div className="prose-article mt-8">
        <p>
          Chính sách này giải thích cách <strong>{SITE.name}</strong> (do {SITE.author.name} vận
          hành) thu thập và bảo vệ dữ liệu cá nhân phù hợp với Nghị định 13/2023/NĐ-CP và Luật Bảo
          vệ dữ liệu cá nhân.
        </p>

        <h2>1. Dữ liệu chúng tôi thu thập</h2>
        <ul>
          <li>
            <strong>Đăng ký nhận tin / tài liệu / danh sách chờ SaaS:</strong> địa chỉ email, chuyên
            mục quan tâm, câu trả lời khảo sát (nếu bạn tự nguyện điền) và thời điểm bạn đánh dấu
            đồng ý.
          </li>
          <li>
            <strong>Biểu mẫu liên hệ:</strong> tên, email, chủ đề và nội dung bạn gửi.
          </li>
          <li>
            <strong>Thống kê ẩn danh:</strong> lượt truy cập tổng hợp qua Cloudflare Web Analytics
            (không dùng cookie theo dõi cá nhân) và lượt bấm liên kết <code>/go/*</code> (không lưu
            địa chỉ IP gốc).
          </li>
        </ul>

        <h2>2. Cách lưu trữ và bảo vệ</h2>
        <p>
          Dữ liệu được lưu trên Google Cloud Firestore, chỉ truy cập từ máy chủ bảo vệ phía sau
          Cloudflare WAF và kết nối mã hóa HTTPS. Chúng tôi không bán hoặc chia sẻ danh sách email
          cho bên thứ ba.
        </p>

        <h2>3. Quyền hủy đăng ký và xóa dữ liệu</h2>
        <p>
          Bạn có thể hủy đăng ký nhận email bằng 1 chạm qua đường dẫn cuối mỗi thư, hoặc gửi yêu cầu
          xóa toàn bộ dữ liệu cá nhân về{" "}
          <a href={`mailto:${SITE.author.email}`}>{SITE.author.email}</a>. Yêu cầu sẽ được xử lý
          trong vòng 72 giờ.
        </p>
      </div>
    </div>
  );
}
