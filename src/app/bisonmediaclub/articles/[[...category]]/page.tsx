import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, getAllPosts, isCategory } from "../../../../lib/blog";
import { getLocale } from "../../../../lib/locale";
import { formatDate, mc } from "../../../../lib/mediaclub-translations";
import FeaturedArticle from "../../_components/FeaturedArticle";
import "../../../../styles/blog.css";

export const dynamic = "force-dynamic";

// /bisonmediaclub/articles            → everything
// /bisonmediaclub/articles/<category> → one sub-category (movies-tv, games, books, other)
export default async function ArticlesPage({ params }: { params: Promise<{ category?: string[] }> }) {
  const { category: segments } = await params;
  if (segments && (segments.length !== 1 || !isCategory(segments[0]))) notFound();
  const category = segments?.[0] as (typeof CATEGORIES)[number] | undefined;

  const locale = await getLocale();
  const tr = mc(locale);
  const posts = await getAllPosts("mediaclub", locale, category);
  const [featured, ...rest] = posts;

  return (
    <div className="blog-page mc-articles">
      <h1 className="blog-heading">{category ? tr.categories[category] : tr.allArticles}</h1>

      <nav className="mc-tabs" aria-label={tr.browse}>
        <Link href="/bisonmediaclub/articles" className={`mc-tab${!category ? " mc-tab--active" : ""}`}>{tr.all}</Link>
        {CATEGORIES.map((c) => (
          <Link key={c} href={`/bisonmediaclub/articles/${c}`} className={`mc-tab${c === category ? " mc-tab--active" : ""}`}>
            {tr.categories[c]}
          </Link>
        ))}
      </nav>

      {posts.length === 0 && <p>{tr.emptyList}</p>}
      {featured && <FeaturedArticle post={featured} locale={locale} />}

      <div className="blog-list">
        {rest.map((post) => (
          <Link key={post.slug} href={`/bisonmediaclub/${post.slug}`} className="blog-entry">
            {post.image && <img src={post.image} alt={post.title} className="blog-entry__image" />}
            <div className="blog-entry__text">
              <div className="blog-entry__meta">
                <span>{formatDate(post.date, locale)}</span>
                <span>{tr.categories[post.category]}</span>
                {post.author && <span>{post.author}</span>}
              </div>
              <h2 className="blog-entry__title">{post.title}</h2>
              {post.excerpt && <p className="blog-entry__excerpt">{post.excerpt}</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
