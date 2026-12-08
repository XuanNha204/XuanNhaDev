import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Lưu ý bảo mật: KHÔNG liệt kê đường dẫn quản trị bí mật vào robots.txt để tránh tự khai báo.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/go/", "/newsletter/"],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
