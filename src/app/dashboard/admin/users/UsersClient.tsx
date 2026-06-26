"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../admin.module.css";

interface VendorProfile {
  id: string;
  isApproved: boolean;
  rating: number;
  businessName: string | null;
  city: string | null;
  state: string | null;
  experience: number | null;
  description: string | null;
  address: string | null;
  serviceCount: number;
  bookingCount: number;
}

interface User {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: string;
  createdAt: string;
  vendorProfile: VendorProfile | null;
}

interface Props {
  users: User[];
  initialFilter: string;
}

export default function UsersClient({ users: initialUsers, initialFilter }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState(initialFilter);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedVendor, setExpandedVendor] = useState<string | null>(null);
  const [form, setForm] = useState({ email: "", name: "", password: "", role: "CUSTOMER", phone: "" });
  const [editForm, setEditForm] = useState<{
    name: string; email: string; phone: string; role: string;
    businessName: string; city: string; state: string; experience: string;
    description: string; address: string; isApproved: boolean;
  }>({ name: "", email: "", phone: "", role: "CUSTOMER", businessName: "", city: "", state: "", experience: "", description: "", address: "", isApproved: false });
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const roleBadge: Record<string, string> = { ADMIN: styles.badgeAdmin, VENDOR: styles.badgeVendor, CUSTOMER: styles.badgeCustomer };

  const filteredUsers = initialUsers.filter((u) => {
    if (filter === "vendors") return u.role === "VENDOR";
    if (filter === "pending") return u.role === "VENDOR" && u.vendorProfile && !u.vendorProfile.isApproved;
    if (filter === "customers") return u.role === "CUSTOMER";
    return true;
  });

  const pendingCount = initialUsers.filter((u) => u.role === "VENDOR" && u.vendorProfile && !u.vendorProfile.isApproved).length;

  const startEdit = (user: User) => {
    setEditingId(user.id);
    setEditForm({
      name: user.name || "", email: user.email, phone: user.phone || "", role: user.role,
      businessName: user.vendorProfile?.businessName || "", city: user.vendorProfile?.city || "",
      state: user.vendorProfile?.state || "", experience: user.vendorProfile?.experience?.toString() || "",
      description: user.vendorProfile?.description || "", address: user.vendorProfile?.address || "",
      isApproved: user.vendorProfile?.isApproved || false,
    });
    setExpandedVendor(null);
  };

  const handleSaveEdit = async (userId: string) => {
    setSaving(true); setMessage(null);
    try {
      const user = initialUsers.find((u) => u.id === userId);
      const payload: Record<string, unknown> = { name: editForm.name, email: editForm.email, phone: editForm.phone, role: editForm.role };
      if (user?.vendorProfile) {
        payload.vendorProfile = {
          businessName: editForm.businessName, city: editForm.city, state: editForm.state,
          experience: editForm.experience, description: editForm.description,
          address: editForm.address, isApproved: editForm.isApproved,
        };
      }
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "User updated!" });
      setEditingId(null);
      router.refresh();
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" });
    } finally { setSaving(false); }
  };

  const handleAdd = async () => {
    setSaving(true); setMessage(null);
    try {
      const res = await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMessage({ type: "success", text: "User created!" });
      setShowForm(false); setForm({ email: "", name: "", password: "", role: "CUSTOMER", phone: "" }); router.refresh();
    } catch (err: unknown) { setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" }); }
    finally { setSaving(false); }
  };

  const handleDelete = async (userId: string, email: string) => {
    if (!confirm(`Delete user ${email}?`)) return;
    try { const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" }); if (!res.ok) throw new Error("Failed"); router.refresh(); }
    catch { alert("Failed to delete"); }
  };

  const handleApprove = async (userId: string) => {
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ approveVendor: true }) });
      if (!res.ok) throw new Error("Failed");
      setMessage({ type: "success", text: "Vendor approved!" }); router.refresh();
    } catch { alert("Failed to approve"); } finally { setActionLoading(null); }
  };

  const handleReject = async (userId: string) => {
    if (!confirm("Reject this vendor?")) return;
    setActionLoading(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rejectVendor: true }) });
      if (!res.ok) throw new Error("Failed");
      setMessage({ type: "success", text: "Vendor rejected." }); router.refresh();
    } catch { alert("Failed to reject"); } finally { setActionLoading(null); }
  };

  const changeFilter = (f: string) => {
    setFilter(f);
    window.history.replaceState(null, "", f === "all" ? "/dashboard/admin/users" : `/dashboard/admin/users?filter=${f}`);
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Users</h1>
        <button className={styles.headerBtn} onClick={() => setShowForm(!showForm)}>{showForm ? "✕ Cancel" : "+ Add User"}</button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: "0.25rem", marginBottom: "1.5rem", background: "white", borderRadius: "var(--radius-lg)", padding: "0.25rem", boxShadow: "var(--shadow-sm)", width: "fit-content" }}>
        {[
          { key: "all", label: "All Users", count: initialUsers.length },
          { key: "vendors", label: "Vendors", count: initialUsers.filter((u) => u.role === "VENDOR").length },
          { key: "pending", label: "Pending Approval", count: pendingCount },
          { key: "customers", label: "Customers", count: initialUsers.filter((u) => u.role === "CUSTOMER").length },
        ].map((tab) => (
          <button key={tab.key} onClick={() => changeFilter(tab.key)} style={{
            padding: "0.5rem 1rem", fontSize: "0.85rem", fontWeight: 600, border: "none", borderRadius: "var(--radius-md)", cursor: "pointer",
            transition: "all 0.15s", background: filter === tab.key ? "var(--color-primary)" : "transparent", color: filter === tab.key ? "white" : "var(--color-gray-600)",
          }}>
            {tab.label}
            {tab.key === "pending" && tab.count > 0 && (
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "20px", height: "20px", borderRadius: "50%", background: filter === tab.key ? "white" : "var(--color-danger)", color: filter === tab.key ? "var(--color-primary)" : "white", fontSize: "0.7rem", fontWeight: 700, marginLeft: "0.375rem" }}>{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      {message && <div className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}>{message.text}</div>}

      {/* Add User Form */}
      {showForm && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Add New User</h3>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}><label className={styles.formLabel}>Name</label><input className={styles.formInput} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full Name" /></div>
            <div className={styles.formGroup}><label className={styles.formLabel}>Email</label><input className={styles.formInput} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="user@example.com" /></div>
            <div className={styles.formGroup}><label className={styles.formLabel}>Password</label><input className={styles.formInput} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" /></div>
            <div className={styles.formGroup}><label className={styles.formLabel}>Role</label><select className={styles.formSelect} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="CUSTOMER">Customer</option><option value="VENDOR">Vendor</option><option value="ADMIN">Admin</option></select></div>
            <div className={styles.formGroup}><label className={styles.formLabel}>Phone</label><input className={styles.formInput} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Optional" /></div>
          </div>
          <div className={styles.formActions}><button className={styles.btnSave} onClick={handleAdd} disabled={saving}>{saving ? "Creating..." : "Create User"}</button></div>
        </div>
      )}

      {/* Pending View — Card Layout */}
      {filter === "pending" && filteredUsers.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {filteredUsers.map((user) => (
            <div key={user.id} className={styles.panel} style={{ padding: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                    <span style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--color-primary-50)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>👤</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--color-gray-900)" }}>{user.name || "Unnamed"}</div>
                      <div style={{ fontSize: "0.85rem", color: "var(--color-gray-500)" }}>{user.email} {user.phone && `• ${user.phone}`}</div>
                    </div>
                  </div>
                  {user.vendorProfile && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "0.75rem", marginTop: "1rem", padding: "1rem", background: "var(--color-gray-50)", borderRadius: "var(--radius-md)" }}>
                      <div><div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--color-gray-500)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Business</div><div style={{ fontWeight: 600 }}>{user.vendorProfile.businessName || "—"}</div></div>
                      <div><div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--color-gray-500)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Location</div><div style={{ fontWeight: 600 }}>{user.vendorProfile.city || "—"}{user.vendorProfile.state ? `, ${user.vendorProfile.state}` : ""}</div></div>
                      <div><div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--color-gray-500)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Experience</div><div style={{ fontWeight: 600 }}>{user.vendorProfile.experience ? `${user.vendorProfile.experience} years` : "—"}</div></div>
                      <div><div style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--color-gray-500)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Services</div><div style={{ fontWeight: 600 }}>{user.vendorProfile.serviceCount} listed</div></div>
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: "0.5rem", marginLeft: "1.5rem", flexShrink: 0 }}>
                  <button onClick={() => startEdit(user)} className={styles.btnSmall} style={{ background: "#eff6ff", color: "#2563eb" }}>✏️ Edit</button>
                  <button onClick={() => handleApprove(user.id)} disabled={actionLoading === user.id} style={{ padding: "0.5rem 1.25rem", fontSize: "0.9rem", fontWeight: 700, background: "var(--color-primary)", color: "white", border: "none", borderRadius: "var(--radius-md)", cursor: "pointer" }}>
                    {actionLoading === user.id ? "..." : "✓ Approve"}
                  </button>
                  <button onClick={() => handleReject(user.id)} disabled={actionLoading === user.id} className={styles.btnDanger} style={{ padding: "0.5rem 1.25rem", fontSize: "0.9rem" }}>✕ Reject</button>
                </div>
              </div>

              {/* Inline Edit Panel */}
              {editingId === user.id && renderEditForm(user.id, !!user.vendorProfile)}
            </div>
          ))}
        </div>
      )}

      {/* Table View */}
      {filter !== "pending" && (
        <table className={styles.table}>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Vendor Status</th><th>Joined</th><th>Actions</th></tr></thead>
          <tbody>
            {filteredUsers.map((user) => (
              <React.Fragment key={user.id}>
                <tr>
                  <td style={{ fontWeight: 600 }}>{user.name || "—"}</td>
                  <td>{user.email}</td>
                  <td><span className={`${styles.badge} ${roleBadge[user.role]}`}>{user.role}</span></td>
                  <td>{user.vendorProfile ? (user.vendorProfile.isApproved ? <span className={`${styles.badge} ${styles.badgeActive}`}>Approved ⭐{user.vendorProfile.rating.toFixed(1)}</span> : <span className={`${styles.badge} ${styles.badgePending}`}>Pending</span>) : "—"}</td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: "flex", gap: "0.375rem" }}>
                      <button className={styles.btnSmall} style={{ background: "#eff6ff", color: "#2563eb" }} onClick={() => editingId === user.id ? setEditingId(null) : startEdit(user)}>
                        {editingId === user.id ? "Cancel" : "Edit"}
                      </button>
                      {user.vendorProfile && !user.vendorProfile.isApproved && (
                        <button className={styles.btnSmall} style={{ background: "#dcfce7", color: "#166534" }} onClick={() => handleApprove(user.id)}>Approve</button>
                      )}
                      <button className={styles.btnDanger} onClick={() => handleDelete(user.id, user.email)}>Delete</button>
                    </div>
                  </td>
                </tr>
                {editingId === user.id && (
                  <tr><td colSpan={6} style={{ padding: 0 }}>{renderEditForm(user.id, !!user.vendorProfile)}</td></tr>
                )}
              </React.Fragment>
            ))}
            {filteredUsers.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--color-gray-400)" }}>No users found</td></tr>}
          </tbody>
        </table>
      )}
    </>
  );

  function renderEditForm(userId: string, hasVendor: boolean) {
    return (
      <div style={{ background: "#f8fafc", padding: "1.5rem", borderTop: "2px solid var(--color-primary-200)" }}>
        <h4 style={{ fontWeight: 700, marginBottom: "1rem", color: "var(--color-gray-900)" }}>Edit User</h4>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}><label className={styles.formLabel}>Name</label><input className={styles.formInput} value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Email</label><input className={styles.formInput} value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Phone</label><input className={styles.formInput} value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Role</label><select className={styles.formSelect} value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}><option value="CUSTOMER">Customer</option><option value="VENDOR">Vendor</option><option value="ADMIN">Admin</option></select></div>
        </div>
        {hasVendor && (
          <>
            <h4 style={{ fontWeight: 700, marginTop: "1.5rem", marginBottom: "1rem", color: "var(--color-gray-900)" }}>Vendor Profile</h4>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}><label className={styles.formLabel}>Business Name</label><input className={styles.formInput} value={editForm.businessName} onChange={(e) => setEditForm({ ...editForm, businessName: e.target.value })} /></div>
              <div className={styles.formGroup}><label className={styles.formLabel}>City</label><input className={styles.formInput} value={editForm.city} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} /></div>
              <div className={styles.formGroup}><label className={styles.formLabel}>State</label><input className={styles.formInput} value={editForm.state} onChange={(e) => setEditForm({ ...editForm, state: e.target.value })} /></div>
              <div className={styles.formGroup}><label className={styles.formLabel}>Experience (years)</label><input className={styles.formInput} type="number" value={editForm.experience} onChange={(e) => setEditForm({ ...editForm, experience: e.target.value })} /></div>
              <div className={styles.formGroup}><label className={styles.formLabel}>Address</label><input className={styles.formInput} value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} /></div>
              <div className={styles.formGroup}><label className={styles.formLabel}>Approved</label><select className={styles.formSelect} value={editForm.isApproved ? "true" : "false"} onChange={(e) => setEditForm({ ...editForm, isApproved: e.target.value === "true" })}><option value="true">Yes</option><option value="false">No</option></select></div>
              <div className={`${styles.formGroup} ${styles.formGroupFull}`}><label className={styles.formLabel}>Description</label><textarea className={styles.formTextarea} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={3} /></div>
            </div>
          </>
        )}
        <div className={styles.formActions}>
          <button className={styles.btnSave} onClick={() => handleSaveEdit(userId)} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
          <button className={styles.btnCancel} onClick={() => setEditingId(null)}>Cancel</button>
        </div>
      </div>
    );
  }
}

// Need React import for Fragment
import React from "react";
