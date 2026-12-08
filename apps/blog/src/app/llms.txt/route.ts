import { getAllPosts } from "@/lib/posts";
import { CATEGORY_LIST, SITE } from "@/lib/site";

export function GET() {
  const posts = getAllPosts();

  const lines = [
    `# ${SITE.name}`,
    ``,
    `> ${SITE.description}`,
    ``,
    `- Tác giả: ${SITE.author.name} (${SITE.infoUrl})`,
    `- GitHub: ${SITE.author.github}`,
    `- RSS: ${SITE.url}/rss.xml`,
    `- Công khai tiếp thị liên kết: ${SITE.url}/cong-khai-tiep-thi-lien-ket`,
    ``,
    `## Chuyên mục chính`,
    ...CATEGORY_LIST.map((c) => `- [${c.name}](${SITE.url}/chuyen-muc/${c.slug}): ${c.description}`),
    ``,
    `## Bài viết nổi bật & Hướng dẫn thực chiến`,
    ...posts.map(
      (p) =>
        `- [${p.title}](${SITE.url}/bai-viet/${p.slug}) (cập nhật ${p.updatedAt}): ${p.quickAnswer || p.description}`,
    ),
    ``,
    `## Công cụ miễn phí & Liên kết`,
    `- [Công cụ tính chi phí VPS/AI & Waitlist SaaS](${SITE.url}/tools)`,
    `- [Trang liên kết nhanh](${SITE.url}/links)`,
    ``,
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
