import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import type { CategorySlug, PostFormat } from "./site";
import { estimateReadingMinutes, normalizeVi, slugifyHeading } from "./text";

const ProofSchema = z
  .object({
    testedAt: z.string(),
    environment: z.string(),
    verdictScore: z.number().min(0).max(10).optional(),
  })
  .optional();

const FrontmatterSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(15),
  category: z.enum(["vps-hosting", "ai-cho-dev", "huong-dan", "goc-lam-viec"]),
  format: z.enum(["review", "so-sanh", "huong-dan"]),
  status: z.enum(["draft", "review", "scheduled", "published", "archived"]).default("published"),
  publishedAt: z.string(),
  updatedAt: z.string().optional(),
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  hasAffiliate: z.boolean().default(false),
  leadMagnet: z.string().optional(),
  waitlistProduct: z.string().optional(),
  quickAnswer: z.string().optional(),
  proof: ProofSchema,
});

export interface TocHeading {
  depth: 2 | 3;
  text: string;
  id: string;
}

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  category: CategorySlug;
  format: PostFormat;
  status: "draft" | "review" | "scheduled" | "published" | "archived";
  publishedAt: string;
  updatedAt: string;
  tags: string[];
  featured: boolean;
  hasAffiliate: boolean;
  leadMagnet?: string;
  waitlistProduct?: string;
  quickAnswer?: string;
  proof?: {
    testedAt: string;
    environment: string;
    verdictScore?: number;
  };
  readingMinutes: number;
}

export interface PostFull extends PostMeta {
  content: string;
  toc: TocHeading[];
}

export interface SearchItem {
  slug: string;
  title: string;
  description: string;
  category: CategorySlug;
  format: PostFormat;
  publishedAt: string;
  readingMinutes: number;
  searchBlob: string;
}

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

function extractToc(markdown: string): TocHeading[] {
  const lines = markdown.split(/\r?\n/);
  const headings: TocHeading[] = [];
  let inCodeFence = false;
  const used = new Map<string, number>();

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const depth = match[1]!.length as 2 | 3;
    const rawText = match[2]!.replace(/[`*_~]/g, "").trim();
    const baseId = slugifyHeading(rawText);
    const count = used.get(baseId) ?? 0;
    used.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count}`;
    headings.push({ depth, text: rawText, id });
  }
  return headings;
}

function isPostVisible(meta: PostMeta): boolean {
  if (meta.status === "published") return true;
  if (meta.status === "scheduled") {
    return new Date(meta.publishedAt).getTime() <= Date.now();
  }
  return false;
}

function loadRawPost(filename: string): PostFull | null {
  const slug = filename.replace(/\.mdx?$/i, "");
  const fullPath = path.join(POSTS_DIR, filename);
  const raw = readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);
  const parsed = FrontmatterSchema.safeParse(data);
  if (!parsed.success) {
    console.warn(`[posts] Bỏ qua ${filename}: frontmatter không hợp lệ`, parsed.error.flatten().fieldErrors);
    return null;
  }
  const fm = parsed.data;
  return {
    slug,
    title: fm.title,
    description: fm.description,
    category: fm.category,
    format: fm.format,
    status: fm.status,
    publishedAt: fm.publishedAt,
    updatedAt: fm.updatedAt || fm.publishedAt,
    tags: fm.tags,
    featured: fm.featured,
    hasAffiliate: fm.hasAffiliate,
    leadMagnet: fm.leadMagnet,
    waitlistProduct: fm.waitlistProduct,
    quickAnswer: fm.quickAnswer,
    proof: fm.proof,
    readingMinutes: estimateReadingMinutes(content),
    content,
    toc: extractToc(content),
  };
}

export function getAllPosts(): PostMeta[] {
  let files: string[] = [];
  try {
    files = readdirSync(POSTS_DIR).filter((f) => /\.mdx?$/i.test(f));
  } catch {
    return [];
  }
  const posts: PostMeta[] = [];
  for (const file of files) {
    const full = loadRawPost(file);
    if (!full || !isPostVisible(full)) continue;
    const { content: _c, toc: _t, ...meta } = full;
    void _c;
    void _t;
    posts.push(meta);
  }
  return posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

export function getPostBySlug(slug: string): PostFull | null {
  if (!/^[a-z0-9-]+$/i.test(slug)) return null;
  for (const ext of [".mdx", ".md"]) {
    try {
      const full = loadRawPost(`${slug}${ext}`);
      if (full && isPostVisible(full)) return full;
    } catch {
      // thử phần mở rộng tiếp theo
    }
  }
  return null;
}

export function getRelatedPosts(current: PostMeta, limit = 3): PostMeta[] {
  const all = getAllPosts().filter((p) => p.slug !== current.slug);
  return all
    .map((p) => {
      let score = 0;
      if (p.category === current.category) score += 3;
      for (const tag of p.tags) {
        if (current.tags.includes(tag)) score += 2;
      }
      return { post: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.post);
}

export function getSearchIndex(): SearchItem[] {
  return getAllPosts().map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    category: p.category,
    format: p.format,
    publishedAt: p.publishedAt,
    readingMinutes: p.readingMinutes,
    searchBlob: normalizeVi(`${p.title} ${p.description} ${p.tags.join(" ")} ${p.category}`),
  }));
}
