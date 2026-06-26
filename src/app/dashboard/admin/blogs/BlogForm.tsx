"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../admin.module.css";

interface BlogFormProps {
  initialData?: {
    id?: string;
    title: string;
    slug: string;
    content: string;
    author: string;
    featuredImage: string;
    metaTitle: string;
    metaDescription: string;
    isPublished: boolean;
  };
}

export default function BlogForm({ initialData }: BlogFormProps) {
  const router = useRouter();
  const isEdit = !!initialData?.id;
  const [form, setForm] = useState({
    title: initialData?.title || "",
    slug: initialData?.slug || "",
    content: initialData?.content || "",
    author: initialData?.author || "",
    featuredImage: initialData?.featuredImage || "",
    metaTitle: initialData?.metaTitle || "",
    metaDescription: initialData?.metaDescription || "",
    isPublished: initialData?.isPublished ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSlugify = () => {
    setForm((f) => ({ ...f, slug: f.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-") }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const url = isEdit ? `/api/admin/blogs/${initialData!.id}` : "/api/admin/blogs";
      const res = await fetch(url, { method: isEdit ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage({ type: "success", text: isEdit ? "Post updated!" : "Post created!" });
      if (!isEdit) router.push("/dashboard/admin/blogs");
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleAIGenerate = async () => {
    if (!form.title) { setMessage({ type: "error", text: "Enter a title first." }); return; }
    setAiLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/ai/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "blog", context: { title: form.title } }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setForm((f) => ({ ...f, content: data.content || f.content, metaTitle: data.metaTitle || f.metaTitle, metaDescription: data.metaDescription || f.metaDescription }));
      setMessage({ type: "success", text: "AI content generated! Review before saving." });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>{isEdit ? "Edit Blog Post" : "Create New Blog Post"}</h1>
        <button className={styles.btnAI} onClick={handleAIGenerate} disabled={aiLoading}>
          {aiLoading ? "⏳ Generating..." : "✨ Generate with AI"}
        </button>
      </div>
      {message && <div className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}>{message.text}</div>}
      <div className={styles.panel}>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Title</label>
            <input className={styles.formInput} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} onBlur={handleSlugify} placeholder="How to Fix a Leaking Tap" />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Slug</label>
            <input className={styles.formInput} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Author</label>
            <input className={styles.formInput} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="Traders Team" />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Featured Image URL</label>
            <input className={styles.formInput} value={form.featuredImage} onChange={(e) => setForm({ ...form, featuredImage: e.target.value })} />
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Content (HTML)</label>
            <textarea className={styles.formTextarea} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={12} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Meta Title</label>
            <input className={styles.formInput} value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Published</label>
            <select className={styles.formSelect} value={form.isPublished ? "true" : "false"} onChange={(e) => setForm({ ...form, isPublished: e.target.value === "true" })}>
              <option value="true">Published</option>
              <option value="false">Draft</option>
            </select>
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Meta Description</label>
            <input className={styles.formInput} value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} />
          </div>
        </div>
        <div className={styles.formActions}>
          <button className={styles.btnSave} onClick={handleSave} disabled={saving}>{saving ? "Saving..." : isEdit ? "Update Post" : "Create Post"}</button>
          <a href="/dashboard/admin/blogs" className={styles.btnCancel}>Cancel</a>
        </div>
      </div>
    </>
  );
}
