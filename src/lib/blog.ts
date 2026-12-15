import { and, desc, eq, sql } from "drizzle-orm";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";
import { db } from "../db";
import { blogPosts } from "../db/schema";

export type Section = "blog" | "mediaclub";
export const SECTIONS: Section[] = ["blog", "mediaclub"];

// Media Club sub-categories (one per article). Null/unknown is treated as "other".
export type Category = "movies-tv" | "games" | "books" | "other";
export const CATEGORIES: Category[] = ["movies-tv", "games", "books", "other"];

export function isCategory(value: unknown): value is Category {
  return typeof value === "string" && (CATEGORIES as string[]).includes(value);
}

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  author: string;
  excerpt: string;
  image?: string;
  category: Category;
  hidden?: boolean;
}

export interface Post extends PostMeta {
  content: string;
}

// Newest first. Pass `category` to filter a Media Club sub-category. The first
// item is the "featured" article (for now: simply the most recent one).
export async function getAllPosts(
  section: Section = "blog",
  locale: string = "en",
  category?: Category,
): Promise<PostMeta[]> {
  const rows = await db
    .select()
    .from(blogPosts)
    .where(
      and(
        eq(blogPosts.locale, "en"),
        eq(blogPosts.published, true),
        eq(blogPosts.hidden, false),
        sql`${section} = ANY(${blogPosts.sections})`,
        category === "other"
          ? sql`(${blogPosts.category} IS NULL OR ${blogPosts.category} = 'other')`
          : category
            ? eq(blogPosts.category, category)
            : undefined,
      ),
    )
    .orderBy(desc(blogPosts.date), desc(blogPosts.createdAt));

  // Overlay translated title/excerpt/image where a translation exists.
  const translations = new Map<string, typeof blogPosts.$inferSelect>();
  if (locale !== "en") {
    const tr = await db.select().from(blogPosts).where(and(eq(blogPosts.locale, locale), eq(blogPosts.hidden, false)));
    for (const t of tr) translations.set(t.slug, t);
  }

  return rows.map((p) => {
    const t = translations.get(p.slug);
    return {
      slug: p.slug,
      title: t?.title ?? p.title,
      date: p.date,
      author: p.author,
      excerpt: t ? (t.excerpt ?? "") : (p.excerpt ?? ""),
      image: t?.imageUrl ?? p.imageUrl ?? undefined,
      category: isCategory(p.category) ? p.category : "other",
      hidden: p.hidden,
    };
  });
}

// Returns null if the post does not exist or is not published in `section`.
export async function getPost(slug: string, locale?: string, section: Section = "blog"): Promise<Post | null> {
  // The English row is canonical: it decides whether the post is published, and in which `section`.
  const [en] = await db
    .select()
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.locale, "en")));
  if (!en || !en.published || !en.sections.includes(section)) return null;

  let row: typeof blogPosts.$inferSelect | undefined;

  if (locale && locale !== "en") {
    [row] = await db
      .select()
      .from(blogPosts)
      .where(and(eq(blogPosts.slug, slug), eq(blogPosts.locale, locale)));
  }

  if (!row) row = en;

  const processed = await remark().use(remarkGfm).use(remarkHtml, { sanitize: false }).process(row.content);

  return {
    slug: row.slug,
    title: row.title,
    date: row.date,
    author: row.author,
    excerpt: row.excerpt ?? "",
    image: row.imageUrl ?? undefined,
    category: isCategory(en.category) ? en.category : "other",
    content: processed.toString(),
  };
}
