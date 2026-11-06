import Link from "next/link";
import type { PostMeta } from "../../../lib/blog";
import type { Locale } from "../../../lib/translations";
import { formatDate, mc } from "../../../lib/mediaclub-translations";

// The featured article: for now, simply the most recent one in the list it heads.
export default function FeaturedArticle({ post, locale }: { post: PostMeta; locale: Locale }) {
  const tr = mc(locale);
  const href = `/bisonmediaclub/${post.slug}`;
  return (
    <article className="mc-featured">
      <p className="mc-eyebrow">{tr.featured} · {tr.categories[post.category]}</p>
      <Link href={href} className="mc-featured__link">
        {post.image && <img src={post.image} alt="" className="mc-featured__image" />}
        <h2 className="mc-featured__title">{post.title}</h2>
      </Link>
      <p className="mc-entry__meta">{tr.posted(formatDate(post.date, locale), post.author)}</p>
      {post.excerpt && <p className="mc-entry__excerpt">{post.excerpt}</p>}
      <Link href={href} className="mc-link">{tr.readOne}</Link>
    </article>
  );
}
