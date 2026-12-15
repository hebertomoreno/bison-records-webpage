"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const CATEGORY_LABELS: Record<string, string> = {
  "movies-tv": "Movies and TV",
  games: "Games",
  books: "Books",
  other: "Other stuff",
};

interface Post {
  slug: string;
  title: string;
  date: string;
  author: string;
  published: boolean;
  hidden: boolean;
  language: string;
  sections: string[];
  category: string;
}

export default function AdminBlogList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const router = useRouter();

  async function load() {
    const res = await fetch("/api/admin/blog");
    const data = await res.json();
    setPosts(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleHidden(slug: string) {
    await fetch(`/api/admin/blog/${slug}`, { method: "PATCH" });
    load();
  }

  async function deletePost(slug: string) {
    if (!confirm(`Delete "${slug}"?`)) return;
    await fetch(`/api/admin/blog/${slug}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="adm-page-header">
        <h1 className="adm-page-title">Blog Posts</h1>
        <button className="adm-btn adm-btn--primary" onClick={() => router.push("/admin/blog/new")}>
          + New post
        </button>
      </div>

      {posts.length === 0 ? (
        <p style={{ color: "#71717a" }}>No posts yet.</p>
      ) : (
        <div className="adm-list">
          {posts.map((p) => (
            <div key={p.slug} className="adm-list-item">
              <div>
                <Link href={`/admin/blog/${p.slug}`} className="adm-list-item__title">
                  {p.title}
                </Link>
                <div className="adm-list-item__meta">
                  {!p.published && <strong>Draft · </strong>}
                  {p.date}
                  {p.author ? ` · ${p.author}` : ""}
                  {p.language ? ` · ${p.language}` : ""}
                  {` · ${p.sections.map((x) => (x === "mediaclub" ? "Media Club" : "Blog")).join(" + ")}`}
                  {p.sections.includes("mediaclub") && ` · ${CATEGORY_LABELS[p.category] ?? "Other stuff"}`}
                </div>
              </div>
              <div className="adm-list-item__actions">
                {p.published && <button
                  className={`adm-btn ${p.hidden ? "adm-btn--danger" : "adm-btn--ghost"}`}
                  onClick={() => toggleHidden(p.slug)}
                >
                  {p.hidden ? "Hidden" : "Visible"}
                </button>}
                <Link href={`/admin/blog/${p.slug}`} className="adm-btn adm-btn--ghost">
                  Edit
                </Link>
                <button className="adm-btn adm-btn--danger" onClick={() => deletePost(p.slug)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
