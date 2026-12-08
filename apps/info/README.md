# `@xuannhadev/info` — `info.xuannhadev.com`

Trang giới thiệu nghệ thuật (Next.js App Router, xuất HTML tĩnh sang `./out`).

## Lệnh

```bash
npm run dev --workspace @xuannhadev/info
npm run images --workspace @xuannhadev/info
npm run build --workspace @xuannhadev/info
npm run serve --workspace @xuannhadev/info
```

## Bảo mật (CSP)

Sau mỗi lần `next build`, script `scripts/csp.mjs` tự tính SHA-256 cho toàn bộ inline `<script>` bootstrap của Next.js (không tính khối dữ liệu `application/ld+json`) và xuất:
- `out/csp-header.txt` — giá trị chuỗi `Content-Security-Policy`
- `out/csp.nginx.conf` — chỉ thị `add_header Content-Security-Policy ... always;` để Nginx nạp tại `/etc/nginx/snippets/xuannhadev-info-csp.conf`.

`script-src` chỉ dùng `'self'` + danh sách `'sha256-...'`, không dùng `'unsafe-inline'`.
