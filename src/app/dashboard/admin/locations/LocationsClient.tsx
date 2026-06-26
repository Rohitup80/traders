"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "../admin.module.css";

interface Location {
  id: string;
  name: string;
  slug: string;
  type: string;
  isActive: boolean;
  locationPage?: { id: string; isPublished: boolean } | null;
  _count?: { children?: number; vendorLocations?: number };
  children?: Location[];
}

export default function LocationsClient({ locations }: { locations: Location[] }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [showForm, setShowForm] = useState<string | null>(null); // null | "STATE" | parentId
  const [form, setForm] = useState({ name: "", slug: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const toggle = (id: string) => setExpanded((e) => ({ ...e, [id]: !e[id] }));

  const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

  const getTypeForParent = (parentType: string | null) => {
    if (!parentType) return "STATE";
    if (parentType === "STATE") return "DISTRICT";
    return "AREA";
  };

  const handleAdd = async (type: string, parentId: string | null) => {
    setSaving(true); setMessage(null);
    try {
      const res = await fetch("/api/admin/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, slug: form.slug, type, parentId }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: `${type} created!` });
      setShowForm(null); setForm({ name: "", slug: "" }); router.refresh();
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" });
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}" and all its children?`)) return;
    try {
      const res = await fetch(`/api/admin/locations/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
    } catch { alert("Failed to delete"); }
  };

  const renderLocationNode = (loc: Location, depth: number) => {
    const isExpanded = expanded[loc.id];
    const hasChildren = loc.children && loc.children.length > 0;
    const childType = getTypeForParent(loc.type);
    const childLabel = loc.type === "STATE" ? "District" : "Area";

    return (
      <div key={loc.id} style={{ marginLeft: depth * 24 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.625rem 0.875rem",
          background: depth === 0 ? "white" : "transparent",
          borderBottom: "1px solid var(--color-gray-100)",
          borderRadius: depth === 0 ? "var(--radius-md)" : 0,
        }}>
          {/* Expand toggle */}
          {(hasChildren || loc.type !== "AREA") && (
            <button onClick={() => toggle(loc.id)} style={{
              width: 24, height: 24, border: "none", background: "none", cursor: "pointer",
              fontSize: "0.8rem", color: "var(--color-gray-400)",
            }}>
              {isExpanded ? "▼" : "▶"}
            </button>
          )}
          {loc.type === "AREA" && !hasChildren && <span style={{ width: 24 }} />}

          {/* Type badge */}
          <span style={{
            padding: "0.15rem 0.5rem", fontSize: "0.65rem", fontWeight: 700,
            borderRadius: "9999px", textTransform: "uppercase", letterSpacing: "0.05em",
            background: loc.type === "STATE" ? "#ede9fe" : loc.type === "DISTRICT" ? "#dbeafe" : "#dcfce7",
            color: loc.type === "STATE" ? "#6d28d9" : loc.type === "DISTRICT" ? "#2563eb" : "#166534",
          }}>
            {loc.type}
          </span>

          {/* Name */}
          <span style={{ fontWeight: 600, flex: 1, color: "var(--color-gray-900)" }}>
            {loc.name}
            <span style={{ marginLeft: "0.5rem", fontSize: "0.8rem", color: "var(--color-gray-400)", fontWeight: 400 }}>/{loc.slug}</span>
          </span>

          {/* Page status */}
          {loc.locationPage ? (
            <Link href={`/dashboard/admin/locations/${loc.id}`} className={styles.btnSmall} style={{
              background: loc.locationPage.isPublished ? "#dcfce7" : "#fef3c7",
              color: loc.locationPage.isPublished ? "#166534" : "#92400e",
              fontSize: "0.75rem",
            }}>
              {loc.locationPage.isPublished ? "📄 Published" : "📝 Draft"}
            </Link>
          ) : (
            <Link href={`/dashboard/admin/locations/${loc.id}`} className={styles.btnSmall} style={{
              background: "#f3f4f6", color: "var(--color-gray-600)", fontSize: "0.75rem",
            }}>
              + Add Page
            </Link>
          )}

          {/* Add child button */}
          {loc.type !== "AREA" && (
            <button className={styles.btnSmall} style={{ background: "#eff6ff", color: "#2563eb", fontSize: "0.75rem" }}
              onClick={() => { setShowForm(showForm === loc.id ? null : loc.id); setForm({ name: "", slug: "" }); }}>
              + {childLabel}
            </button>
          )}

          {/* Delete */}
          <button className={styles.btnDanger} style={{ fontSize: "0.75rem", padding: "0.25rem 0.5rem" }}
            onClick={() => handleDelete(loc.id, loc.name)}>✕</button>
        </div>

        {/* Add child form */}
        {showForm === loc.id && (
          <div style={{ marginLeft: (depth + 1) * 24, padding: "0.75rem", background: "#f8fafc", borderBottom: "1px solid var(--color-gray-200)" }}>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input className={styles.formInput} style={{ flex: 1, padding: "0.4rem 0.6rem", fontSize: "0.85rem" }}
                placeholder={`${childLabel} name...`} value={form.name}
                onChange={(e) => setForm({ name: e.target.value, slug: slugify(e.target.value) })} />
              <input className={styles.formInput} style={{ width: 150, padding: "0.4rem 0.6rem", fontSize: "0.85rem" }}
                placeholder="slug" value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })} />
              <button className={styles.btnSave} style={{ padding: "0.4rem 0.875rem", fontSize: "0.85rem" }}
                onClick={() => handleAdd(childType, loc.id)} disabled={saving || !form.name}>
                {saving ? "..." : "Add"}
              </button>
            </div>
          </div>
        )}

        {/* Children */}
        {isExpanded && hasChildren && loc.children!.map((child) => renderLocationNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>📍 Locations</h1>
        <button className={styles.headerBtn} onClick={() => { setShowForm(showForm === "STATE" ? null : "STATE"); setForm({ name: "", slug: "" }); }}>
          {showForm === "STATE" ? "✕ Cancel" : "+ Add State"}
        </button>
      </div>

      <p style={{ color: "var(--color-gray-500)", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
        Manage your location hierarchy: <strong>State → District → Area</strong>. Each location can have a CMS-controlled page with headline, hero, content, reviews, and FAQ.
      </p>

      {message && <div className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}>{message.text}</div>}

      {/* Add State Form */}
      {showForm === "STATE" && (
        <div className={styles.panel} style={{ marginBottom: "1rem" }}>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input className={styles.formInput} style={{ flex: 1 }} placeholder="State name (e.g. Uttar Pradesh)" value={form.name}
              onChange={(e) => setForm({ name: e.target.value, slug: slugify(e.target.value) })} />
            <input className={styles.formInput} style={{ width: 200 }} placeholder="slug" value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })} />
            <button className={styles.btnSave} onClick={() => handleAdd("STATE", null)} disabled={saving || !form.name}>
              {saving ? "..." : "Create State"}
            </button>
          </div>
        </div>
      )}

      {/* Location Tree */}
      <div className={styles.panel} style={{ padding: 0, overflow: "hidden" }}>
        {locations.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-gray-400)" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📍</div>
            No locations yet. Click &quot;+ Add State&quot; to get started.
          </div>
        ) : (
          locations.map((loc) => renderLocationNode(loc, 0))
        )}
      </div>
    </>
  );
}
