"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  bookingId: string;
  currentStatus: string;
}

export default function VendorBookingActions({ bookingId, currentStatus }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const updateStatus = async (status: string) => {
    setLoading(true);
    try {
      await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } catch {
      alert("Failed to update");
    } finally {
      setLoading(false);
    }
  };

  const btnStyle = (bg: string, color: string) => ({
    padding: "0.4rem 1rem",
    fontSize: "0.85rem",
    fontWeight: 600,
    border: "none",
    borderRadius: "0.375rem",
    cursor: loading ? "not-allowed" : "pointer",
    opacity: loading ? 0.6 : 1,
    background: bg,
    color,
    transition: "all 0.15s",
  });

  return (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      {currentStatus === "PENDING" && (
        <>
          <button style={btnStyle("#dcfce7", "#166534")} onClick={() => updateStatus("ASSIGNED")} disabled={loading}>Accept</button>
          <button style={btnStyle("#fee2e2", "#991b1b")} onClick={() => updateStatus("CANCELLED")} disabled={loading}>Reject</button>
        </>
      )}
      {currentStatus === "ASSIGNED" && (
        <button style={btnStyle("#dbeafe", "#1e40af")} onClick={() => updateStatus("IN_PROGRESS")} disabled={loading}>Start Job</button>
      )}
      {currentStatus === "IN_PROGRESS" && (
        <button style={btnStyle("#dcfce7", "#166534")} onClick={() => updateStatus("COMPLETED")} disabled={loading}>Mark Complete</button>
      )}
      {(currentStatus === "COMPLETED" || currentStatus === "CANCELLED") && (
        <span style={{ fontSize: "0.85rem", color: "var(--color-gray-400)" }}>No actions available</span>
      )}
    </div>
  );
}
