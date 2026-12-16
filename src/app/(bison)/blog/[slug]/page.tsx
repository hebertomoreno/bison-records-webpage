import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getAllPosts } from "../../../../lib/blog";
import "../../../../styles/blog.css";
import { getLocale } from "../../../../lib/locale";
import { t } from "../../../../lib/translations";
import AuthorBio from "../../../../components/AuthorBio";

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const post = await getPost(slug, locale);
  if (!post) notFound();
  const tr = t(locale);

  return (
    <div className="blog-post">
      <Link href="/blog" className="blog-post__back">{tr.blog.back}</Link>
      <div className="blog-post__meta">
        <span>{new Date(post.date).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" })}</span>
        {post.author && <span>{post.author}</span>}
      </div>
      <h1 className="blog-post__title">{post.title}</h1>
      <div
        className="blog-post__body"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
      <AuthorBio author={post.author} locale={locale} />
    </div>
  );
}
