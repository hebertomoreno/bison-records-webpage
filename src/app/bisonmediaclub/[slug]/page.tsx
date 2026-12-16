import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost } from "../../../lib/blog";
import { getLocale } from "../../../lib/locale";
import { formatDate, mc } from "../../../lib/mediaclub-translations";
import { sidenotes } from "../../../lib/sidenotes";
import AuthorBio from "../../../components/AuthorBio";
import "../../../styles/blog.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const post = await getPost(slug, locale, "mediaclub");
  if (!post) return {};
  const path = `/bisonmediaclub/${slug}`;
  const description = post.excerpt ?? undefined;
  const images = [post.image ?? "/bmc-og.png"];
  return {
    title: `${post.title} — Bison Media Club`,
    description,
    openGraph: {
      type: "article",
      title: post.title,
      description,
      // Platforms re-fetch og:url for the card, so it must carry the language.
      url: `${path}?lang=${locale}`,
      locale: locale === "es" ? "es_MX" : "en_US",
      siteName: "Bison Media Club",
      publishedTime: post.date,
      authors: post.author ? [post.author] : undefined,
      images,
    },
    twitter: { card: "summary_large_image", title: post.title, description, images },
    alternates: { languages: { en: `${path}?lang=en`, es: `${path}?lang=es` } },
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
      {post.image && <img src={post.image} alt="" className="blog-post__cover" />}
      <div className="blog-post__meta">
        <span>{formatDate(post.date, locale)}</span>
        <Link href={`/bisonmediaclub/articles/${post.category}`}>{tr.categories[post.category]}</Link>
        {post.author && <span>{post.author}</span>}
      </div>
      <h1 className="blog-post__title">{post.title}</h1>
      <div className="blog-post__body" dangerouslySetInnerHTML={{ __html: sidenotes(post.content) }} />
      <AuthorBio author={post.author} locale={locale} />
    </div>
  );
}
