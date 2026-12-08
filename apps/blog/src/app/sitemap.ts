import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { CATEGORY_LIST, SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE.url}/bai-viet`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE.url}/tools`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE.url}/links`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE.url}/lien-he`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    {
      url: `${SITE.url}/cong-khai-tiep-thi-lien-ket`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE.url}/chinh-sach-quyen-rieng-tu`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    { url: `${SITE.url}/dieu-khoan`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORY_LIST.map((cat) => ({
    url: `${SITE.url}/chuyen-muc/${cat.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE.url}/bai-viet/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...postRoutes];
}
