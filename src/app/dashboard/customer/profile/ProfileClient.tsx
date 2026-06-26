"use client";

import { useState } from "react";

interface UserData {
  name: string; email: string; phone: string; address: string; memberSince: string;
}

export default function ProfileClient({ user }: { user: UserData }) {
  const [form, setForm] = useState({ name: user.name, phone: user.phone, address: user.address });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSave = async () => {
    setSaving(true); setMessage(null);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to save" });
    } finally { setSaving(false); }
  };

  const memberDate = new Date(user.memberSince).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#111827", marginBottom: "0.25rem" }}>👤 My Profile</h1>
        <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>Manage your personal information.</p>
      </div>

      {message && (
        <div style={{
          padding: "0.75rem 1rem", borderRadius: "0.5rem", marginBottom: "1rem",
          background: message.type === "success" ? "#dcfce7" : "#fee2e2",
          color: message.type === "success" ? "#166534" : "#991b1b",
          fontWeight: 500, fontSize: "0.9rem",
        }}>
          {message.text}
        </div>
      )}

      {/* Profile Card */}
      <div style={{ background: "white", borderRadius: "1rem", border: "1px solid #f3f4f6", overflow: "hidden" }}>
        {/* Header */}
        <div style={{
          padding: "2rem", background: "linear-gradient(135deg, #f0fdf4, #dcfce7)",
          display: "flex", alignItems: "center", gap: "1.25rem",
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%",
            background: "linear-gradient(135deg, #16a34a, #15803d)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.75rem", color: "white", fontWeight: 700,
            boxShadow: "0 4px 12px rgba(22,163,74,0.3)",
          }}>
            {(user.name || user.email)[0]?.toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "#111827" }}>{user.name || "User"}</h2>
            <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>{user.email}</p>
            <p style={{ color: "#9ca3af", fontSize: "0.8rem", marginTop: "0.25rem" }}>Member since {memberDate}</p>
          </div>
        </div>

        {/* Form */}
        <div style={{ padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#374151", marginBottom: "0.375rem" }}>Full Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                style={{
                  width: "100%", padding: "0.625rem 0.875rem", border: "1px solid #d1d5db",
                  borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit", outline: "none",
                  transition: "border-color 0.15s",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#374151", marginBottom: "0.375rem" }}>Email Address</label>
              <input
                value={user.email}
                disabled
                style={{
                  width: "100%", padding: "0.625rem 0.875rem", border: "1px solid #e5e7eb",
                  borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit",
                  background: "#f9fafb", color: "#9ca3af", cursor: "not-allowed",
                }}
              />
              <p style={{ fontSize: "0.75rem", color: "#9ca3af", marginTop: "0.25rem" }}>Email cannot be changed.</p>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#374151", marginBottom: "0.375rem" }}>📱 Phone Number</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 9876543210"
                style={{
                  width: "100%", padding: "0.625rem 0.875rem", border: "1px solid #d1d5db",
                  borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit", outline: "none",
                }}
              />
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#374151", marginBottom: "0.375rem" }}>📍 Address</label>
              <textarea
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Your full address (house no., street, city, pincode)"
                rows={3}
                style={{
                  width: "100%", padding: "0.625rem 0.875rem", border: "1px solid #d1d5db",
                  borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit",
                  resize: "vertical", outline: "none",
                }}
              />
            </div>
          </div>

          <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem" }}>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: "0.625rem 1.75rem", borderRadius: "0.5rem", fontSize: "0.9rem",
                fontWeight: 700, border: "none", background: "#16a34a",
                color: "white", cursor: "pointer", boxShadow: "0 2px 8px rgba(22,163,74,0.25)",
              }}
            >
              {saving ? "Saving..." : "💾 Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
