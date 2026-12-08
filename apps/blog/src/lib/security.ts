import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

const FALLBACK_DEV_SECRET = "dev-only-ephemeral-secret-change-in-production";

function getSecret(): string {
  const s = process.env.APP_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("APP_SECRET chưa được cấu hình (tối thiểu 16 ký tự).");
  }
  return FALLBACK_DEV_SECRET;
}

/** Băm 1 chiều bằng HMAC-SHA256 (dùng cho IP, email docId, token xác nhận). */
export function hmacHash(value: string, scope = "default"): string {
  return createHmac("sha256", getSecret()).update(`${scope}:${value}`).digest("hex");
}

export function generateToken(bytes = 24): string {
  return randomBytes(bytes).toString("base64url");
}

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/** Lấy IP thật của client sau Cloudflare + Nginx. */
export function getClientIp(req: NextRequest): string {
  const cf = req.headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return "unknown";
}

export function getClientCountry(req: NextRequest): string {
  return (req.headers.get("cf-ipcountry") || "XX").slice(0, 8).toUpperCase();
}

export function detectDevice(ua: string | null): "mobile" | "tablet" | "desktop" {
  const s = (ua || "").toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(s)) return "tablet";
  if (/mobile|iphone|ipod|android.*mobile|windows phone/.test(s)) return "mobile";
  return "desktop";
}

const BOT_RE =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp|zalo|preview|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|curl|wget|python-requests|go-http-client|axios|node-fetch|ahrefs|semrush|mj12bot|dotbot|bytespider|gptbot|claudebot|perplexitybot/i;

/** Lọc crawler & bot preview để tránh số liệu click ảo và tiết kiệm hạn mức Firestore Spark. */
export function isBotUserAgent(ua: string | null): boolean {
  if (!ua || ua.trim().length < 8) return true;
  return BOT_RE.test(ua);
}

/** Kiểm tra Origin/Host cùng nguồn (chống CSRF trên các API ghi dữ liệu). */
export function verifySameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

/** Xác minh token Cloudflare Turnstile phía server. */
export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // Trong môi trường local dev chưa cài key thì cho qua để phát triển; production bắt buộc có key.
    return process.env.NODE_ENV !== "production";
  }
  if (!token || token.length < 10) return false;
  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      remoteip: ip,
    });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

const ADMIN_PATH_RE = /^[a-z0-9][a-z0-9_-]{7,60}$/i;

/** Lấy đường dẫn quản trị bí mật từ biến môi trường (tuyệt đối không mặc định là "admin"). */
export function getConfiguredAdminPath(): string | null {
  const raw = (process.env.ADMIN_PATH || "").trim().replace(/^\/+|\/+$/g, "");
  if (!raw || raw.toLowerCase() === "admin") return null;
  if (!ADMIN_PATH_RE.test(raw)) return null;
  return raw;
}

/** In-memory rate limiter nhẹ theo cửa sổ trượt (lớp bổ trợ sau Cloudflare Rate Limiting). */
const rateMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const hit = rateMap.get(key);
  if (!hit || now > hit.resetAt) {
    if (rateMap.size > 5000) rateMap.clear();
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (hit.count >= limit) return false;
  hit.count += 1;
  return true;
}
