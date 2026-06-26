"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Ticket {
  id: string; subject: string; description: string;
  status: string; priority: string;
  bookingId: string | null; adminReply: string | null;
  createdAt: string; updatedAt: string;
}

interface BookingOption { id: string; label: string }

const statusColor: Record<string, string> = {
  OPEN: "#f59e0b", IN_PROGRESS: "#2563eb", RESOLVED: "#16a34a", CLOSED: "#6b7280",
};
const statusBg: Record<string, string> = {
  OPEN: "#fef3c7", IN_PROGRESS: "#dbeafe", RESOLVED: "#dcfce7", CLOSED: "#f3f4f6",
};
const priorityColor: Record<string, string> = {
  low: "#6b7280", medium: "#f59e0b", high: "#dc2626",
};

export default function SupportClient({ tickets, bookings }: { tickets: Ticket[]; bookings: BookingOption[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [form, setForm] = useState({ subject: "", description: "", bookingId: "", priority: "medium" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async () => {
    if (!form.subject || !form.description) {
      setMessage({ type: "error", text: "Please fill in subject and description." }); return;
    }
    setSaving(true); setMessage(null);
    try {
      const res = await fetch("/api/user/tickets", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Ticket created! We'll get back to you soon." });
      setForm({ subject: "", description: "", bookingId: "", priority: "medium" });
      setShowForm(false);
      router.refresh();
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed" });
    } finally { setSaving(false); }
  };

  const openCount = tickets.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length;

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#111827" }}>🎫 Help & Support</h1>
          <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>
            {openCount > 0 ? `${openCount} open ticket${openCount !== 1 ? "s" : ""}` : "No open tickets"}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: "0.625rem 1.25rem", borderRadius: "0.5rem", fontSize: "0.9rem",
            fontWeight: 700, border: "none", cursor: "pointer",
            background: showForm ? "#f3f4f6" : "#16a34a", color: showForm ? "#374151" : "white",
          }}
        >
          {showForm ? "✕ Cancel" : "+ New Ticket"}
        </button>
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

      {/* New Ticket Form */}
      {showForm && (
        <div style={{
          background: "white", borderRadius: "1rem", border: "2px solid #16a34a",
          padding: "1.5rem", marginBottom: "1.5rem",
        }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#111827", marginBottom: "1rem" }}>
            📝 Create Help Ticket
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#374151", marginBottom: "0.375rem" }}>Subject *</label>
              <input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Brief description of your issue"
                style={{
                  width: "100%", padding: "0.5rem 0.75rem", border: "1px solid #d1d5db",
                  borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit", outline: "none",
                }}
              />
            </div>
            <div style={{ display: "flex", gap: "1rem" }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#374151", marginBottom: "0.375rem" }}>Related Booking</label>
                <select
                  value={form.bookingId}
                  onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
                  style={{
                    width: "100%", padding: "0.5rem 0.75rem", border: "1px solid #d1d5db",
                    borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit", outline: "none",
                  }}
                >
                  <option value="">None (General)</option>
                  {bookings.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
                </select>
              </div>
              <div style={{ width: 140 }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#374151", marginBottom: "0.375rem" }}>Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  style={{
                    width: "100%", padding: "0.5rem 0.75rem", border: "1px solid #d1d5db",
                    borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit", outline: "none",
                  }}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#374151", marginBottom: "0.375rem" }}>Description *</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your issue in detail..."
                rows={4}
                style={{
                  width: "100%", padding: "0.625rem 0.875rem", border: "1px solid #d1d5db",
                  borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit",
                  resize: "vertical", outline: "none",
                }}
              />
            </div>
          </div>
          <div style={{ marginTop: "1rem" }}>
            <button
              onClick={handleSubmit}
              disabled={saving}
              style={{
                padding: "0.625rem 1.5rem", borderRadius: "0.5rem", fontSize: "0.9rem",
                fontWeight: 700, border: "none", background: "#16a34a",
                color: "white", cursor: "pointer",
              }}
            >
              {saving ? "Submitting..." : "🎫 Submit Ticket"}
            </button>
          </div>
        </div>
      )}

      {/* Tickets List */}
      {tickets.length === 0 ? (
        <div style={{ background: "white", padding: "3rem", borderRadius: "1rem", textAlign: "center", border: "1px solid #f3f4f6" }}>
          <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>🎉</div>
          <p style={{ color: "#6b7280", fontSize: "1rem" }}>No support tickets yet. Everything looks great!</p>
          <p style={{ color: "#9ca3af", fontSize: "0.85rem", marginTop: "0.5rem" }}>
            If you need help, click "New Ticket" above.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {tickets.map((t) => (
            <div key={t.id} style={{
              background: "white", borderRadius: "0.75rem", border: "1px solid #f3f4f6",
              overflow: "hidden",
            }}>
              <div
                onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
                style={{
                  padding: "1rem 1.25rem", cursor: "pointer",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "0.3rem" }}>
                    <span style={{ fontWeight: 700, color: "#111827" }}>{t.subject}</span>
                    <span style={{
                      padding: "0.15rem 0.5rem", borderRadius: "9999px", fontSize: "0.7rem",
                      fontWeight: 700, color: statusColor[t.status], background: statusBg[t.status],
                    }}>
                      {t.status.replace("_", " ")}
                    </span>
                    <span style={{
                      padding: "0.1rem 0.4rem", borderRadius: "9999px", fontSize: "0.65rem",
                      fontWeight: 600, border: `1px solid ${priorityColor[t.priority]}`,
                      color: priorityColor[t.priority],
                    }}>
                      {t.priority}
                    </span>
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
                    Created {new Date(t.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <span style={{ color: "#9ca3af", fontSize: "1.2rem" }}>{expandedId === t.id ? "▲" : "▼"}</span>
              </div>

              {expandedId === t.id && (
                <div style={{ padding: "0 1.25rem 1.25rem", borderTop: "1px solid #f3f4f6" }}>
                  <div style={{ marginTop: "1rem" }}>
                    <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "#6b7280", marginBottom: "0.375rem" }}>Your Message:</p>
                    <div style={{ background: "#f9fafb", padding: "0.875rem", borderRadius: "0.5rem", fontSize: "0.9rem", color: "#374151", lineHeight: 1.6 }}>
                      {t.description}
                    </div>
                  </div>

                  {t.adminReply && (
                    <div style={{ marginTop: "1rem" }}>
                      <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "#16a34a", marginBottom: "0.375rem" }}>Admin Response:</p>
                      <div style={{
                        background: "#f0fdf4", padding: "0.875rem", borderRadius: "0.5rem",
                        fontSize: "0.9rem", color: "#166534", lineHeight: 1.6,
                        border: "1px solid #bbf7d0",
                      }}>
                        {t.adminReply}
                      </div>
                    </div>
                  )}

                  {!t.adminReply && t.status === "OPEN" && (
                    <div style={{ marginTop: "1rem", padding: "0.75rem", background: "#fffbeb", borderRadius: "0.5rem", border: "1px solid #fde68a" }}>
                      <p style={{ color: "#92400e", fontSize: "0.85rem" }}>
                        ⏳ Waiting for admin response. We usually reply within 24 hours.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
