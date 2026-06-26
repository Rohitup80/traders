"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../admin.module.css";

interface Ad {
  id: string;
  name: string;
  htmlCode: string;
  placement: string;
  isEnabled: boolean;
  startDate: string | null;
  endDate: string | null;
}

export default function AdsClient({ ads: initialAds }: { ads: Ad[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", htmlCode: "", placement: "homepage", isEnabled: true, startDate: "", endDate: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleAdd = async () => {
    setSaving(true); setMessage(null);
    try {
      const payload = {
        ...form,
        startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
      };
      const res = await fetch("/api/admin/ads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Ad created!" });
      setShowForm(false);
      setForm({ name: "", htmlCode: "", placement: "homepage", isEnabled: true, startDate: "", endDate: "" });
      router.refresh();
    } catch (err: any) { setMessage({ type: "error", text: err.message }); }
    finally { setSaving(false); }
  };

  const handleToggle = async (id: string, currentState: boolean) => {
    try {
      await fetch(`/api/admin/ads/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isEnabled: !currentState }) });
      router.refresh();
    } catch { alert("Failed to toggle"); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete ad "${name}"?`)) return;
    try {
      await fetch(`/api/admin/ads/${id}`, { method: "DELETE" });
      router.refresh();
    } catch { alert("Failed to delete"); }
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Ads Management</h1>
        <button className={styles.headerBtn} onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Cancel" : "+ Add Ad"}
        </button>
      </div>

      {message && <div className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}>{message.text}</div>}

      {showForm && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Create New Ad</h3>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Ad Name</label>
              <input className={styles.formInput} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Homepage Banner Ad" />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Placement</label>
              <select className={styles.formSelect} value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
                <option value="homepage">Homepage</option>
                <option value="blog">Blog Pages</option>
                <option value="service">Service Pages</option>
                <option value="sidebar">Sidebar</option>
                <option value="footer">Footer</option>
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Start Date (optional)</label>
              <input className={styles.formInput} type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>End Date (optional)</label>
              <input className={styles.formInput} type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
            <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
              <label className={styles.formLabel}>HTML / Script Code</label>
              <textarea className={styles.formTextarea} value={form.htmlCode} onChange={(e) => setForm({ ...form, htmlCode: e.target.value })} rows={6} placeholder="<div>Your ad code here...</div>" />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Enabled</label>
              <select className={styles.formSelect} value={form.isEnabled ? "true" : "false"} onChange={(e) => setForm({ ...form, isEnabled: e.target.value === "true" })}>
                <option value="true">Yes — Active</option>
                <option value="false">No — Disabled</option>
              </select>
            </div>
          </div>
          <div className={styles.formActions}>
            <button className={styles.btnSave} onClick={handleAdd} disabled={saving}>{saving ? "Creating..." : "Create Ad"}</button>
          </div>
        </div>
      )}

      <table className={styles.table}>
        <thead>
          <tr><th>Name</th><th>Placement</th><th>Status</th><th>Schedule</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {initialAds.length === 0 ? (
            <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--color-gray-400)", padding: "2rem" }}>No ads configured yet. Click "+ Add Ad" to create one.</td></tr>
          ) : (
            initialAds.map((ad) => (
              <tr key={ad.id}>
                <td style={{ fontWeight: 600 }}>{ad.name}</td>
                <td><span className={`${styles.badge} ${styles.badgeVendor}`}>{ad.placement}</span></td>
                <td>
                  <button
                    className={`${styles.toggleBtn} ${ad.isEnabled ? styles.toggleOn : styles.toggleOff}`}
                    onClick={() => handleToggle(ad.id, ad.isEnabled)}
                    aria-label={ad.isEnabled ? "Disable" : "Enable"}
                  />
                </td>
                <td>{ad.startDate ? `${new Date(ad.startDate).toLocaleDateString()} — ${ad.endDate ? new Date(ad.endDate).toLocaleDateString() : "∞"}` : "Always"}</td>
                <td><button className={styles.btnDanger} onClick={() => handleDelete(ad.id, ad.name)}>Delete</button></td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </>
  );
}
