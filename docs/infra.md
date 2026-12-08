# Hạ tầng VPS, Cloudflare & Firebase — XuanNhaDev

> Không ghi mật khẩu, secret key hoặc đường dẫn quản trị bí mật vào file này.

## Máy chủ VPS
| Mục | Giá trị |
|---|---|
| IP | `160.236.192.20` |
| OS | Ubuntu 26.04 LTS, kernel 7.0 |
| Tài nguyên | 4 vCPU, 7.8 GB RAM, ổ 72 GB |
| Node / PM2 | Node v24.19.0 (`/root/.nvm/versions/node/v24.19.0/bin`), PM2 |
| Web server | Nginx 1.28.3 |
| Firewall & SSH | `ufw` (cổng 80/443 chỉ mở cho dải IP Cloudflare; cổng 22 bảo vệ bởi `fail2ban` `sshd`) |

## Dịch vụ đang chạy (cập nhật 2026-12-08)
| Dịch vụ | Chi tiết | Ghi chú |
|---|---|---|
| `info.xuannhadev.com` | Static export (`apps/info/out`) tại `/var/www/xuannhadev-info`, Nginx + Origin CA + mTLS AOP + SHA-256 CSP | Đang hoạt động |
| `xuannhadev.com` | Next.js (`apps/blog`) chạy `systemd` (`xuannhadev-blog.service`) trên `127.0.0.1:3001` bởi user riêng `xuannha` (không phải `root`), Nginx reverse proxy + Origin CA + mTLS AOP | Đang hoạt động |
| `mywebapp.id.vn` | Docker: Caddy (8088) + Java backend + Postgres 17 (dự án xuannhashop) | Không đụng vào |
| Site cũ & MongoDB | Đã tắt `xuannha-portfolio` và `mongod`; backup tại `/root/backups/xuannha-portfolio-legacy-2026-12-08.tar.gz` | Lưu dự phòng |

## Firebase (100% gói Spark miễn phí)
| Hạng mục | Giá trị |
|---|---|
| Project ID | `xuannhadev-web` |
| Web App ID | `1:835500274989:web:989e0354b19627ea920fa4` |
| Firestore | `(default)`, `infra/firebase/firestore.rules` (chặn 100% client đọc/ghi trực tiếp), 5 composite indexes đã deploy |
| Admin SDK | Biến môi trường đặt trong `/etc/xuannhadev/blog.env` (quyền `600`, chỉ user `xuannha` đọc được) |
| Sao lưu | Cron hằng tuần chạy `infra/scripts/backup-firestore.mjs` lưu `.json.gz` vào `/var/backups/xuannhadev-firestore/` (giữ 8 bản) |

## Cấu hình Cloudflare (100% gói Free, zone `d1313a0236f0ba5e0ddf1ad8f61ba8a4`, `active`)
| Hạng mục | Giá trị |
|---|---|
| Nameserver | `celine.ns.cloudflare.com`, `javon.ns.cloudflare.com` (DNSSEC cũ đã tắt) |
| DNS | A `@`, `www`, `info` → `160.236.192.20`, Proxied |
| SSL/TLS | **Full (strict)** + Cloudflare Origin CA ECC (hạn `2041-12-04`) + **Authenticated Origin Pulls (mTLS)** |
| HTTPS | Always Use HTTPS, Automatic HTTPS Rewrites, TLS ≥ 1.2, TLS 1.3, HSTS 6 tháng + includeSubDomains + nosniff |
| Hiệu năng | HTTP/3, Brotli, Early Hints, 0-RTT, Opportunistic Encryption |
| Web Analytics | Site tag `64ed5f179ea8486d88707af07e747712` (miễn phí, không cookie) |
| Turnstile | Managed widget cho `xuannhadev.com`, `info.xuannhadev.com`, `localhost` (miễn phí) |
| WAF managed | Cloudflare Free Managed Ruleset |
| WAF custom (4/5) | 1) Chặn dò `.env`, `.git`, `wp-*`, `.php`, `phpmyadmin`, `cgi-bin`, `/admin`; 2) Chặn method lạ; 3) Chặn User-Agent rỗng; 4) Giới hạn khu vực quản trị ẩn & `/api/portal/*` chỉ từ IP Việt Nam |
| Rate limit (1/1) | `/api/*`, `/go/*`: 20 request / 10 giây / IP → chặn 10 giây |
