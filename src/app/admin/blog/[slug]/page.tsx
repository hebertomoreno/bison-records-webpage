"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import FileDropzone from "../../_components/FileDropzone";

const EMPTY = { title: "", date: new Date().toISOString().slice(0, 10), author: "", excerpt: "", image: "", body: "", language: "en", sections: ["blog"] as string[], category: "", published: false, hidden: false };

export default function BlogEditor() {
  const { slug } = useParams<{ slug: string }>();
  const isNew = slug === "new";
  // Translations ("slug.es") follow their English original's published/hidden state and image.
  const isTranslation = slug.includes(".");
  const router = useRouter();

  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/admin/blog/${slug}`).then((r) => r.json()).then((d) => {
      setForm({ title: d.title, date: d.date, author: d.author, excerpt: d.excerpt, image: d.image ?? "", body: d.body, language: d.language ?? "en", sections: d.sections ?? ["blog"], category: d.category ?? "", published: d.published ?? true, hidden: d.hidden ?? false });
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

  // Save keeps the current state; Publish / Unpublish save and change it.
  async function save(published = form.published) {
    if (form.sections.length === 0) {
      setStatus("Pick at least one section");
      return;
    }
    if (published && !form.excerpt.trim()) {
      setStatus("Add an excerpt before publishing");
      return;
    }
    const publishing = published && !form.published;
    const unpublishing = !published && form.published;
    if (publishing && !isTranslation && form.sections.includes("mediaclub") && !form.image &&
        !confirm("Are you sure you want to publish this with no image? We'll default to the BMC logo.")) {
      return;
    }
    if (unpublishing && !confirm("Unpublish this post? Its link will stop working until you publish it again.")) {
      return;
    }
    const next = { ...form, published };
    setStatus("Saving…");
    if (isNew) {
      const res = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const { slug: newSlug } = await res.json();
      router.replace(`/admin/blog/${newSlug}`);
    } else {
      await fetch(`/api/admin/blog/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
    }
    setForm(next);
    setStatus(publishing ? "Published!" : unpublishing ? "Unpublished" : "Saved!");
    setTimeout(() => setStatus(""), 2000);
  }

  const stateLabel = !form.published ? "Draft" : form.hidden ? "Published · hidden from lists" : "Published";

  return (
    <div>
      <Link href="/admin/blog" className="adm-back">← All posts</Link>
      <div className="adm-page-header">
        <h1 className="adm-page-title">{isNew ? "New post" : "Edit post"}</h1>
        {!isTranslation && <span className="adm-form-status">{stateLabel}</span>}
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
            <label>Excerpt (required to publish)</label>
            <input required value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} placeholder="Short summary shown in the list" />
            <div className="adm-dropzone__hint">Also the description on social share cards, keep it to a sentence or two.</div>
          </div>
        </div>

        <div className="adm-field">
          <label>{isTranslation ? "Cover image (this language only; leave empty to use the English cover)" : "Cover image (used for every language unless a translation sets its own)"}</label>
          <input value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="Image URL (or upload below)" />
          <FileDropzone dest="images/blog" accept="image/*" hint="Shown on social share cards. 1200×630 works best." onUploaded={(path) => set("image", path)} />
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

        {!isTranslation && form.published && (
          <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input type="checkbox" checked={form.hidden} onChange={(e) => setForm((f) => ({ ...f, hidden: e.target.checked }))} />
            Hide from lists (the link still works)
          </label>
        )}

        <div className="adm-form-actions">
          {isTranslation ? (
            <button className="adm-btn adm-btn--primary" onClick={() => save()}>Save</button>
          ) : form.published ? (
            <>
              <button className="adm-btn adm-btn--primary" onClick={() => save()}>Save</button>
              <button className="adm-btn adm-btn--danger" onClick={() => save(false)}>Unpublish</button>
            </>
          ) : (
            <>
              <button className="adm-btn adm-btn--ghost" onClick={() => save()}>Save draft</button>
              <button className="adm-btn adm-btn--primary" onClick={() => save(true)}>Publish</button>
            </>
          )}
          {status && <span className="adm-form-status">{status}</span>}
        </div>
        {isTranslation && <p className="adm-dropzone__hint">Publishing and visibility follow the English version.</p>}
      </div>
    </div>
  );
}
