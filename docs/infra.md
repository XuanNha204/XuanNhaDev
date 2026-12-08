# Hạ tầng VPS & Cloudflare — XuanNhaDev

> Không ghi mật khẩu hoặc secret vào file này.

## Máy chủ
| Mục | Giá trị |
|---|---|
| IP | `160.236.192.20` |
| OS | Ubuntu 26.04 LTS, kernel 7.0 |
| Tài nguyên | 4 vCPU, 7.8 GB RAM, ổ 72 GB |
| Node / PM2 | Node v24.19.0 (`/root/.nvm/versions/node/v24.19.0/bin`), PM2 |
| Web server | Nginx 1.28.3 |
| Firewall & chống dò SSH | `ufw` (cổng 80/443 chỉ mở cho dải IP Cloudflare; cổng 22 bảo vệ bởi `fail2ban` `sshd`) |

## Dịch vụ đang chạy (cập nhật 2026-12-08)
| Dịch vụ | Chi tiết | Ghi chú |
|---|---|---|
| `info.xuannhadev.com` | Static export (`apps/info/out`) tại `/var/www/xuannhadev-info`, Nginx + Origin CA + mTLS AOP + SHA-256 CSP | **Đang hoạt động** |
| `xuannhadev.com` | Trang chờ tĩnh tại `/var/www/xuannhadev-home`, Nginx + Origin CA + mTLS AOP | Chờ dựng Blog MDX (Giai đoạn 2) |
| `mywebapp.id.vn` | Docker: Caddy (8088) + Java backend + Postgres 17 (dự án xuannhashop) | **Không đụng vào**, đi qua Cloudflare |
| Site cũ & MongoDB | Đã tắt `xuannha-portfolio` (PM2) và `mongod`; bản sao lưu lưu tại `/root/backups/xuannha-portfolio-legacy-2026-12-08.tar.gz` | Có thể xóa backup khi không cần |

## Bảo mật còn lưu ý cho chủ VPS
- Nên đổi mật khẩu `root` (`passwd`) và chuyển hẳn sang SSH key trước khi tắt `PasswordAuthentication`.

## Cấu hình Cloudflare (100% gói Free, zone `d1313a0236f0ba5e0ddf1ad8f61ba8a4`, trạng thái `active`)
| Hạng mục | Giá trị |
|---|---|
| Nameserver | `celine.ns.cloudflare.com`, `javon.ns.cloudflare.com` (DNSSEC cũ tại P.A Việt Nam đã tắt) |
| DNS | A `@`, `www`, `info` → `160.236.192.20`, Proxied |
| SSL/TLS | **Full (strict)** + Cloudflare Origin CA ECC (hạn `2041-12-04`) + **Authenticated Origin Pulls (mTLS)** |
| HTTPS | Always Use HTTPS, Automatic HTTPS Rewrites, TLS ≥ 1.2, TLS 1.3, HSTS 6 tháng + includeSubDomains + nosniff |
| Hiệu năng | HTTP/3, Brotli, Early Hints, 0-RTT, Opportunistic Encryption |
| Bảo mật | Security level medium, Browser Integrity Check, Email Obfuscation, Bot Fight Mode |
| WAF managed | Cloudflare Free Managed Ruleset |
| WAF custom (3/5) | Chặn dò đường dẫn nhạy cảm (`.env`, `.git`, `wp-*`, `.php`, `phpmyadmin`, `cgi-bin`); chặn method `TRACE/TRACK/CONNECT/PROPFIND`; chặn User-Agent rỗng (trừ bot đã xác minh) |
| Rate limit (1/1) | `/api/*`, `/go/*`: 20 request / 10 giây / IP → chặn 10 giây |
