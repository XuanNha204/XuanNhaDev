import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background:
            "radial-gradient(circle at 82% 24%, rgba(59,130,246,0.34), transparent 52%), #070709",
          color: "#f5f5f7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>
            XuanNha.Dev
          </div>
          <div
            style={{
              fontSize: 20,
              color: "#93c5fd",
              border: "1px solid rgba(147,197,253,0.35)",
              borderRadius: 999,
              padding: "8px 20px",
            }}
          >
            VPS · AI Coding · Dev Tools
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
            {SITE.tagline}
          </div>
          <div style={{ fontSize: 26, color: "#a1a1aa", lineHeight: 1.45 }}>
            Đánh giá đo đạc thật, hướng dẫn bảo mật VPS/Cloudflare và công cụ cho dev Việt.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#71717a" }}>
          <span>{SITE.author.name}</span>
          <span>xuannhadev.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
