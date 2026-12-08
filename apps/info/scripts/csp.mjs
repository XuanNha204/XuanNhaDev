// Tính SHA-256 cho các <script> nội tuyến trong out/index.html (Next.js static export)
// và xuất chuỗi Content-Security-Policy chặt chẽ cho Nginx vào out/csp-header.txt.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const htmlPath = path.join(root, "out", "index.html");
const html = await readFile(htmlPath, "utf8");

const hashes = new Set();
const scriptRe = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
for (const m of html.matchAll(scriptRe)) {
  const attrs = m[1] ?? "";
  const body = m[2] ?? "";
  if (!body.trim()) continue;
  if (/type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue;
  if (/\bsrc\s*=/i.test(attrs)) continue;
  const digest = createHash("sha256").update(body, "utf8").digest("base64");
  hashes.add(`'sha256-${digest}'`);
}

const scriptSrc = ["'self'", ...hashes].join(" ");
const csp = [
  "default-src 'self'",
  `script-src ${scriptSrc}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

await writeFile(path.join(root, "out", "csp-header.txt"), csp + "\n", "utf8");
await writeFile(
  path.join(root, "out", "csp.nginx.conf"),
  `add_header Content-Security-Policy "${csp}" always;\n`,
  "utf8",
);
console.log("CSP đã tạo (%d script hash):\n%s", hashes.size, csp);
