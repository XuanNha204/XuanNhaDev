#!/usr/bin/env node
// Sao lưu toàn bộ collection Firestore ra tệp JSON nén (.json.gz), giữ 8 bản gần nhất.
import { mkdir, readdir, unlink, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import path from "node:path";
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

const COLLECTIONS = [
  "users",
  "affiliate_links",
  "stats_daily",
  "subscribers",
  "waitlist_entries",
  "contact_messages",
  "post_feedback",
  "audit_logs",
];

const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const outDir = process.env.BACKUP_DIR || "/var/backups/xuannhadev-firestore";

if (!credPath) {
  console.error("Thiếu GOOGLE_APPLICATION_CREDENTIALS, bỏ qua backup.");
  process.exit(0);
}

const sa = JSON.parse(readFileSync(credPath, "utf8"));
const app = initializeApp({ credential: cert(sa), projectId: sa.projectId });
const db = getFirestore(app);

await mkdir(outDir, { recursive: true });

const dump = { exportedAt: new Date().toISOString(), projectId: sa.projectId, collections: {} };
for (const name of COLLECTIONS) {
  const snap = await db.collection(name).get();
  dump.collections[name] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const file = path.join(outDir, `firestore-${stamp}.json.gz`);
await writeFile(file, gzipSync(Buffer.from(JSON.stringify(dump), "utf8")), { mode: 0o600 });

// Giữ tối đa 8 bản sao lưu mới nhất
const files = (await readdir(outDir))
  .filter((f) => f.startsWith("firestore-") && f.endsWith(".json.gz"))
  .sort()
  .reverse();

for (const old of files.slice(8)) {
  await unlink(path.join(outDir, old)).catch(() => {});
}

// Dọn click_events quá 90 ngày (thay cho Firestore TTL vốn đòi gói trả phí Blaze)
let pruned = 0;
const nowTs = Timestamp.now();
while (true) {
  const expired = await db
    .collection("click_events")
    .where("expireAt", "<", nowTs)
    .limit(400)
    .get();
  if (expired.empty) break;
  const batch = db.batch();
  expired.docs.forEach((doc) => batch.delete(doc.ref));
  await batch.commit();
  pruned += expired.size;
  if (expired.size < 400) break;
}

console.log(`Đã sao lưu Firestore thành công: ${file} (đã dọn ${pruned} click_events > 90 ngày)`);
