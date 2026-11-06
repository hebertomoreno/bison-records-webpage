"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const EMPTY = { title: "", date: new Date().toISOString().slice(0, 10), author: "", excerpt: "", body: "", language: "en", sections: ["blog"] as string[], category: "" };

export default function BlogEditor() {
  const { slug } = useParams<{ slug: string }>();
  const isNew = slug === "new";
  const router = useRouter();

  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/admin/blog/${slug}`).then((r) => r.json()).then((d) => {
      setForm({ title: d.title, date: d.date, author: d.author, excerpt: d.excerpt, body: d.body, language: d.language ?? "en", sections: d.sections ?? ["blog"], category: d.category ?? "" });
    });
  }, [slug]);

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function toggleSection(name: string) {
    setForm((f) => ({
      ...f,
      sections: f.sections.includes(name) ? f.sections.filter((x) => x !== name) : [...f.sections, name],
    }));
  }

  async function save() {
    if (form.sections.length === 0) {
      setStatus("Pick at least one section");
      return;
    }
    setStatus("Saving…");
    if (isNew) {
      const res = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const { slug: newSlug } = await res.json();
      setStatus("Saved!");
      router.replace(`/admin/blog/${newSlug}`);
    } else {
      await fetch(`/api/admin/blog/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setStatus("Saved!");
    }
    setTimeout(() => setStatus(""), 2000);
  }

  return (
    <div>
      <Link href="/admin/blog" className="adm-back">← All posts</Link>
      <div className="adm-page-header">
        <h1 className="adm-page-title">{isNew ? "New post" : "Edit post"}</h1>
      </div>

      <div className="adm-form">
        <div className="adm-form-row">
          <div className="adm-field">
            <label>Title</label>
            <input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Post title" />
          </div>
          <div className="adm-field">
            <label>Date</label>
            <input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} />
          </div>
          <div className="adm-field">
            <label>Language</label>
            <select value={form.language} onChange={(e) => set("language", e.target.value)}>
              <option value="en">English</option>
              <option value="es">Spanish</option>
            </select>
          </div>
        </div>

        <div className="adm-form-row">
          <div className="adm-field">
            <label>Author</label>
            <input value={form.author} onChange={(e) => set("author", e.target.value)} placeholder="Author name" />
          </div>
          <div className="adm-field">
            <label>Excerpt</label>
            <input value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} placeholder="Short summary shown in the list" />
          </div>
        </div>

        <div className="adm-field">
          <label>Publish to</label>
          <div style={{ display: "flex", gap: "1.5rem" }}>
            <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input type="checkbox" checked={form.sections.includes("blog")} onChange={() => toggleSection("blog")} />
              Bison Blog
            </label>
            <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input type="checkbox" checked={form.sections.includes("mediaclub")} onChange={() => toggleSection("mediaclub")} />
              Bison Media Club
            </label>
          </div>
        </div>

        {form.sections.includes("mediaclub") && (
          <div className="adm-field">
            <label>Media Club category</label>
            <select value={form.category} onChange={(e) => set("category", e.target.value)}>
              <option value="">Other stuff (default)</option>
              <option value="movies-tv">Movies and TV</option>
              <option value="games">Games</option>
              <option value="books">Books</option>
              <option value="other">Other stuff</option>
            </select>
          </div>
        )}

        <div className="adm-field">
          <label>Body (Markdown)</label>
          <textarea
            className="adm-body"
            value={form.body}
            onChange={(e) => set("body", e.target.value)}
            placeholder="Write your post in Markdown…"
          />
        </div>

        <div className="adm-form-actions">
          <button className="adm-btn adm-btn--primary" onClick={save}>Save</button>
          {status && <span className="adm-form-status">{status}</span>}
        </div>
      </div>
    </div>
  );
}
