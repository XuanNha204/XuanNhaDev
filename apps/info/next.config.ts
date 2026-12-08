import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Xuất HTML tĩnh vào ./out để Nginx phục vụ trực tiếp, không cần Node server.
  output: "export",
  // Ảnh đã được tối ưu sẵn (scripts/optimize-images.mjs) nên không cần Image Optimization API.
  images: { unoptimized: true },
  trailingSlash: false,
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
