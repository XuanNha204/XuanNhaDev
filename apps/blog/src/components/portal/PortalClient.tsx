"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Download,
  ExternalLink,
  Inbox,
  Link2,
  LogOut,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import type { AdminUser } from "@/lib/admin-auth";
import type { AffiliateLink } from "@/lib/affiliates";
import { createGoogleProvider, getFirebaseClientAuth, isFirebaseClientReady } from "@/lib/firebase-client";

interface OverviewData {
  admin: AdminUser;
  summary: {
    clicks7d: number;
    clicks30d: number;
    activeSubscribers: number;
    pendingSubscribers: number;
    unreadMessages: number;
    openBrokenLinks: number;
    totalWaitlist: number;
  };
  topPosts: { post: string; clicks: number }[];
  affiliates: AffiliateLink[];
  messages: {
    id: string;
    name: string;
    email: string;
    topic: string;
    message: string;
    status: string;
    createdAt: string;
  }[];
  feedback: {
    id: string;
    postSlug: string;
    kind: string;
    note: string;
    status: string;
    createdAt: string;
  }[];
  subscribers: {
    id: string;
    email: string;
    status: string;
    tags: string[];
    sourcePost: string;
    leadMagnet: string;
    createdAt: string;
  }[];
  waitlist: {
    id: string;
    productSlug: string;
    email: string;
    painPoint: string;
    sourcePost: string;
    createdAt: string;
  }[];
  audits: {
    id: string;
    action: string;
    target: string;
    createdAt: string;
  }[];
}

const EMPTY_FORM: AffiliateLink = {
  slug: "",
  name: "",
  merchant: "",
  category: "vps-hosting",
  tagline: "",
  targetUrl: "https://",
  fallbackUrl: "",
  couponCode: "",
  discountNote: "",
  priceHint: "",
  subIdParam: "",
  expiresAt: "",
  lastVerifiedAt: "",
  status: "active",
  featuredOnLinks: false,
  totalClicks: 0,
};

type TabKey = "overview" | "affiliates" | "inbox" | "audience" | "audit";

