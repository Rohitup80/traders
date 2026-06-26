"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "../admin.module.css";
import ImageUploader from "@/components/ImageUploader";

interface Service {
  id: string; name: string; slug: string; description: string | null;
  heroImage: string | null; content: string | null; reviewsContent: string | null;
  faqJson: string | null; metaTitle: string | null; metaDescription: string | null;
  keywords: string | null; canonicalUrl: string | null; schemaJson: string | null;
  _count: { vendors: number };
}

interface Category {
  id: string; name: string; slug: string;
  heroImage: string | null; description: string | null;
  metaTitle: string | null; metaDescription: string | null;
  services: Service[];
}

interface FaqItem { q: string; a: string }

export default function ServicesClient({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [showCatForm, setShowCatForm] = useState(false);
  const [showSvcForm, setShowSvcForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState({ name: "", slug: "", heroImage: "", description: "", metaTitle: "", metaDescription: "" });
  const [svcForm, setSvcForm] = useState({ name: "", slug: "", description: "", categoryId: "", heroImage: "" });
  const [editForm, setEditForm] = useState({
    name: "", slug: "", description: "", categoryId: "", heroImage: "",
    content: "", reviewsContent: "", faqJson: "[]",
    metaTitle: "", metaDescription: "", keywords: "", canonicalUrl: "", schemaJson: "",
  });
  const [editCatForm, setEditCatForm] = useState({ name: "", slug: "", heroImage: "", description: "", metaTitle: "", metaDescription: "" });
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

  const handleAddCategory = async () => {
    setSaving(true); setMessage(null);
    try {
      const res = await fetch("/api/admin/services/categories", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catForm),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Category created!" });
      setShowCatForm(false); setCatForm({ name: "", slug: "", heroImage: "", description: "", metaTitle: "", metaDescription: "" });
      router.refresh();
    } catch (err: unknown) { setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" }); }
    finally { setSaving(false); }
  };

  const handleAddService = async () => {
    setSaving(true); setMessage(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(svcForm),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Service created!" });
      setShowSvcForm(false); setSvcForm({ name: "", slug: "", description: "", categoryId: "", heroImage: "" });
      router.refresh();
    } catch (err: unknown) { setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" }); }
    finally { setSaving(false); }
  };

  const startEdit = (svc: Service) => {
    const faqData: FaqItem[] = (() => { try { return JSON.parse(svc.faqJson || "[]"); } catch { return []; } })();
    setEditingId(svc.id);
    setEditForm({
      name: svc.name, slug: svc.slug, description: svc.description || "",
      categoryId: categories.find((c) => c.services.some((s) => s.id === svc.id))?.id || "",
      heroImage: svc.heroImage || "", content: svc.content || "",
      reviewsContent: svc.reviewsContent || "", faqJson: svc.faqJson || "[]",
      metaTitle: svc.metaTitle || "", metaDescription: svc.metaDescription || "",
      keywords: svc.keywords || "", canonicalUrl: svc.canonicalUrl || "", schemaJson: svc.schemaJson || "",
    });
    setFaqs(faqData);
  };

  const startEditCat = (cat: Category) => {
    setEditingCatId(cat.id);
    setEditCatForm({ name: cat.name, slug: cat.slug, heroImage: cat.heroImage || "", description: cat.description || "", metaTitle: cat.metaTitle || "", metaDescription: cat.metaDescription || "" });
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    setSaving(true); setMessage(null);
    try {
      const res = await fetch(`/api/admin/services/${editingId}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editForm, faqJson: JSON.stringify(faqs) }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Service updated!" });
      setEditingId(null); router.refresh();
    } catch (err: unknown) { setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" }); }
    finally { setSaving(false); }
  };

  const handleSaveCatEdit = async () => {
    if (!editingCatId) return;
    setSaving(true); setMessage(null);
    try {
      const res = await fetch(`/api/admin/services/categories/${editingCatId}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editCatForm),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Category updated!" });
      setEditingCatId(null); router.refresh();
    } catch (err: unknown) { setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" }); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete service "${name}"?`)) return;
    try { await fetch(`/api/admin/services/${id}`, { method: "DELETE" }); router.refresh(); }
    catch { alert("Failed"); }
  };

  const handleDeleteCat = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}" and all services?`)) return;
    try { await fetch(`/api/admin/services/categories/${id}`, { method: "DELETE" }); router.refresh(); }
    catch { alert("Failed"); }
  };

  const addFaq = () => setFaqs([...faqs, { q: "", a: "" }]);
  const removeFaq = (i: number) => setFaqs(faqs.filter((_, idx) => idx !== i));
  const updateFaq = (i: number, f: "q" | "a", v: string) => { const u = [...faqs]; u[i] = { ...u[i], [f]: v }; setFaqs(u); };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>🛠️ Services & Categories</h1>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button className={styles.headerBtn} onClick={() => { setShowCatForm(!showCatForm); setShowSvcForm(false); }}>
            {showCatForm ? "✕" : "+ Category"}
          </button>
          <button className={styles.headerBtn} onClick={() => { setShowSvcForm(!showSvcForm); setShowCatForm(false); }}>
            {showSvcForm ? "✕" : "+ Service"}
          </button>
        </div>
      </div>

      {message && <div className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}>{message.text}</div>}

      {/* Add Category Form */}
      {showCatForm && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Add Category</h3>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Name</label>
              <input className={styles.formInput} value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value, slug: slugify(e.target.value) })} placeholder="e.g. Home Repair" />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Slug</label>
              <input className={styles.formInput} value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} />
            </div>
          </div>
          <div className={styles.formActions}><button className={styles.btnSave} onClick={handleAddCategory} disabled={saving}>{saving ? "..." : "Create"}</button></div>
        </div>
      )}

      {/* Add Service Form */}
      {showSvcForm && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Add Service</h3>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Name</label>
              <input className={styles.formInput} value={svcForm.name} onChange={(e) => setSvcForm({ ...svcForm, name: e.target.value, slug: slugify(e.target.value) })} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Slug</label>
              <input className={styles.formInput} value={svcForm.slug} onChange={(e) => setSvcForm({ ...svcForm, slug: e.target.value })} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Category</label>
              <select className={styles.formSelect} value={svcForm.categoryId} onChange={(e) => setSvcForm({ ...svcForm, categoryId: e.target.value })}>
                <option value="">Select...</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
              <label className={styles.formLabel}>Description</label>
              <textarea className={styles.formTextarea} value={svcForm.description} onChange={(e) => setSvcForm({ ...svcForm, description: e.target.value })} rows={2} />
            </div>
          </div>
          <div className={styles.formActions}><button className={styles.btnSave} onClick={handleAddService} disabled={saving}>{saving ? "..." : "Create"}</button></div>
        </div>
      )}

      {/* Categories + Services */}
      {categories.map((cat) => (
        <div key={cat.id} className={styles.panel}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h3 className={styles.panelTitle} style={{ margin: 0 }}>
              {cat.name} <span style={{ fontSize: "0.8rem", color: "var(--color-gray-400)", fontWeight: 400 }}>/{cat.slug}</span>
            </h3>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className={styles.btnSmall} style={{ background: "#eff6ff", color: "#2563eb" }} onClick={() => startEditCat(cat)}>✏️ Edit</button>
              <button className={styles.btnDanger} onClick={() => handleDeleteCat(cat.id, cat.name)}>Delete</button>
            </div>
          </div>

          {/* Category Edit Form */}
          {editingCatId === cat.id && (
            <div style={{ marginBottom: "1.5rem", padding: "1rem", background: "var(--color-gray-50)", borderRadius: "var(--radius-md)" }}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Name</label>
                  <input className={styles.formInput} value={editCatForm.name} onChange={(e) => setEditCatForm({ ...editCatForm, name: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Slug</label>
                  <input className={styles.formInput} value={editCatForm.slug} onChange={(e) => setEditCatForm({ ...editCatForm, slug: e.target.value })} />
                </div>
                <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                  <ImageUploader label="Hero Image" value={editCatForm.heroImage} onChange={(url) => setEditCatForm({ ...editCatForm, heroImage: url })} />
                </div>
                <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                  <label className={styles.formLabel}>Description</label>
                  <textarea className={styles.formTextarea} value={editCatForm.description} onChange={(e) => setEditCatForm({ ...editCatForm, description: e.target.value })} rows={3} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Meta Title</label>
                  <input className={styles.formInput} value={editCatForm.metaTitle} onChange={(e) => setEditCatForm({ ...editCatForm, metaTitle: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Meta Description</label>
                  <input className={styles.formInput} value={editCatForm.metaDescription} onChange={(e) => setEditCatForm({ ...editCatForm, metaDescription: e.target.value })} />
                </div>
              </div>
              <div className={styles.formActions}>
                <button className={styles.btnSave} onClick={handleSaveCatEdit} disabled={saving}>{saving ? "..." : "Save Category"}</button>
                <button className={styles.btnCancel} onClick={() => setEditingCatId(null)}>Cancel</button>
              </div>
            </div>
          )}

          {/* Services Table */}
          <table className={styles.table}>
            <thead><tr><th>Service</th><th>Slug</th><th>Description</th><th>Vendors</th><th>Page</th><th>Actions</th></tr></thead>
            <tbody>
              {cat.services.map((svc) => (
                <>
                  <tr key={svc.id}>
                    <td style={{ fontWeight: 600 }}>{svc.name}</td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem", color: "var(--color-gray-500)" }}>/{svc.slug}</td>
                    <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{svc.description || "—"}</td>
                    <td><span className={`${styles.badge} ${styles.badgeCustomer}`}>{svc._count.vendors}</span></td>
                    <td>
                      {svc.content ? (
                        <span style={{ padding: "0.2rem 0.5rem", fontSize: "0.75rem", background: "#dcfce7", color: "#166534", borderRadius: "9999px" }}>CMS ✓</span>
                      ) : (
                        <span style={{ padding: "0.2rem 0.5rem", fontSize: "0.75rem", background: "#f3f4f6", color: "#6b7280", borderRadius: "9999px" }}>Basic</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.375rem" }}>
                        <button className={styles.btnSmall} style={{ background: "#eff6ff", color: "#2563eb" }} onClick={() => startEdit(svc)}>✏️ Edit</button>
                        <Link href={`/services/${svc.slug}`} target="_blank" className={styles.btnSmall} style={{ background: "#f0fdf4", color: "#166534", textDecoration: "none" }}>👁️</Link>
                        <button className={styles.btnDanger} style={{ fontSize: "0.75rem", padding: "0.25rem 0.5rem" }} onClick={() => handleDelete(svc.id, svc.name)}>✕</button>
                      </div>
                    </td>
                  </tr>

                  {/* Inline Edit Panel */}
                  {editingId === svc.id && (
                    <tr key={`edit-${svc.id}`}>
                      <td colSpan={6} style={{ padding: 0 }}>
                        <div style={{ padding: "1.5rem", background: "#fafbfc", borderTop: "2px solid var(--color-primary)" }}>
                          <h4 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem", color: "var(--color-gray-900)" }}>
                            ✏️ Editing: {svc.name}
                          </h4>

                          {/* Basic Info */}
                          <div className={styles.formGrid}>
                            <div className={styles.formGroup}>
                              <label className={styles.formLabel}>Name</label>
                              <input className={styles.formInput} value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                            </div>
                            <div className={styles.formGroup}>
                              <label className={styles.formLabel}>Slug</label>
                              <input className={styles.formInput} value={editForm.slug} onChange={(e) => setEditForm({ ...editForm, slug: e.target.value })} />
                            </div>
                            <div className={styles.formGroup}>
                              <label className={styles.formLabel}>Category</label>
                              <select className={styles.formSelect} value={editForm.categoryId} onChange={(e) => setEditForm({ ...editForm, categoryId: e.target.value })}>
                                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                              </select>
                            </div>
                            <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                              <label className={styles.formLabel}>Short Description</label>
                              <textarea className={styles.formTextarea} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={2} />
                            </div>
                          </div>

                          {/* Hero Image */}
                          <div style={{ marginTop: "1rem" }}>
                            <ImageUploader label="🖼️ Hero Image" value={editForm.heroImage} onChange={(url) => setEditForm({ ...editForm, heroImage: url })} />
                          </div>

                          {/* Content */}
                          <div style={{ marginTop: "1rem" }}>
                            <label className={styles.formLabel}>📝 Page Content (HTML)</label>
                            <textarea className={styles.formTextarea} value={editForm.content} onChange={(e) => setEditForm({ ...editForm, content: e.target.value })} rows={8} placeholder="<h2>About this service...</h2><p>...</p>" />
                          </div>

                          {/* Reviews */}
                          <div style={{ marginTop: "1rem" }}>
                            <label className={styles.formLabel}>⭐ Reviews Content (HTML)</label>
                            <textarea className={styles.formTextarea} value={editForm.reviewsContent} onChange={(e) => setEditForm({ ...editForm, reviewsContent: e.target.value })} rows={4} placeholder='<div class="review">...</div>' />
                          </div>

                          {/* FAQ */}
                          <div style={{ marginTop: "1rem" }}>
                            <label className={styles.formLabel}>❓ FAQ</label>
                            {faqs.map((faq, i) => (
                              <div key={i} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", alignItems: "start" }}>
                                <input className={styles.formInput} style={{ flex: 1 }} value={faq.q} onChange={(e) => updateFaq(i, "q", e.target.value)} placeholder="Question" />
                                <input className={styles.formInput} style={{ flex: 2 }} value={faq.a} onChange={(e) => updateFaq(i, "a", e.target.value)} placeholder="Answer" />
                                <button className={styles.btnDanger} style={{ padding: "0.4rem 0.5rem", fontSize: "0.75rem" }} onClick={() => removeFaq(i)}>✕</button>
                              </div>
                            ))}
                            <button className={styles.btnSmall} style={{ background: "#eff6ff", color: "#2563eb" }} onClick={addFaq}>+ FAQ</button>
                          </div>

                          {/* SEO */}
                          <div style={{ marginTop: "1.5rem", padding: "1rem", background: "white", borderRadius: "var(--radius-md)", border: "1px solid var(--color-gray-200)" }}>
                            <h5 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "0.75rem" }}>🔍 SEO Settings</h5>
                            <div className={styles.formGrid}>
                              <div className={styles.formGroup}>
                                <label className={styles.formLabel}>Meta Title</label>
                                <input className={styles.formInput} value={editForm.metaTitle} onChange={(e) => setEditForm({ ...editForm, metaTitle: e.target.value })} />
                              </div>
                              <div className={styles.formGroup}>
                                <label className={styles.formLabel}>Keywords</label>
                                <input className={styles.formInput} value={editForm.keywords} onChange={(e) => setEditForm({ ...editForm, keywords: e.target.value })} />
                              </div>
                              <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                                <label className={styles.formLabel}>Meta Description</label>
                                <input className={styles.formInput} value={editForm.metaDescription} onChange={(e) => setEditForm({ ...editForm, metaDescription: e.target.value })} />
                              </div>
                              <div className={styles.formGroup}>
                                <label className={styles.formLabel}>Canonical URL</label>
                                <input className={styles.formInput} value={editForm.canonicalUrl} onChange={(e) => setEditForm({ ...editForm, canonicalUrl: e.target.value })} />
                              </div>
                            </div>
                          </div>

                          <div className={styles.formActions} style={{ marginTop: "1rem" }}>
                            <button className={styles.btnSave} onClick={handleSaveEdit} disabled={saving}>{saving ? "Saving..." : "💾 Save Service"}</button>
                            <button className={styles.btnCancel} onClick={() => setEditingId(null)}>Cancel</button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {cat.services.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--color-gray-400)" }}>No services</td></tr>}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
