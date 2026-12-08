# XuanNha.Dev

Monorepo cho hệ sinh thái **XuanNha.Dev**:

- `apps/info` — `https://info.xuannhadev.com`: trang giới thiệu nghệ thuật (Next.js static export, WebGL silk shader, 3D particle morph, GSAP + Lenis, strict SHA-256 CSP).
- `apps/blog` — `https://xuannhadev.com`: blog MDX (Đánh giá, So sánh, Hướng dẫn), tìm kiếm tiếng Việt không dấu, cổng `/go/[slug]` affiliate + attribution + lọc bot, trang `/links` cho TikTok/Shorts, `/tools` + Waitlist SaaS, Newsletter Double Opt-in + Lead Magnet, Form Liên hệ (Cloudflare Turnstile), và khu vực quản trị ẩn (Google Auth + Firebase Admin SDK + Session Cookie).
- `packages/config` — cấu hình TypeScript dùng chung.
- `infra/firebase` — `firestore.rules` (chặn 100% client) và `firestore.indexes.json`.
- `infra/nginx` — cấu hình Nginx (Cloudflare Origin CA, mTLS Authenticated Origin Pulls, Security Headers).
- `infra/scripts` — `backup-firestore.mjs` sao lưu Firestore hằng tuần.
- `docs/infra.md` — tài liệu hạ tầng VPS, Cloudflare và Firebase (không chứa secret).

## Lệnh nhanh

```bash
npm install
npm run dev:info
npm run build:info
npm run dev:blog
npm run build:blog
npm run lint
npm run typecheck
```
