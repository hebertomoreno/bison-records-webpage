"use client";

import { useState, useRef } from "react";

export default function FileDropzone({ dest, accept, hint, onUploaded }: {
  dest: string;
  accept: string;
  hint: string;
  onUploaded: (path: string) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setStatus("Uploading…");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("dest", dest);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    setStatus(`Saved: ${data.path}`);
    onUploaded(data.path);
  }

  return (
    <div
      className={`adm-dropzone${dragging ? " adm-dropzone--drag" : ""}`}
      style={{ marginTop: 4 }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files[0]) upload(e.dataTransfer.files[0]); }}
      onClick={() => inputRef.current?.click()}
    >
      <div className="adm-dropzone__label">{status ?? "Drop file here or click to browse"}</div>
      <div className="adm-dropzone__hint">{hint}</div>
      <input ref={inputRef} type="file" accept={accept} style={{ display: "none" }}
        onChange={(e) => { if (e.target.files?.[0]) upload(e.target.files[0]); }} />
    </div>
  );
}
