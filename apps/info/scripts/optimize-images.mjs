// Tối ưu ảnh nguồn trong ./assets thành các biến thể tĩnh trong ./public.
// Chạy: npm run images --workspace @xuannhadev/info
import { mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = (p) => path.join(root, "assets", p);
const out = (p) => path.join(root, "public", p);

await mkdir(out("media"), { recursive: true });

const portrait = src("portrait.png");

// 1) Chân dung hiển thị (bản tĩnh cho reduced-motion / không có WebGL)
for (const width of [480, 800]) {
  const base = sharp(portrait).resize({ width, withoutEnlargement: true });
  await base.clone().avif({ quality: 52, effort: 6 }).toFile(out(`media/portrait-${width}.avif`));
  await base.clone().webp({ quality: 78, effort: 6 }).toFile(out(`media/portrait-${width}.webp`));
}

// 2) Bản mẫu độ sáng nhỏ để lấy mẫu hạt (particle) trong trình duyệt
await sharp(portrait)
  .resize({ width: 220 })
  .grayscale()
  .normalise()
  .webp({ quality: 90 })
  .toFile(out("media/portrait-sample.webp"));

// 3) Icon PNG từ SVG (SVG chỉ gồm path, không phụ thuộc font hệ thống)
const iconSvg = await readFile(path.join(root, "src", "app", "icon.svg"));
await sharp(iconSvg, { density: 600 }).resize(180, 180).png().toFile(path.join(root, "src", "app", "apple-icon.png"));
await sharp(iconSvg, { density: 600 }).resize(512, 512).png().toFile(out("icon-512.png"));

// 4) Ảnh OG (1200x630): dùng og-source.png nếu có, không thì tự kết hợp gradient + chân dung
const ogSource = src("og-source.png");
try {
  await stat(ogSource);
  await sharp(ogSource)
    .resize(1200, 630, { fit: "cover" })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(out("og.jpg"));
} catch {
  const portraitLayer = await sharp(portrait)
    .resize({ height: 590, withoutEnlargement: true })
    .png()
    .toBuffer();
  const bgSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <defs>
        <radialGradient id="a" cx="78%" cy="32%" r="55%">
          <stop offset="0%" stop-color="#6e96ff" stop-opacity="0.48"/>
          <stop offset="48%" stop-color="#a86cff" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="b" cx="62%" cy="68%" r="42%">
          <stop offset="0%" stop-color="#ffa582" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="#04050a"/>
      <rect width="1200" height="630" fill="url(#a)"/>
      <rect width="1200" height="630" fill="url(#b)"/>
    </svg>
  `);
  const fgSvg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <defs>
        <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.92"/>
          <stop offset="58%" stop-color="#000000" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.05"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#fade)"/>
      <text x="80" y="108" fill="#a1a1a6" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600" letter-spacing="1">Xnha.Dev</text>
      <text x="80" y="340" fill="#f5f5f7" font-family="Segoe UI, Arial, sans-serif" font-size="82" font-weight="700" letter-spacing="-2">Huynh Xuan Nha</text>
      <text x="80" y="408" fill="#c7d8ff" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="500">Code thanh trai nghiem.</text>
      <text x="80" y="545" fill="#8e8e93" font-family="Segoe UI, Arial, sans-serif" font-size="22">info.xuannhadev.com</text>
    </svg>
  `);
  await sharp(bgSvg)
    .composite([
      { input: portraitLayer, gravity: "southeast" },
      { input: fgSvg, top: 0, left: 0 },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(out("og.jpg"));
}

console.log("Đã tối ưu ảnh xong.");
