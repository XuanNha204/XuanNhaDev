"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";

const VND = new Intl.NumberFormat("vi-VN");

export default function StackCostCalculator() {
  const [vpsTier, setVpsTier] = useState(150_000);
  const [domainYearly, setDomainYearly] = useState(320_000);
  const [aiPlan, setAiPlan] = useState(500_000);
  const [cfPlan, setCfPlan] = useState(0);

  const monthly = vpsTier + Math.round(domainYearly / 12) + aiPlan + cfPlan;
  const yearly = monthly * 12;

  return (
    <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-6 sm:p-8">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
        <Calculator className="h-4 w-4" />
        Công cụ miễn phí
      </div>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--fg)]">
        Ước tính chi phí vận hành web + AI coding mỗi tháng
      </h2>
      <p className="mt-1 text-sm text-[var(--fg-muted)]">
        Chọn cấu hình dự kiến để xem tổng ngân sách hằng tháng khi tự chạy VPS + Cloudflare + Firebase Spark.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium text-[var(--fg)]">VPS / Hosting (VNĐ/tháng)</span>
          <select
            value={vpsTier}
            onChange={(e) => setVpsTier(Number(e.target.value))}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)]"
          >
            <option value={100000}>VPS cơ bản (1–2 vCPU / 2GB RAM) — ~100.000đ</option>
            <option value={150000}>VPS tiêu chuẩn (2 vCPU / 4GB RAM) — ~150.000đ</option>
            <option value={280000}>VPS mạnh (4 vCPU / 8GB RAM) — ~280.000đ</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium text-[var(--fg)]">Tên miền (.com / .vn — VNĐ/năm)</span>
          <select
            value={domainYearly}
            onChange={(e) => setDomainYearly(Number(e.target.value))}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)]"
          >
            <option value={320000}>Tên miền .com — ~320.000đ/năm</option>
            <option value={550000}>Tên miền .vn — ~550.000đ/năm</option>
            <option value={100000}>Tên miền .id.vn — ~100.000đ/năm</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium text-[var(--fg)]">Công cụ AI lập trình</span>
          <select
            value={aiPlan}
            onChange={(e) => setAiPlan(Number(e.target.value))}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)]"
          >
            <option value={0}>Chỉ dùng gói miễn phí — 0đ</option>
            <option value={500000}>1 gói Pro (~$20/tháng) — ~500.000đ</option>
            <option value={1000000}>2 gói / API thêm (~$40/tháng) — ~1.000.000đ</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="font-medium text-[var(--fg)]">Cloudflare + Firebase Database</span>
          <select
            value={cfPlan}
            onChange={(e) => setCfPlan(Number(e.target.value))}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--fg)]"
          >
            <option value={0}>Cloudflare Free + Firebase Spark — 0đ</option>
            <option value={500000}>Cloudflare Pro (~$20/tháng) — ~500.000đ</option>
          </select>
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div>
          <p className="text-xs text-[var(--fg-muted)]">Chi phí ước tính / tháng</p>
          <p className="mt-1 font-mono text-3xl font-semibold text-[var(--fg)]">
            {VND.format(monthly)}đ
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[var(--fg-muted)]">Tương đương / năm</p>
          <p className="mt-1 font-mono text-lg font-medium text-[var(--fg-secondary)]">
            ~{VND.format(yearly)}đ
          </p>
        </div>
      </div>
    </div>
  );
}
