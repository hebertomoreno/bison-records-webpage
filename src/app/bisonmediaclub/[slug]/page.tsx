import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost } from "../../../lib/blog";
import { getLocale } from "../../../lib/locale";
import { mc } from "../../../lib/mediaclub-translations";
import "../../../styles/blog.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug, await getLocale(), "mediaclub");
  if (!post) return {};
  const description = post.excerpt ?? undefined;
  const images = [post.image ?? "/bmc-og.png"];
  return {
    title: `${post.title} — Bison Media Club`,
    description,
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url: `/bisonmediaclub/${slug}`,
      siteName: "Bison Media Club",
      publishedTime: post.date,
      authors: post.author ? [post.author] : undefined,
      images,
    },
    twitter: { card: "summary_large_image", title: post.title, description, images },
  };
}

export default async function MediaClubPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const post = await getPost(slug, locale, "mediaclub");
  if (!post) notFound();
  const tr = mc(locale);

  return (
    <div className="blog-post">
      <Link href="/bisonmediaclub/articles" className="blog-post__back">{tr.backToAll}</Link>
      <div className="blog-post__meta">
        <span>{new Date(post.date).toLocaleDateString(locale === "es" ? "es-MX" : "en-US", { year: "numeric", month: "long", day: "numeric" })}</span>
        <Link href={`/bisonmediaclub/articles/${post.category}`}>{tr.categories[post.category]}</Link>
        {post.author && <span>{post.author}</span>}
      </div>
      <h1 className="blog-post__title">{post.title}</h1>
      <div className="blog-post__body" dangerouslySetInnerHTML={{ __html: post.content }} />
    </div>
  );
}
