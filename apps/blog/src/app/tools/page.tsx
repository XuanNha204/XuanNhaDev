import type { Metadata } from "next";
import { WAITLIST_PRODUCTS } from "@/lib/site";
import StackCostCalculator from "@/components/StackCostCalculator";
import WaitlistBox from "@/components/WaitlistBox";

export const metadata: Metadata = {
  title: "Công cụ miễn phí & Danh sách chờ SaaS",
  description:
    "Bộ công cụ miễn phí cho dev và danh sách chờ các sản phẩm SaaS nhỏ đang được nghiên cứu tại XuanNha.Dev.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          XuanNha.Dev Lab
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--fg)] sm:text-4xl">
          Công cụ miễn phí & Sản phẩm SaaS sắp ra mắt
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
          Các sản phẩm SaaS chỉ được xây dựng khi có đủ người dùng thật đăng ký chờ và chia sẻ đúng
          bài toán thực tế. Bạn có thể đóng góp ý kiến bên dưới.
        </p>
      </header>

      <div className="mt-10">
        <StackCostCalculator />
      </div>

      <section className="mt-14">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--fg)]">
          Danh sách chờ & Khảo sát nhu cầu SaaS (Giai đoạn tiếp theo)
        </h2>
        <p className="mt-1.5 text-sm text-[var(--fg-muted)]">
          Đăng ký nhận quyền dùng thử sớm miễn phí và cho mình biết khâu nào bạn muốn tự động hóa nhất.
        </p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {WAITLIST_PRODUCTS.map((product) => (
            <WaitlistBox key={product.slug} product={product} sourcePost="tools" />
          ))}
        </div>
      </section>
    </div>
  );
}
