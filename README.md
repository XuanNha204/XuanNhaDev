# XuanNha.Dev

Monorepo cho hệ sinh thái **XuanNha.Dev**:

- `apps/info` — `https://info.xuannhadev.com`: trang giới thiệu nghệ thuật (Next.js static export, WebGL silk shader, 3D particle morph, GSAP + Lenis, strict SHA-256 CSP).
- `apps/blog` *(Giai đoạn 2)* — `https://xuannhadev.com`: blog MDX đánh giá/hướng dẫn VPS, Hosting, AI cho dev & affiliate, lưu dữ liệu động qua Firebase Admin SDK.
- `packages/config` — cấu hình TypeScript dùng chung.
- `infra/` — cấu hình Nginx, security headers, Authenticated Origin Pulls.
- `docs/infra.md` — tài liệu hạ tầng VPS & Cloudflare (không chứa secret).

## Lệnh nhanh

```bash
npm install
npm run dev:info
npm run build:info
npm run lint
npm run typecheck
```
