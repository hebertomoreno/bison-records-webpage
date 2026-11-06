import Link from "next/link";
import Image from "next/image";
import { CATEGORIES, getAllPosts } from "../../lib/blog";
import { getLocale } from "../../lib/locale";
import { formatDate, mc } from "../../lib/mediaclub-translations";
import FeaturedArticle from "./_components/FeaturedArticle";

export const dynamic = "force-dynamic";

export default async function MediaClubLanding() {
  const locale = await getLocale();
  const tr = mc(locale);
  const posts = await getAllPosts("mediaclub", locale); // newest first
  const [featured, ...rest] = posts;
  const more = rest.slice(0, 3);

  return (
    <>
      <section className="mc-hero">
        <h1 className="mc-hero__title">
          <Image
            src="/bmc-logo.png"
            alt="Bison Media Club"
            width={1600}
            height={157}
            priority
            className="mc-hero__logo"
          />
        </h1>
      </section>

      <section className="mc-section">
        {featured ? (
          <FeaturedArticle post={featured} locale={locale} />
        ) : (
          <p className="mc-empty">{tr.empty}</p>
        )}
      </section>

      <section className="mc-section">
        <h2 className="mc-section__title">{tr.browse}</h2>
        <div className="mc-tiles">
          {CATEGORIES.map((c) => {
            const latest = posts.find((p) => p.category === c);
            return (
              <Link key={c} href={`/bisonmediaclub/articles/${c}`} className="mc-tile">
                <span className="mc-tile__name">{tr.categories[c]}</span>
                <span className="mc-tile__latest">
                  {latest ? `${tr.latestIn}: ${latest.title}` : tr.nothingYet}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {more.length > 0 && (
        <section className="mc-section">
          <div className="mc-section__head">
            <h2 className="mc-section__title">{tr.latest}</h2>
            <Link href="/bisonmediaclub/articles" className="mc-link">
              {tr.allArticlesArrow}
            </Link>
          </div>
          <div className="mc-feed">
            {more.map((post) => (
              <article key={post.slug} className="mc-entry">
                <Link href={`/bisonmediaclub/${post.slug}`} className="mc-entry__link">
                  {post.image && <img src={post.image} alt="" className="mc-entry__image" />}
                  <h3 className="mc-entry__title">{post.title}</h3>
                </Link>
                <p className="mc-entry__meta">
                  {tr.categories[post.category]} ·{" "}
                  {tr.posted(formatDate(post.date, locale), post.author)}
                </p>
                {post.excerpt && <p className="mc-entry__excerpt">{post.excerpt}</p>}
                <Link href={`/bisonmediaclub/${post.slug}`} className="mc-link">
                  {tr.readOne}
                </Link>
                <p className="mc-entry__divider" aria-hidden="true">
                  * * *
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section id="about" className="mc-section mc-about">
        <h2 className="mc-section__title">{tr.aboutTitle}</h2>
        <p>{tr.about1}</p>
        <p>
          {tr.about2Pre} <a href="mailto:bear@bisonrecords.co">{tr.about2Link}</a>.
        </p>
      </section>
    </>
  );
}
