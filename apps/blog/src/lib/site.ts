export const SITE = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://xuannhadev.com",
  infoUrl: process.env.NEXT_PUBLIC_INFO_URL || "https://info.xuannhadev.com",
  name: "XuanNha.Dev",
  shortName: "Xnha.Dev",
  tagline: "VPS, AI lập trình & công cụ thực chiến cho dev Việt.",
  description:
    "Đánh giá có đo đạc thật, hướng dẫn VPS/Nginx/Cloudflare, công cụ AI lập trình và xây dựng sản phẩm thực tế bởi Huỳnh Xuân Nhã.",
  author: {
    name: "Huỳnh Xuân Nhã",
    role: "Sinh viên Kỹ thuật phần mềm · ĐH Thủ Dầu Một",
    bio: "Tự dựng web với Node.js, React/Next.js, Firebase và AI coding trên VPS Ubuntu. Mọi bài review tại đây đều dựa trên cấu hình tự test và trải nghiệm dùng thật.",
    email: "nhahx204@gmail.com",
    github: "https://github.com/XuanNha204",
    infoUrl: "https://info.xuannhadev.com",
  },
  locale: "vi_VN",
} as const;

export type CategorySlug = "vps-hosting" | "ai-cho-dev" | "huong-dan" | "goc-lam-viec";

export interface CategoryDef {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  accent: string;
}

export const CATEGORIES: Record<CategorySlug, CategoryDef> = {
  "vps-hosting": {
    slug: "vps-hosting",
    name: "VPS & Hosting",
    shortName: "VPS & Hosting",
    description: "So sánh, đo hiệu năng thực tế VPS Việt Nam, VPS quốc tế, tên miền và hạ tầng chạy web chi phí thấp.",
    accent: "#2563eb",
  },
  "ai-cho-dev": {
    slug: "ai-cho-dev",
    name: "AI cho Dev",
    shortName: "AI cho Dev",
    description: "Đánh giá công cụ AI lập trình, quy trình vibe coding hiệu quả và cách tối ưu chi phí API.",
    accent: "#7c3aed",
  },
  "huong-dan": {
    slug: "huong-dan",
    name: "Hướng dẫn thực chiến",
    shortName: "Hướng dẫn",
    description: "Hướng dẫn từng bước Nginx, Cloudflare WAF miễn phí, SSL, Next.js, Firebase và triển khai VPS an toàn.",
    accent: "#0d9488",
  },
  "goc-lam-viec": {
    slug: "goc-lam-viec",
    name: "Góc làm việc & Đồ dev",
    shortName: "Đồ dùng dev",
    description: "Trải nghiệm thực tế màn hình, bàn phím, ghế công thái học và phụ kiện phục vụ lập trình hằng ngày.",
    accent: "#d97706",
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

export type PostFormat = "review" | "so-sanh" | "huong-dan";

export const POST_FORMAT_LABEL: Record<PostFormat, string> = {
  review: "Đánh giá",
  "so-sanh": "So sánh",
  "huong-dan": "Hướng dẫn",
};

export interface LeadMagnetDef {
  slug: string;
  title: string;
  description: string;
  deliverableLabel: string;
  downloadPath: string;
  defaultTag: string;
}

export const LEAD_MAGNETS: Record<string, LeadMagnetDef> = {
  "vps-cloudflare-checklist": {
    slug: "vps-cloudflare-checklist",
    title: "Checklist bảo mật VPS Ubuntu + Cloudflare miễn phí (2026)",
    description:
      "Trọn bộ 15 bước khóa origin mTLS, ufw theo dải IP Cloudflare, fail2ban, Origin CA 15 năm và mẫu cấu hình Nginx đang chạy trên chính xuannhadev.com.",
    deliverableLabel: "Tải checklist & mẫu Nginx (.md)",
    downloadPath: "/downloads/checklist-vps-cloudflare-2026.md",
    defaultTag: "vps-hosting",
  },
};

export interface WaitlistProductDef {
  slug: string;
  name: string;
  status: string;
  pitch: string;
  question: string;
  placeholder: string;
}

export const WAITLIST_PRODUCTS: WaitlistProductDef[] = [
  {
    slug: "mini-crm-zalo",
    name: "Mini CRM & Quản lý đơn cho shop nhỏ",
    status: "Đang khảo sát nhu cầu",
    pitch: "Gom lịch sử khách, nhắc lịch hẹn & đối soát VietQR tự động gọn nhẹ cho người bán lẻ và freelancer.",
    question: "Khâu nào khi chăm sóc khách / chốt đơn khiến bạn mất thời gian nhất?",
    placeholder: "VD: hay quên hẹn khách, dò sao kê chuyển khoản bằng tay...",
  },
  {
    slug: "quan-ly-nha-tro",
    name: "Quản lý phòng trọ + VietQR tự đối soát",
    status: "Ý tưởng nghiên cứu",
    pitch: "Nhập chỉ số điện nước, xuất hóa đơn kèm mã VietQR gửi qua Zalo và tự gạch nợ khi tiền về.",
    question: "Bạn đang quản lý bao nhiêu phòng và gặp khó nhất ở bước nào?",
    placeholder: "VD: 15 phòng, mỗi cuối tháng tính điện nước bằng Excel rất dễ nhầm...",
  },
];
