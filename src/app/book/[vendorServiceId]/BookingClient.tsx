"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./book.module.css";

interface Props {
  vendorServiceId: string;
  serviceName: string;
  vendorName: string;
  price: number;
}

export default function BookingClient({ vendorServiceId, serviceName, vendorName, price }: Props) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    date: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorServiceId,
          scheduledDate: new Date(formData.date).toISOString(),
          address: formData.address,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create booking");
      }

      // Redirect to payment page
      router.push(`/pay/${data.booking.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Book {serviceName}</h1>
      <p className={styles.subtitle}>with {vendorName}</p>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.summary}>
        <div className={styles.summaryRow}>
          <span>Service</span>
          <span>{serviceName}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>Professional</span>
          <span>{vendorName}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>Base Price</span>
          <span>₹{price}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>Total Estimated</span>
          <span>₹{price}</span>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>Scheduled Date & Time</label>
          <input
            type="datetime-local"
            required
            className={styles.input}
            value={formData.date}
            onChange={e => setFormData({ ...formData, date: e.target.value })}
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Service Address</label>
          <textarea
            required
            className={styles.input}
            rows={3}
            placeholder="Enter complete address..."
            value={formData.address}
            onChange={e => setFormData({ ...formData, address: e.target.value })}
          />
        </div>

        <button type="submit" className={styles.button} disabled={loading}>
          {loading ? "Processing..." : "Confirm Booking"}
        </button>
      </form>
    </div>
  );
}
