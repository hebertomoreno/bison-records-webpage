import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "../../../../../db";
import { blogPosts } from "../../../../../db/schema";

function devOnly() {
  if (process.env.NODE_ENV !== "development") {
    return Response.json({ error: "Not available" }, { status: 403 });
  }
}

function normalizeCategory(input: unknown): string | null {
  return input === "movies-tv" || input === "games" || input === "books" || input === "other" ? input : null;
}

function normalizeSections(input: unknown): string[] {
  const valid = Array.isArray(input) ? input.filter((s) => s === "blog" || s === "mediaclub") : [];
  return valid.length ? [...new Set(valid)] : ["blog"];
}

// Composite slug from the admin UI: "slug" for locale "en", "slug.xx" otherwise.
function parseCompositeSlug(composite: string): { slug: string; locale: string } {
  const match = composite.match(/^(.*)\.([a-z]{2})$/);
  return match ? { slug: match[1], locale: match[2] } : { slug: composite, locale: "en" };
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const err = devOnly();
  if (err) return err;
  const { slug: composite } = await params;
  const { slug, locale } = parseCompositeSlug(composite);

  const [row] = await db
    .select()
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.locale, locale)));

  if (!row) return Response.json({ error: "Not found" }, { status: 404 });

  return Response.json({
    slug: composite,
    title: row.title,
    date: row.date,
    author: row.author,
    excerpt: row.excerpt ?? "",
    image: row.imageUrl ?? "",
    published: row.published,
    hidden: row.hidden,
    language: row.language ?? "en",
    sections: row.sections,
    category: row.category ?? "",
    body: row.content,
  });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const err = devOnly();
  if (err) return err;
  const { slug: composite } = await params;
  const { slug, locale } = parseCompositeSlug(composite);
  const { title, date, author, excerpt, image, body, published, hidden, language, sections: sectionsInput, category: categoryInput } = await req.json();

  // A translation is published wherever its English original is.
  let sections = normalizeSections(sectionsInput);
  let category = normalizeCategory(categoryInput);
  if (locale !== "en") {
    const [en] = await db
      .select({ sections: blogPosts.sections, category: blogPosts.category })
      .from(blogPosts)
      .where(and(eq(blogPosts.slug, slug), eq(blogPosts.locale, "en")));
    if (en) {
      sections = en.sections;
      category = en.category;
    }
  }

  await db
    .insert(blogPosts)
    .values({
      slug,
      locale,
      title,
      date,
      author: author ?? "",
      excerpt: excerpt ?? null,
      imageUrl: image || null,
      published: published !== false,
      hidden: hidden === true,
      language: language ?? null,
      sections,
      category,
      content: body ?? "",
    })
    .onConflictDoUpdate({
      target: [blogPosts.slug, blogPosts.locale],
      set: {
        title,
        date,
        author: author ?? "",
        excerpt: excerpt ?? null,
        imageUrl: image || null,
        published: published !== false,
        hidden: hidden === true,
        language: language ?? null,
        sections,
        category,
        content: body ?? "",
        updatedAt: new Date(),
      },
    });

  return Response.json({ ok: true });
}

export async function PATCH(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const err = devOnly();
  if (err) return err;
  const { slug: composite } = await params;
  const { slug, locale } = parseCompositeSlug(composite);

  const [row] = await db
    .select()
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.locale, locale)));
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });

  const nowHidden = !row.hidden;
  await db
    .update(blogPosts)
    .set({ hidden: nowHidden, updatedAt: new Date() })
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.locale, locale)));

  return Response.json({ hidden: nowHidden });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const err = devOnly();
  if (err) return err;
  const { slug: composite } = await params;
  const { slug, locale } = parseCompositeSlug(composite);
  await db.delete(blogPosts).where(and(eq(blogPosts.slug, slug), eq(blogPosts.locale, locale)));
  return Response.json({ ok: true });
}
