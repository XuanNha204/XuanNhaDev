import { readFileSync } from "node:fs";
import { cert, getApps, initializeApp, type App, type ServiceAccount } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

let cachedApp: App | null = null;
let initAttempted = false;

function loadServiceAccount(): ServiceAccount | null {
  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (inline) {
    try {
      return JSON.parse(inline) as ServiceAccount;
    } catch {
      console.error("[firebase-admin] FIREBASE_SERVICE_ACCOUNT_JSON không đúng định dạng JSON.");
      return null;
    }
  }
  const filePath = process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim();
  if (filePath) {
    try {
      return JSON.parse(readFileSync(filePath, "utf8")) as ServiceAccount;
    } catch {
      console.error("[firebase-admin] Không đọc được file GOOGLE_APPLICATION_CREDENTIALS.");
      return null;
    }
  }
  return null;
}

function ensureApp(): App | null {
  if (cachedApp) return cachedApp;
  const existing = getApps();
  if (existing.length > 0) {
    cachedApp = existing[0]!;
    return cachedApp;
  }
  if (initAttempted) return null;
  initAttempted = true;

  const sa = loadServiceAccount();
  if (!sa) return null;

  cachedApp = initializeApp({
    credential: cert(sa),
    projectId: sa.projectId || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "xuannhadev-web",
  });
  return cachedApp;
}

export function isFirebaseConfigured(): boolean {
  return ensureApp() !== null;
}

export function getAdminDb(): Firestore | null {
  const app = ensureApp();
  return app ? getFirestore(app) : null;
}

export function getAdminAuth(): Auth | null {
  const app = ensureApp();
  return app ? getAuth(app) : null;
}
