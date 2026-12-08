# `@xuannhadev/blog` — `xuannhadev.com`

Nền tảng blog MDX, quản lý tiếp thị liên kết, thu thập email/waitlist SaaS và khu vực quản trị ẩn.

## Thêm bài viết mới

Tạo file `.mdx` trong `apps/blog/content/posts/<slug>.mdx` với frontmatter:

```yaml
---
title: "Tiêu đề bài viết"
description: "Mô tả ngắn 140–160 ký tự cho Google."
category: "vps-hosting" # vps-hosting | ai-cho-dev | huong-dan | goc-lam-viec
format: "review"        # review | so-sanh | huong-dan
status: "published"     # draft | review | scheduled | published | archived
publishedAt: "2026-12-08"
updatedAt: "2026-12-08"
tags: ["vps", "cloudflare"]
featured: false
hasAffiliate: true
leadMagnet: "vps-cloudflare-checklist"
quickAnswer: "Câu trả lời trực tiếp 1–2 câu cho người đọc vội và AI Search."
proof:
  testedAt: "08/12/2026"
  environment: "Ubuntu 26.04 · 4 vCPU · Cloudflare Free"
---
```

### Component dùng sẵn trong MDX
- `<QuickVerdict summary="..." bestFor="..." avoidIf="..." score={8.5} />`
- `<ProofBox testedAt="..." environment="..." metrics={[{ label: "...", value: "..." }]} />`
- `<AffiliateCard slug="hostinger-vps" placement="mid-article" />`
- `<CompareTable headers={[...]} rows={[[...]]} />`
- `<ProsCons pros={[...]} cons={[...]} />`

## Triển khai bản mới lên VPS

Sau khi đẩy code lên nhánh `main`, chạy 1 lệnh trên VPS:

```bash
sudo bash /var/www/xuannhadev-repo/infra/scripts/deploy-blog-vps.sh
```
