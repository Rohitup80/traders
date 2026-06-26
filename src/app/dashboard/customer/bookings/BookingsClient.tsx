"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Booking {
  id: string; serviceName: string; vendorName: string;
  status: string; scheduledDate: string; address: string;
  totalAmount: number; paymentStatus: string | null; createdAt: string;
}

const statusColor: Record<string, string> = {
  PENDING: "#f59e0b", ASSIGNED: "#2563eb", IN_PROGRESS: "#7c3aed",
  COMPLETED: "#16a34a", CANCELLED: "#dc2626",
};
const statusBg: Record<string, string> = {
  PENDING: "#fef3c7", ASSIGNED: "#dbeafe", IN_PROGRESS: "#ede9fe",
  COMPLETED: "#dcfce7", CANCELLED: "#fee2e2",
};

export default function BookingsClient({ bookings }: { bookings: Booking[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const filtered = filter === "ALL" ? bookings : bookings.filter((b) => b.status === filter);

  const handleCancel = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    setLoading(true); setMessage(null);
    try {
      const res = await fetch(`/api/user/bookings/${id}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Booking cancelled successfully." });
      router.refresh();
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to cancel" });
    } finally { setLoading(false); }
  };

  const handleReschedule = async (id: string) => {
    if (!rescheduleDate) { setMessage({ type: "error", text: "Please select a new date." }); return; }
    setLoading(true); setMessage(null);
    try {
      const res = await fetch(`/api/user/bookings/${id}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reschedule", scheduledDate: rescheduleDate }),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Booking rescheduled!" });
      setExpandedId(null); setRescheduleDate("");
      router.refresh();
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed" });
    } finally { setLoading(false); }
  };

  const canModify = (status: string) => !["COMPLETED", "CANCELLED"].includes(status);

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#111827" }}>📅 My Bookings</h1>
          <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>{bookings.length} total booking{bookings.length !== 1 ? "s" : ""}</p>
        </div>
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

      {/* Filters */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {["ALL", "PENDING", "ASSIGNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            style={{
              padding: "0.4rem 1rem", borderRadius: "9999px", fontSize: "0.8rem",
              fontWeight: 600, border: "1px solid", cursor: "pointer",
              background: filter === s ? "#111827" : "white",
              color: filter === s ? "white" : "#6b7280",
              borderColor: filter === s ? "#111827" : "#e5e7eb",
            }}
          >
            {s === "ALL" ? "All" : s.replace("_", " ")}
            {s === "ALL" && ` (${bookings.length})`}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <div style={{ background: "white", padding: "3rem", borderRadius: "1rem", textAlign: "center", color: "#9ca3af" }}>
          No bookings found.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {filtered.map((b) => (
            <div key={b.id} style={{
              background: "white", borderRadius: "1rem", border: "1px solid #f3f4f6",
              overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}>
              {/* Booking Row */}
              <div style={{ padding: "1.25rem 1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.4rem" }}>
                    <span style={{ fontWeight: 700, fontSize: "1.05rem", color: "#111827" }}>{b.serviceName}</span>
                    <span style={{
                      padding: "0.15rem 0.5rem", borderRadius: "9999px", fontSize: "0.7rem",
                      fontWeight: 700, letterSpacing: "0.04em",
                      color: statusColor[b.status], background: statusBg[b.status],
                    }}>
                      {b.status.replace("_", " ")}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#6b7280", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                    <span>👤 {b.vendorName}</span>
                    <span>📍 {b.address}</span>
                    <span>📅 {new Date(b.scheduledDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                </div>
                <div style={{ textAlign: "right", minWidth: 100 }}>
                  <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#111827" }}>₹{b.totalAmount}</div>
                  {b.paymentStatus && (
                    <div style={{
                      fontSize: "0.75rem", fontWeight: 600, marginTop: "0.2rem",
                      color: b.paymentStatus === "COMPLETED" ? "#16a34a" : "#f59e0b",
                    }}>
                      Payment: {b.paymentStatus}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              {canModify(b.status) && (
                <div style={{
                  padding: "0.75rem 1.5rem", borderTop: "1px solid #f3f4f6",
                  display: "flex", gap: "0.5rem", background: "#fafbfc",
                }}>
                  <button
                    onClick={() => { setExpandedId(expandedId === b.id ? null : b.id); setRescheduleDate(""); }}
                    disabled={loading}
                    style={{
                      padding: "0.4rem 1rem", borderRadius: "0.5rem", fontSize: "0.85rem",
                      fontWeight: 600, border: "1px solid #e5e7eb", background: "white",
                      color: "#374151", cursor: "pointer",
                    }}
                  >
                    📅 Reschedule
                  </button>
                  <button
                    onClick={() => handleCancel(b.id)}
                    disabled={loading}
                    style={{
                      padding: "0.4rem 1rem", borderRadius: "0.5rem", fontSize: "0.85rem",
                      fontWeight: 600, border: "1px solid #fecaca", background: "#fef2f2",
                      color: "#dc2626", cursor: "pointer",
                    }}
                  >
                    ✕ Cancel Booking
                  </button>
                </div>
              )}

              {/* Reschedule Panel */}
              {expandedId === b.id && (
                <div style={{
                  padding: "1rem 1.5rem", borderTop: "2px solid #16a34a", background: "#f0fdf4",
                  display: "flex", alignItems: "center", gap: "0.75rem",
                }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "#374151" }}>New Date:</label>
                  <input
                    type="datetime-local"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    min={new Date().toISOString().slice(0, 16)}
                    style={{
                      padding: "0.4rem 0.75rem", borderRadius: "0.5rem", border: "1px solid #d1d5db",
                      fontSize: "0.85rem", fontFamily: "inherit",
                    }}
                  />
                  <button
                    onClick={() => handleReschedule(b.id)}
                    disabled={loading}
                    style={{
                      padding: "0.4rem 1rem", borderRadius: "0.5rem", fontSize: "0.85rem",
                      fontWeight: 700, border: "none", background: "#16a34a",
                      color: "white", cursor: "pointer",
                    }}
                  >
                    {loading ? "..." : "Confirm Reschedule"}
                  </button>
                  <button
                    onClick={() => setExpandedId(null)}
                    style={{
                      padding: "0.4rem 0.75rem", borderRadius: "0.5rem", fontSize: "0.85rem",
                      border: "1px solid #d1d5db", background: "white", color: "#6b7280", cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