export default function PortalClient({
  portalKey,
  initialAdmin,
  serverFirebaseReady,
}: {
  portalKey: string;
  initialAdmin: AdminUser | null;
  serverFirebaseReady: boolean;
}) {
  const [admin, setAdmin] = useState<AdminUser | null>(initialAdmin);
  const [data, setData] = useState<OverviewData | null>(null);
  const [tab, setTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState<AffiliateLink>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/portal/overview", { cache: "no-store" });
      if (!res.ok) {
        if (res.status === 404) setAdmin(null);
        else setError("Không tải được dữ liệu quản trị.");
        return;
      }
      const json = (await res.json()) as OverviewData;
      setData(json);
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!admin) return;
    let cancelled = false;
    fetch("/api/portal/overview", { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          if (res.status === 404) setAdmin(null);
          else setError("Không tải được dữ liệu quản trị.");
          return;
        }
        const json = (await res.json()) as OverviewData;
        if (!cancelled) setData(json);
      })
      .catch(() => {
        if (!cancelled) setError("Lỗi kết nối máy chủ.");
      });
    return () => {
      cancelled = true;
    };
  }, [admin]);

  const signInWithGoogle = async () => {
    setError("");
    if (!isFirebaseClientReady()) {
      setError("Thiếu biến môi trường NEXT_PUBLIC_FIREBASE_* phía trình duyệt.");
      return;
    }
    setLoading(true);
    try {
      const { signInWithPopup } = await import("firebase/auth");
      const auth = getFirebaseClientAuth();
      const cred = await signInWithPopup(auth, createGoogleProvider());
      const idToken = await cred.user.getIdToken(true);

      const res = await fetch("/api/portal/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, portal: portalKey }),
      });
      const json = (await res.json()) as { ok?: boolean; user?: AdminUser; error?: string };
      if (!res.ok || !json.ok || !json.user) {
        setError(json.error || "Đăng nhập bị từ chối.");
        return;
      }
      setAdmin(json.user);
    } catch (err) {
      setError(`Đăng nhập Google chưa hoàn tất: ${String(err).slice(0, 140)}`);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await fetch("/api/portal/session", { method: "DELETE" });
    setAdmin(null);
    setData(null);
  };

  const saveAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");
    try {
      const res = await fetch("/api/portal/affiliates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || "Không lưu được link affiliate.");
        return;
      }
      setNotice(`Đã lưu /go/${form.slug} và làm mới cache ngay lập tức.`);
      setForm(EMPTY_FORM);
      await loadOverview();
    } finally {
      setSaving(false);
    }
  };

  const removeAffiliate = async (slug: string) => {
    if (!window.confirm(`Xóa link /go/${slug}?`)) return;
    await fetch("/api/portal/affiliates", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    await loadOverview();
  };

  const seedAffiliates = async () => {
    await fetch("/api/portal/affiliates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "seed" }),
    });
    setNotice("Đã nạp danh sách link mẫu vào Firestore.");
    await loadOverview();
  };

  const updateItemStatus = async (
    collection: "contact_messages" | "post_feedback",
    id: string,
    status: string,
  ) => {
    await fetch("/api/portal/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collection, id, status }),
    });
    await loadOverview();
  };

  const deleteSubscriber = async (id: string, email: string) => {
    if (!window.confirm(`Xóa vĩnh viễn dữ liệu email ${email} theo yêu cầu?`)) return;
    await fetch("/api/portal/messages", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadOverview();
  };

  const downloadCsv = async (type: "subscribers" | "waitlist") => {
    const res = await fetch(`/api/portal/export?type=${type}`, { cache: "no-store" });
    if (!res.ok) {
      setError("Không thể xuất file CSV lúc này.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `xuannhadev-${type}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!admin) {
    return (
      <div className="mx-auto max-w-md px-5 py-20">
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Shield className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--fg)]">
            Khu vực quản trị riêng
          </h1>
          <p className="mt-2 text-sm text-[var(--fg-muted)]">
            Chỉ chấp nhận đăng nhập Google từ tài khoản chủ sở hữu đã xác minh 2 bước.
          </p>

          {!serverFirebaseReady ? (
            <div className="mt-5 rounded-2xl border border-[var(--warning)]/40 bg-[var(--warning)]/10 p-4 text-left text-xs leading-relaxed text-[var(--fg)]">
              <strong>Cần 1 bước hoàn tất Firebase Admin:</strong> tải file JSON Service Account từ
              Firebase Console (Project <code>xuannhadev-web</code>) và gắn vào biến{" "}
              <code>GOOGLE_APPLICATION_CREDENTIALS</code> trên VPS, sau đó bật nhà cung cấp{" "}
              <strong>Google Sign-In</strong> trong Firebase Authentication.
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="mt-4 rounded-xl bg-[var(--danger)]/10 p-3 text-xs text-[var(--danger)]">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            disabled={loading || !serverFirebaseReady}
            onClick={signInWithGoogle}
            className="mt-6 w-full rounded-full bg-[var(--fg)] px-5 py-3 text-sm font-semibold text-[var(--bg)] transition hover:opacity-85 disabled:opacity-45"
          >
            {loading ? "Đang xác thực..." : "Đăng nhập bằng Google"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            XuanNha.Dev Studio
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--fg)]">
            Bảng điều khiển quản trị
          </h1>
          <p className="mt-0.5 text-xs text-[var(--fg-muted)]">Đăng nhập với {admin.email}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--fg)]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Làm mới
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-4 py-2 text-xs font-medium text-[var(--danger)]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Đăng xuất
          </button>
        </div>
      </header>

      {/* TABS */}
      <nav className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["overview", "Tổng quan", BarChart3],
            ["affiliates", "Affiliate & Mã giảm giá", Link2],
            ["inbox", "Hộp thư & Báo lỗi", Inbox],
            ["audience", "Khán giả & Waitlist", Users],
            ["audit", "Nhật ký bảo mật", Shield],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === key
                ? "bg-[var(--fg)] text-[var(--bg)]"
                : "border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-secondary)] hover:border-[var(--border-strong)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </nav>

      {notice ? (
        <p className="mt-4 rounded-xl bg-[var(--success)]/10 px-4 py-2.5 text-xs font-medium text-[var(--success)]">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="mt-4 rounded-xl bg-[var(--danger)]/10 px-4 py-2.5 text-xs font-medium text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      {!data ? (
        <p className="mt-10 text-sm text-[var(--fg-muted)]">Đang tải dữ liệu Firestore...</p>
      ) : null}

      {/* TAB 1: TỔNG QUAN */}
      {data && tab === "overview" ? (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Click 7 ngày", data.summary.clicks7d],
              ["Click 30 ngày", data.summary.clicks30d],
              ["Email đã xác nhận", data.summary.activeSubscribers],
              ["Tin nhắn mới", data.summary.unreadMessages],
              ["Waitlist SaaS", data.summary.totalWaitlist],
            ].map(([label, val]) => (
              <div
                key={String(label)}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <p className="text-xs text-[var(--fg-muted)]">{label}</p>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-[var(--fg)]">{val}</p>
              </div>
            ))}
          </div>

          {data.summary.openBrokenLinks > 0 ? (
            <div className="flex items-center gap-2 rounded-2xl border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-4 py-3 text-xs font-medium text-[var(--fg)]">
              <AlertTriangle className="h-4 w-4 text-[var(--warning)]" />
              Có {data.summary.openBrokenLinks} báo cáo link/mã giảm giá hỏng cần kiểm tra ở tab Hộp thư.
            </div>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--fg)]">Top bài viết tạo click (30 ngày)</h2>
              <ul className="mt-4 list-none space-y-2.5 p-0 text-xs">
                {data.topPosts.length === 0 ? (
                  <li className="text-[var(--fg-muted)]">Chưa có dữ liệu click.</li>
                ) : (
                  data.topPosts.map((item) => (
                    <li
                      key={item.post}
                      className="flex items-center justify-between border-b border-[var(--border)] pb-2"
                    >
                      <span className="truncate font-mono text-[var(--fg-secondary)]">{item.post}</span>
                      <span className="font-mono font-semibold text-[var(--fg)]">{item.clicks}</span>
                    </li>
                  ))
                )}
              </ul>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--fg)]">Top link affiliate</h2>
              <ul className="mt-4 list-none space-y-2.5 p-0 text-xs">
                {[...data.affiliates]
                  .sort((a, b) => (b.totalClicks || 0) - (a.totalClicks || 0))
                  .slice(0, 8)
                  .map((l) => (
                    <li
                      key={l.slug}
                      className="flex items-center justify-between border-b border-[var(--border)] pb-2"
                    >
                      <span>
                        <strong className="text-[var(--fg)]">{l.name}</strong>{" "}
                        <span className="font-mono text-[var(--fg-muted)]">/go/{l.slug}</span>
                      </span>
                      <span className="font-mono font-semibold text-[var(--fg)]">{l.totalClicks || 0}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: AFFILIATE CRUD */}
      {data && tab === "affiliates" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--fg)]">
                Danh sách link ({data.affiliates.length})
              </h2>
              <button
                type="button"
                onClick={seedAffiliates}
                className="rounded-full border border-[var(--border-strong)] px-3 py-1 text-xs font-medium text-[var(--fg)]"
              >
                Nạp link mẫu vào Firestore
              </button>
            </div>
            {data.affiliates.map((link) => (
              <div
                key={link.slug}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--fg)]">{link.name}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          link.status === "active"
                            ? "bg-[var(--success)]/15 text-[var(--success)]"
                            : "bg-[var(--warning)]/15 text-[var(--warning)]"
                        }`}
                      >
                        {link.status}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[var(--accent)]">/go/{link.slug}</p>
                    <p className="mt-1 break-all text-[var(--fg-muted)]">{link.targetUrl}</p>
                    {link.couponCode ? (
                      <p className="mt-1 text-[var(--fg)]">
                        Mã giảm giá: <code>{link.couponCode}</code>{" "}
                        {link.expiresAt ? `(hết hạn ${link.expiresAt})` : ""}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[var(--fg-muted)]">{link.totalClicks || 0} click</span>
                    <button
                      type="button"
                      onClick={() => setForm(link)}
                      className="rounded-lg border border-[var(--border-strong)] px-2.5 py-1 font-medium text-[var(--fg)]"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeAffiliate(link.slug)}
                      aria-label={`Xóa ${link.slug}`}
                      className="rounded-lg border border-[var(--border)] p-1 text-[var(--danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={saveAffiliate}
            className="h-fit space-y-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-5 text-xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--fg)]">
                <Plus className="h-4 w-4" />
                Thêm / Cập nhật link
              </h2>
              <button
                type="button"
                onClick={() => setForm(EMPTY_FORM)}
                className="text-[var(--fg-muted)] underline"
              >
                Tạo mới
              </button>
            </div>

            {(
              [
                ["slug", "Slug (VD: hostinger-vps)", true],
                ["name", "Tên hiển thị", true],
                ["merchant", "Nhà cung cấp", true],
                ["targetUrl", "Link affiliate đích (https://...)", true],
                ["fallbackUrl", "Link dự phòng khi hết hàng (tùy chọn)", false],
                ["tagline", "Mô tả ngắn 1 dòng", false],
                ["couponCode", "Mã giảm giá (tùy chọn)", false],
                ["discountNote", "Ghi chú ưu đãi", false],
                ["priceHint", "Gợi ý giá (VD: Từ 130k/tháng)", false],
                ["subIdParam", "Tham số SubID (VD: sub_id)", false],
                ["expiresAt", "Hạn mã (YYYY-MM-DD)", false],
              ] as const
            ).map(([field, label, required]) => (
              <label key={field} className="block">
                <span className="text-[var(--fg-secondary)]">{label}</span>
                <input
                  type="text"
                  required={required}
                  value={String(form[field] ?? "")}
                  onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--fg)]"
                />
              </label>
            ))}

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[var(--fg-secondary)]">Trạng thái</span>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, status: e.target.value as AffiliateLink["status"] }))
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-2 text-xs text-[var(--fg)]"
                >
                  <option value="active">active</option>
                  <option value="paused">paused</option>
                  <option value="expired">expired</option>
                </select>
              </label>
              <label className="flex items-end gap-2 pb-2">
                <input
                  type="checkbox"
                  checked={Boolean(form.featuredOnLinks)}
                  onChange={(e) => setForm((f) => ({ ...f, featuredOnLinks: e.target.checked }))}
                />
                <span>Hiện trên /links</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-full bg-[var(--fg)] py-2.5 text-xs font-semibold text-[var(--bg)] disabled:opacity-50"
            >
              {saving ? "Đang lưu..." : "Lưu link affiliate"}
            </button>
          </form>
        </div>
      ) : null}

      {/* TAB 3: HỘP THƯ & BÁO LỖI */}
      {data && tab === "inbox" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Tin nhắn liên hệ ({data.messages.length})
            </h2>
            {data.messages.length === 0 ? (
              <p className="text-xs text-[var(--fg-muted)]">Chưa có tin nhắn nào.</p>
            ) : (
              data.messages.map((m) => (
                <div
                  key={m.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-[var(--fg)]">
                      {m.name} ({m.email})
                    </strong>
                    <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10px] uppercase">
                      {m.status}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-[var(--accent)]">{m.topic}</p>
                  <p className="mt-2 whitespace-pre-wrap text-[var(--fg-secondary)]">{m.message}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => void updateItemStatus("contact_messages", m.id, "replied")}
                      className="rounded-lg border border-[var(--border-strong)] px-2.5 py-1"
                    >
                      Đánh dấu đã trả lời
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateItemStatus("contact_messages", m.id, "archived")}
                      className="rounded-lg border border-[var(--border)] px-2.5 py-1 text-[var(--fg-muted)]"
                    >
                      Lưu trữ
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--fg)]">
              Phản hồi bài viết & Báo link hỏng ({data.feedback.length})
            </h2>
            {data.feedback.length === 0 ? (
              <p className="text-xs text-[var(--fg-muted)]">Chưa có phản hồi nào.</p>
            ) : (
              data.feedback.map((f) => (
                <div
                  key={f.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[var(--fg)]">{f.postSlug}</span>
                    <span className="font-semibold text-[var(--accent)]">{f.kind}</span>
                  </div>
                  {f.note ? <p className="mt-1.5 text-[var(--fg-secondary)]">{f.note}</p> : null}
                  {f.kind === "broken_link" && f.status !== "resolved" ? (
                    <button
                      type="button"
                      onClick={() => void updateItemStatus("post_feedback", f.id, "resolved")}
                      className="mt-2.5 rounded-lg border border-[var(--border-strong)] px-2.5 py-1"
                    >
                      Đánh dấu đã sửa
                    </button>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {/* TAB 4: KHÁN GIẢ & WAITLIST */}
      {data && tab === "audience" ? (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void downloadCsv("subscribers")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fg)] px-4 py-2 text-xs font-semibold text-[var(--bg)]"
            >
              <Download className="h-3.5 w-3.5" />
              Xuất CSV Subscribers ({data.subscribers.length})
            </button>
            <button
              type="button"
              onClick={() => void downloadCsv("waitlist")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--fg)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Xuất CSV Waitlist SaaS ({data.waitlist.length})
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-xs">
              <h2 className="text-sm font-semibold text-[var(--fg)]">Người đăng ký bản tin</h2>
              <div className="mt-3 space-y-2.5">
                {data.subscribers.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 border-b border-[var(--border)] pb-2"
                  >
                    <div>
                      <p className="font-medium text-[var(--fg)]">{s.email}</p>
                      <p className="text-[11px] text-[var(--fg-muted)]">
                        {s.status} · {s.tags.join(", ")} · từ {s.sourcePost}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteSubscriber(s.id, s.email)}
                      className="text-[var(--danger)] hover:underline"
                    >
                      Xóa
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-xs">
              <h2 className="text-sm font-semibold text-[var(--fg)]">Danh sách chờ SaaS</h2>
              <div className="mt-3 space-y-3">
                {data.waitlist.map((w) => (
                  <div key={w.id} className="border-b border-[var(--border)] pb-2.5">
                    <p className="font-medium text-[var(--fg)]">
                      {w.email} · <span className="text-[var(--accent)]">{w.productSlug}</span>
                    </p>
                    {w.painPoint ? (
                      <p className="mt-1 text-[var(--fg-secondary)]">&ldquo;{w.painPoint}&rdquo;</p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 5: NHẬT KÝ BẢO MẬT */}
      {data && tab === "audit" ? (
        <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-xs">
          <h2 className="text-sm font-semibold text-[var(--fg)]">30 hoạt động gần nhất</h2>
          <div className="mt-4 space-y-2">
            {data.audits.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2 font-mono"
              >
                <span className="text-[var(--fg)]">
                  {a.action} → <span className="text-[var(--fg-muted)]">{a.target}</span>
                </span>
                <span className="text-[var(--fg-muted)]">{a.createdAt}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
