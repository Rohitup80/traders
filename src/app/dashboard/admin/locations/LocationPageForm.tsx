"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "../admin.module.css";

interface FaqItem { q: string; a: string }

interface Props {
  locationId: string;
  locationName: string;
  locationType: string;
  breadcrumb: string[];
  initialData: {
    headline: string; heroImage: string; eeatContent: string;
    content: string; reviewsContent: string; faqJson: string;
    metaTitle: string; metaDescription: string; keywords: string;
    canonicalUrl: string; schemaJson: string; isPublished: boolean;
  } | null;
}

export default function LocationPageForm({ locationId, locationName, locationType, breadcrumb, initialData }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [form, setForm] = useState({
    headline: initialData?.headline || `Services in ${locationName}`,
    heroImage: initialData?.heroImage || "",
    eeatContent: initialData?.eeatContent || "",
    content: initialData?.content || "",
    reviewsContent: initialData?.reviewsContent || "",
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

  const addFaq = () => setFaqs([...faqs, { q: "", a: "" }]);
  const removeFaq = (i: number) => setFaqs(faqs.filter((_, idx) => idx !== i));
  const updateFaq = (i: number, field: "q" | "a", val: string) => {
    const updated = [...faqs];
    updated[i] = { ...updated[i], [field]: val };
    setFaqs(updated);
  };

  const handleSave = async () => {
    setSaving(true); setMessage(null);
    try {
      const res = await fetch(`/api/admin/locations/${locationId}/page`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, faqJson: JSON.stringify(faqs) }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Page saved!" });
      router.refresh();
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" });
    } finally { setSaving(false); }
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <div style={{ fontSize: "0.8rem", color: "var(--color-gray-500)", marginBottom: "0.25rem" }}>
            <Link href="/dashboard/admin/locations" style={{ color: "var(--color-primary)", textDecoration: "none" }}>← Locations</Link>
            {" / "}
            {breadcrumb.join(" / ")}
          </div>
          <h1 className={styles.pageTitle}>
            <span style={{ padding: "0.15rem 0.5rem", fontSize: "0.6rem", fontWeight: 700, borderRadius: "9999px", textTransform: "uppercase", letterSpacing: "0.05em", background: locationType === "STATE" ? "#ede9fe" : locationType === "DISTRICT" ? "#dbeafe" : "#dcfce7", color: locationType === "STATE" ? "#6d28d9" : locationType === "DISTRICT" ? "#2563eb" : "#166534", marginRight: "0.5rem", verticalAlign: "middle" }}>
              {locationType}
            </span>
            {locationName} — Page Editor
          </h1>
        </div>
      </div>

      {message && <div className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}>{message.text}</div>}

      {/* Section 1: Headline & Hero */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>🎯 Headline & Hero</h3>
        <div className={styles.formGrid}>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Page Headline (H1)</label>
            <input className={styles.formInput} value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="e.g. Best Home Services in Kamla Nagar, Agra" />
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Hero Image URL</label>
            <input className={styles.formInput} value={form.heroImage} onChange={(e) => setForm({ ...form, heroImage: e.target.value })} placeholder="https://... or /images/..." />
          </div>
        </div>
      </div>

      {/* Section 2: EEAT & Trust */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>🏆 E-E-A-T & Trust Signals</h3>
        <p style={{ fontSize: "0.8rem", color: "var(--color-gray-500)", marginBottom: "0.75rem" }}>Certifications, awards, trust badges, verification details (HTML)</p>
        <textarea className={styles.formTextarea} value={form.eeatContent} onChange={(e) => setForm({ ...form, eeatContent: e.target.value })} rows={6} placeholder='<div class="trust-card">✅ Verified Professionals • 💰 Transparent Pricing</div>' />
      </div>

      {/* Section 3: Main Content */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>📝 Main Content</h3>
        <p style={{ fontSize: "0.8rem", color: "var(--color-gray-500)", marginBottom: "0.75rem" }}>SEO body content about this location (HTML)</p>
        <textarea className={styles.formTextarea} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={10} placeholder="<h2>About services in this area...</h2><p>...</p>" />
      </div>

      {/* Section 4: Reviews */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>⭐ Reviews & Testimonials</h3>
        <p style={{ fontSize: "0.8rem", color: "var(--color-gray-500)", marginBottom: "0.75rem" }}>Curated reviews or testimonials for this area (HTML)</p>
        <textarea className={styles.formTextarea} value={form.reviewsContent} onChange={(e) => setForm({ ...form, reviewsContent: e.target.value })} rows={6} placeholder='<div class="review"><strong>Rahul S.</strong> — "Excellent plumbing service..."</div>' />
      </div>

      {/* Section 5: FAQ */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>❓ FAQ</h3>
        {faqs.map((faq, i) => (
          <div key={i} style={{ marginBottom: "1rem", padding: "1rem", background: "var(--color-gray-50)", borderRadius: "var(--radius-md)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-gray-500)" }}>Question {i + 1}</span>
              <button className={styles.btnDanger} style={{ fontSize: "0.75rem", padding: "0.2rem 0.5rem" }} onClick={() => removeFaq(i)}>✕</button>
            </div>
            <input className={styles.formInput} value={faq.q} onChange={(e) => updateFaq(i, "q", e.target.value)} placeholder="Question..." style={{ marginBottom: "0.5rem" }} />
            <textarea className={styles.formTextarea} value={faq.a} onChange={(e) => updateFaq(i, "a", e.target.value)} placeholder="Answer..." rows={2} />
          </div>
        ))}
        <button className={styles.btnSmall} style={{ background: "#eff6ff", color: "#2563eb" }} onClick={addFaq}>+ Add FAQ</button>
      </div>

      {/* Section 6: SEO */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>🔍 SEO Settings</h3>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}><label className={styles.formLabel}>Meta Title</label><input className={styles.formInput} value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Keywords</label><input className={styles.formInput} value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} placeholder="plumber, agra, kamla nagar" /></div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}><label className={styles.formLabel}>Meta Description</label><textarea className={styles.formTextarea} value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} rows={2} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Canonical URL</label><input className={styles.formInput} value={form.canonicalUrl} onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Published</label><select className={styles.formSelect} value={form.isPublished ? "true" : "false"} onChange={(e) => setForm({ ...form, isPublished: e.target.value === "true" })}><option value="true">Published</option><option value="false">Draft</option></select></div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}><label className={styles.formLabel}>Schema JSON-LD</label><textarea className={styles.formTextarea} value={form.schemaJson} onChange={(e) => setForm({ ...form, schemaJson: e.target.value })} rows={4} placeholder='{"@context":"https://schema.org",...}' /></div>
        </div>
      </div>

      {/* Save */}
      <div className={styles.formActions} style={{ marginBottom: "2rem" }}>
        <button className={styles.btnSave} onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Page"}</button>
        <Link href="/dashboard/admin/locations" className={styles.btnCancel}>Cancel</Link>
      </div>
    </>
  );
}
