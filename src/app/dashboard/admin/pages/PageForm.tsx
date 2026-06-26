"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../admin.module.css";

interface PageFormProps {
  initialData?: {
    id?: string;
    title: string; slug: string; content: string;
    featuredImage: string; sidebarCta: string; faqJson: string;
    serviceId: string; locationId: string;
    metaTitle: string; metaDescription: string; keywords: string;
    canonicalUrl: string; schemaJson: string; isPublished: boolean;
  };
  services: { id: string; name: string }[];
  locations: { id: string; name: string; type: string }[];
}

interface FaqItem { q: string; a: string }

export default function PageForm({ initialData, services, locations }: PageFormProps) {
  const router = useRouter();
  const isEdit = !!initialData?.id;

  const [form, setForm] = useState({
    title: initialData?.title || "",
    slug: initialData?.slug || "",
    content: initialData?.content || "",
    featuredImage: initialData?.featuredImage || "",
    sidebarCta: initialData?.sidebarCta || "",
    serviceId: initialData?.serviceId || "",
    locationId: initialData?.locationId || "",
    metaTitle: initialData?.metaTitle || "",
    metaDescription: initialData?.metaDescription || "",
    keywords: initialData?.keywords || "",
    canonicalUrl: initialData?.canonicalUrl || "",
    schemaJson: initialData?.schemaJson || "",
    isPublished: initialData?.isPublished ?? true,
  });

  const [faqs, setFaqs] = useState<FaqItem[]>(() => {
    try { return JSON.parse(initialData?.faqJson || "[]"); } catch { return []; }
  });

  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSlugify = () => {
    setForm((f) => ({
      ...f,
      slug: f.title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-"),
    }));
  };

  const addFaq = () => setFaqs([...faqs, { q: "", a: "" }]);
  const removeFaq = (i: number) => setFaqs(faqs.filter((_, idx) => idx !== i));
  const updateFaq = (i: number, field: "q" | "a", val: string) => {
    const updated = [...faqs]; updated[i] = { ...updated[i], [field]: val }; setFaqs(updated);
  };

  const handleSave = async () => {
    setSaving(true); setMessage(null);
    try {
      const url = isEdit ? `/api/admin/pages/${initialData!.id}` : "/api/admin/pages";
      const method = isEdit ? "PUT" : "POST";
      const payload = { ...form, faqJson: JSON.stringify(faqs) };
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage({ type: "success", text: isEdit ? "Page updated!" : "Page created!" });
      if (!isEdit) router.push("/dashboard/admin/pages");
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" });
    } finally { setSaving(false); }
  };

  const handleAIGenerate = async () => {
    if (!form.title) { setMessage({ type: "error", text: "Enter a title first." }); return; }
    setAiLoading(true); setMessage(null);
    try {
      const res = await fetch("/api/admin/ai/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "page", context: { title: form.title, keywords: form.keywords } }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setForm((f) => ({
        ...f,
        content: data.content || f.content, metaTitle: data.metaTitle || f.metaTitle,
        metaDescription: data.metaDescription || f.metaDescription, schemaJson: data.schemaJson || f.schemaJson,
      }));
      setMessage({ type: "success", text: "AI content generated!" });
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" });
    } finally { setAiLoading(false); }
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>{isEdit ? "Edit Page" : "Create New Page"}</h1>
        <button className={styles.btnAI} onClick={handleAIGenerate} disabled={aiLoading}>
          {aiLoading ? "⏳ Generating..." : "✨ Generate with AI"}
        </button>
      </div>

      {message && <div className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}>{message.text}</div>}

      {/* Basic Info */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>📝 Page Details</h3>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Page Title</label>
            <input className={styles.formInput} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} onBlur={handleSlugify} placeholder="e.g. Best Plumber in Kamla Nagar, Agra" />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>URL Slug</label>
            <input className={styles.formInput} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="plumber-in-kamla-nagar-agra" />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Featured Image URL</label>
            <input className={styles.formInput} value={form.featuredImage} onChange={(e) => setForm({ ...form, featuredImage: e.target.value })} placeholder="https://... or /images/..." />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Published</label>
            <select className={styles.formSelect} value={form.isPublished ? "true" : "false"} onChange={(e) => setForm({ ...form, isPublished: e.target.value === "true" })}>
              <option value="true">Published</option><option value="false">Draft</option>
            </select>
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Content (HTML)</label>
            <textarea className={styles.formTextarea} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="<h2>Your content here...</h2>" rows={12} />
          </div>
        </div>
      </div>

      {/* Service & Location Linking */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>🔗 Service & Location</h3>
        <p style={{ fontSize: "0.8rem", color: "var(--color-gray-500)", marginBottom: "1rem" }}>Link this page to a service and location to show a vendor widget and location-specific content.</p>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Service (shows vendor widget)</label>
            <select className={styles.formSelect} value={form.serviceId} onChange={(e) => setForm({ ...form, serviceId: e.target.value })}>
              <option value="">None</option>
              {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Location (filters vendors)</label>
            <select className={styles.formSelect} value={form.locationId} onChange={(e) => setForm({ ...form, locationId: e.target.value })}>
              <option value="">None</option>
              {locations.map((l) => <option key={l.id} value={l.id}>[{l.type}] {l.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Sidebar CTA */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>📱 Sidebar CTA</h3>
        <p style={{ fontSize: "0.8rem", color: "var(--color-gray-500)", marginBottom: "0.75rem" }}>Custom HTML for the sidebar call-to-action card (shown alongside the content).</p>
        <textarea className={styles.formTextarea} value={form.sidebarCta} onChange={(e) => setForm({ ...form, sidebarCta: e.target.value })} rows={5} placeholder='<h3>Get a Free Quote</h3><p>Call now: 9876543210</p>' />
      </div>

      {/* FAQ Builder */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>❓ FAQ</h3>
        {faqs.map((faq, i) => (
          <div key={i} style={{ marginBottom: "1rem", padding: "1rem", background: "var(--color-gray-50)", borderRadius: "var(--radius-md)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-gray-500)" }}>Q{i + 1}</span>
              <button className={styles.btnDanger} style={{ fontSize: "0.75rem", padding: "0.2rem 0.5rem" }} onClick={() => removeFaq(i)}>✕</button>
            </div>
            <input className={styles.formInput} value={faq.q} onChange={(e) => updateFaq(i, "q", e.target.value)} placeholder="Question..." style={{ marginBottom: "0.5rem" }} />
            <textarea className={styles.formTextarea} value={faq.a} onChange={(e) => updateFaq(i, "a", e.target.value)} placeholder="Answer..." rows={2} />
          </div>
        ))}
        <button className={styles.btnSmall} style={{ background: "#eff6ff", color: "#2563eb" }} onClick={addFaq}>+ Add FAQ</button>
      </div>

      {/* SEO */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>🔍 SEO Settings</h3>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}><label className={styles.formLabel}>Meta Title</label><input className={styles.formInput} value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Keywords</label><input className={styles.formInput} value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} placeholder="plumber, kamla nagar, agra" /></div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}><label className={styles.formLabel}>Meta Description</label><input className={styles.formInput} value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Canonical URL</label><input className={styles.formInput} value={form.canonicalUrl} onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })} /></div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}><label className={styles.formLabel}>Schema JSON-LD</label><textarea className={styles.formTextarea} value={form.schemaJson} onChange={(e) => setForm({ ...form, schemaJson: e.target.value })} rows={5} placeholder='{"@context":"https://schema.org",...}' /></div>
        </div>
      </div>

      <div className={styles.formActions}>
        <button className={styles.btnSave} onClick={handleSave} disabled={saving}>{saving ? "Saving..." : isEdit ? "Update Page" : "Create Page"}</button>
        <a href="/dashboard/admin/pages" className={styles.btnCancel}>Cancel</a>
      </div>
    </>
  );
}
