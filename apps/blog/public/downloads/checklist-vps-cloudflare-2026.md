# Checklist bảo mật VPS Ubuntu + Cloudflare Free (2026)

Bộ checklist thực chiến đang áp dụng trực tiếp trên `xuannhadev.com` và `info.xuannhadev.com` (chi phí bảo mật: **0đ/tháng**).

## 1. Lớp Cloudflare (Gói Free)
- [ ] Tắt DNSSEC ở nhà đăng ký cũ trước khi chuyển Nameserver sang Cloudflare.
- [ ] Bật Proxy (đám mây cam) cho `@`, `www` và các subdomain công khai.
- [ ] Tạo **Cloudflare Origin CA Certificate** (ECC, hạn 15 năm) cho `domain.com` và `*.domain.com`.
- [ ] Đặt chế độ SSL/TLS sang **Full (strict)**.
- [ ] Bật **Always Use HTTPS**, **Automatic HTTPS Rewrites**, **Minimum TLS 1.2**, **TLS 1.3**, **HSTS**.
- [ ] Bật **Authenticated Origin Pulls (mTLS)** trên Cloudflare và tải CA về VPS.
- [ ] Bật **Free Managed WAF Ruleset** + Custom Rules chặn dò `.env`, `.git`, `wp-*`, `.php`, `/admin`, `phpmyadmin` và phương thức `TRACE/TRACK/CONNECT`.
- [ ] Đặt 1 **Rate Limiting Rule** (gói Free) cho `/api/*` và `/go/*` (ví dụ 20 request / 10 giây / IP).
- [ ] Bật **Bot Fight Mode** và **Cloudflare Turnstile** cho toàn bộ form công khai.

## 2. Lớp VPS Ubuntu & Nginx
- [ ] Cài `fail2ban` bảo vệ `sshd` (`maxretry = 5`, `bantime = 1h`).
- [ ] Dùng SSH key ED25519; đổi mật khẩu `root` mạnh và tắt `PasswordAuthentication` khi đã kiểm tra chắc chắn SSH key hoạt động.
- [ ] Khóa `ufw`: chỉ cho phép dải IPv4/IPv6 chính thức của Cloudflare vào cổng `80, 443/tcp` (xóa luật `Nginx Full` mở từ `Anywhere`).
- [ ] Trong Nginx: bật `server_tokens off;`, `ssl_verify_client on;` với CA Origin Pull của Cloudflare, và cấu hình `set_real_ip_from` + `real_ip_header CF-Connecting-IP;`.
- [ ] Chạy ứng dụng Node.js/Next.js bằng **user Linux riêng không phải `root`** và chỉ lắng nghe trên `127.0.0.1`.
- [ ] Thêm đủ Security Headers: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`.

## 3. Lớp Ứng dụng & Firebase
- [ ] Khóa cứng `firestore.rules` thành `allow read, write: if false;` — mọi truy cập DB đi qua server (Firebase Admin SDK) đứng sau Cloudflare.
- [ ] Không lưu file `.env`, key Service Account hay mật khẩu trong Git.
- [ ] Ẩn trang quản trị khỏi `/admin`, dùng Google OAuth khóa cứng theo email chủ sở hữu + Session Cookie `HttpOnly; Secure; SameSite=Strict`.
- [ ] Đặt cron sao lưu Firestore sang JSON hằng tuần.

---
Xuất bản bởi **Huỳnh Xuân Nhã** — https://xuannhadev.com
