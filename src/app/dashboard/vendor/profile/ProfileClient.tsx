"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../vendor.module.css";

interface ProfileData {
  businessName: string;
  description: string;
  city: string;
  state: string;
  experience: number | null;
  phone: string;
  address: string;
  isApproved: boolean;
  rating: number;
}

interface Props {
  profile: ProfileData;
}

export default function ProfileClient({ profile }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    businessName: profile.businessName || "",
    description: profile.description || "",
    city: profile.city || "",
    state: profile.state || "",
    experience: profile.experience?.toString() || "",
    phone: profile.phone || "",
    address: profile.address || "",
  });

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      const res = await fetch("/api/vendor/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          experience: form.experience ? parseInt(form.experience) : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to update");
      }

      setMessage("Profile updated successfully!");
      router.refresh();
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>My Profile</h1>
          <div style={{ marginTop: "0.5rem" }}>
            <span className={`${styles.badge} ${profile.isApproved ? styles.badgeApproved : styles.badgePending}`}>
              {profile.isApproved ? "✓ Approved" : "⏳ Pending Approval"}
            </span>
            <span style={{ marginLeft: "0.75rem", color: "var(--color-gray-500)", fontSize: "0.9rem" }}>
              ⭐ {profile.rating.toFixed(1)} rating
            </span>
          </div>
        </div>
      </div>

      {message && (
        <div className={`${styles.message} ${message.includes("success") ? styles.messageSuccess : styles.messageError}`}>
          {message}
        </div>
      )}

      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>Business Information</h3>
        <div className={styles.formGrid}>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Business Name</label>
            <input
              type="text"
              className={styles.formInput}
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>City</label>
            <input
              type="text"
              className={styles.formInput}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>State</label>
            <input
              type="text"
              className={styles.formInput}
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Phone</label>
            <input
              type="tel"
              className={styles.formInput}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Years of Experience</label>
            <input
              type="number"
              className={styles.formInput}
              min="0"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
            />
          </div>

          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Address</label>
            <input
              type="text"
              className={styles.formInput}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>About Your Business</label>
            <textarea
              className={styles.formTextarea}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </div>

        <div className={styles.formActions}>
          <button className={styles.btnPrimary} onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </>
  );
}
