import { cookies } from "next/headers";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminAuth, getAdminDb } from "./firebase-admin";
import { hmacHash } from "./security";

export const ADMIN_SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-xnha_session" : "xnha_session";

const SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12 giờ

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: "owner";
}

function getAllowedOwnerEmail(): string {
  return (process.env.ADMIN_EMAIL || "nhahx204@gmail.com").trim().toLowerCase();
}

export async function writeAuditLog(params: {
  actorUid: string;
  action: string;
  target: string;
  ip?: string;
  meta?: Record<string, unknown>;
}): Promise<void> {
  const db = getAdminDb();
  if (!db) return;
  try {
    await db.collection("audit_logs").add({
      actorUid: params.actorUid,
      action: params.action,
      target: params.target,
      ipHash: params.ip ? hmacHash(params.ip, "ip") : "unknown",
      meta: params.meta ?? null,
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (err) {
    console.error("[audit] Không thể ghi audit_logs:", err);
  }
}

/** Đổi Firebase ID Token thành Session Cookie HttpOnly, khóa cứng theo ADMIN_EMAIL. */
export async function createAdminSessionCookie(
  idToken: string,
  ip: string,
): Promise<{ cookieValue: string; user: AdminUser } | { error: string }> {
  const auth = getAdminAuth();
  const db = getAdminDb();
  if (!auth || !db) {
    return { error: "Firebase Admin chưa được cấu hình trên máy chủ." };
  }

  try {
    const decoded = await auth.verifyIdToken(idToken, true);
    const email = (decoded.email || "").trim().toLowerCase();
    const ownerEmail = getAllowedOwnerEmail();

    if (!email || !decoded.email_verified || email !== ownerEmail) {
      await writeAuditLog({
        actorUid: decoded.uid || "unknown",
        action: "admin_login_denied",
        target: email || "no-email",
        ip,
      });
      return { error: "Tài khoản không có quyền truy cập khu vực quản trị." };
    }

    const cookieValue = await auth.createSessionCookie(idToken, {
      expiresIn: SESSION_MAX_AGE_MS,
    });

    const displayName = decoded.name || "Huỳnh Xuân Nhã";
    await db
      .collection("users")
      .doc(decoded.uid)
      .set(
        {
          email,
          displayName,
          role: "owner",
          status: "active",
          lastLoginAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

    await writeAuditLog({
      actorUid: decoded.uid,
      action: "admin_login_success",
      target: email,
      ip,
    });

    return {
      cookieValue,
      user: { uid: decoded.uid, email, displayName, role: "owner" },
    };
  } catch (err) {
    console.error("[admin-auth] Lỗi xác minh ID token:", err);
    return { error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn." };
  }
}

/** Xác minh Session Cookie của chủ sở hữu trong Server Component hoặc API Route. */
export async function getVerifiedAdmin(): Promise<AdminUser | null> {
  const auth = getAdminAuth();
  if (!auth) return null;

  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const decoded = await auth.verifySessionCookie(token, true);
    const email = (decoded.email || "").trim().toLowerCase();
    if (!email || !decoded.email_verified || email !== getAllowedOwnerEmail()) {
      return null;
    }
    return {
      uid: decoded.uid,
      email,
      displayName: decoded.name || "Huỳnh Xuân Nhã",
      role: "owner",
    };
  } catch {
    return null;
  }
}

export function getSessionCookieOptions() {
  return {
    name: ADMIN_SESSION_COOKIE,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: Math.floor(SESSION_MAX_AGE_MS / 1000),
  };
}
