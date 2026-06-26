"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Ticket {
  id: string; subject: string; description: string;
  status: string; priority: string; bookingId: string | null;
  adminReply: string | null; userName: string;
  createdAt: string; updatedAt: string;
}

const statusColor: Record<string, string> = { OPEN: "#f59e0b", IN_PROGRESS: "#2563eb", RESOLVED: "#16a34a", CLOSED: "#6b7280" };
const statusBg: Record<string, string> = { OPEN: "#fef3c7", IN_PROGRESS: "#dbeafe", RESOLVED: "#dcfce7", CLOSED: "#f3f4f6" };
const priorityColor: Record<string, string> = { low: "#6b7280", medium: "#f59e0b", high: "#dc2626" };

export default function TicketsClient({ tickets }: { tickets: Ticket[] }) {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("ALL");

  const filtered = filter === "ALL" ? tickets : tickets.filter((t) => t.status === filter);

  const handleUpdate = async (id: string) => {
    setSaving(true);
    try {
      const body: Record<string, string> = {};
      if (reply) body.adminReply = reply;
      if (newStatus) body.status = newStatus;
      const res = await fetch(`/api/admin/tickets/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setExpandedId(null); setReply(""); setNewStatus("");
      router.refresh();
    } catch { alert("Failed to update"); }
    finally { setSaving(false); }
  };

  const openCount = tickets.filter((t) => t.status === "OPEN").length;

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#111827" }}>🎫 Support Tickets</h1>
          <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>{openCount} open, {tickets.length} total</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((s) => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: "0.35rem 0.875rem", borderRadius: "9999px", fontSize: "0.8rem",
            fontWeight: 600, border: "1px solid", cursor: "pointer",
            background: filter === s ? "#111827" : "white",
            color: filter === s ? "white" : "#6b7280",
            borderColor: filter === s ? "#111827" : "#e5e7eb",
          }}>
            {s === "ALL" ? `All (${tickets.length})` : s.replace("_", " ")}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ background: "white", padding: "3rem", borderRadius: "1rem", textAlign: "center", color: "#9ca3af" }}>
          No tickets found.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {filtered.map((t) => (
            <div key={t.id} style={{ background: "white", borderRadius: "0.75rem", border: "1px solid #f3f4f6", overflow: "hidden" }}>
              <div
                onClick={() => { setExpandedId(expandedId === t.id ? null : t.id); setReply(t.adminReply || ""); setNewStatus(t.status); }}
                style={{ padding: "1rem 1.25rem", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                    <span style={{ fontWeight: 700, color: "#111827" }}>{t.subject}</span>
                    <span style={{ padding: "0.1rem 0.4rem", borderRadius: "9999px", fontSize: "0.7rem", fontWeight: 700, color: statusColor[t.status], background: statusBg[t.status] }}>
                      {t.status.replace("_", " ")}
                    </span>
                    <span style={{ padding: "0.1rem 0.4rem", borderRadius: "9999px", fontSize: "0.65rem", fontWeight: 600, border: `1px solid ${priorityColor[t.priority]}`, color: priorityColor[t.priority] }}>
                      {t.priority}
                    </span>
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
                    by {t.userName} • {new Date(t.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </p>
                </div>
                <span style={{ color: "#9ca3af" }}>{expandedId === t.id ? "▲" : "▼"}</span>
              </div>

              {expandedId === t.id && (
                <div style={{ padding: "0 1.25rem 1.25rem", borderTop: "1px solid #f3f4f6" }}>
                  <div style={{ marginTop: "1rem", background: "#f9fafb", padding: "0.875rem", borderRadius: "0.5rem", fontSize: "0.9rem", color: "#374151", lineHeight: 1.6 }}>
                    {t.description}
                  </div>

                  <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", alignItems: "start" }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#374151", display: "block", marginBottom: "0.375rem" }}>Admin Reply</label>
                      <textarea
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        rows={3}
                        placeholder="Type your reply..."
                        style={{ width: "100%", padding: "0.5rem", border: "1px solid #d1d5db", borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit", resize: "vertical" }}
                      />
                    </div>
                    <div style={{ width: 160 }}>
                      <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#374151", display: "block", marginBottom: "0.375rem" }}>Status</label>
                      <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} style={{ width: "100%", padding: "0.5rem", border: "1px solid #d1d5db", borderRadius: "0.5rem", fontSize: "0.9rem", fontFamily: "inherit" }}>
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                        <option value="CLOSED">Closed</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ marginTop: "0.75rem" }}>
                    <button onClick={() => handleUpdate(t.id)} disabled={saving} style={{
                      padding: "0.5rem 1.25rem", borderRadius: "0.5rem", fontSize: "0.85rem",
                      fontWeight: 700, border: "none", background: "#16a34a", color: "white", cursor: "pointer",
                    }}>
                      {saving ? "..." : "💾 Save Reply"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
