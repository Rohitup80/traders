"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./onboarding.module.css";

interface ServiceOption {
  id: string;
  name: string;
  categoryName: string;
}

interface SelectedService {
  serviceId: string;
  price: number;
}

interface Props {
  services: ServiceOption[];
  userName: string;
  userPhone: string;
}

export default function OnboardingClient({ services, userName, userPhone }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1: Business info
  const [profile, setProfile] = useState({
    businessName: "",
    description: "",
    city: "",
    state: "",
    experience: "",
    phone: userPhone || "",
    address: "",
  });

  // Step 2: Selected services
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([]);

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) => {
      const exists = prev.find((s) => s.serviceId === serviceId);
      if (exists) return prev.filter((s) => s.serviceId !== serviceId);
      return [...prev, { serviceId, price: 500 }];
    });
  };

  const updatePrice = (serviceId: string, price: number) => {
    setSelectedServices((prev) =>
      prev.map((s) => (s.serviceId === serviceId ? { ...s, price } : s))
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/vendor/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profile,
          experience: profile.experience ? parseInt(profile.experience) : null,
          services: selectedServices,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to save");
      }

      router.push("/dashboard/vendor");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const canGoStep2 = profile.businessName && profile.city;
  const canGoStep3 = selectedServices.length > 0 && selectedServices.every((s) => s.price > 0);

  return (
    <div className={styles.container}>
      {/* Progress Bar */}
      <div className={styles.progress}>
        {[
          { num: 1, label: "Business Info" },
          { num: 2, label: "Services" },
          { num: 3, label: "Review" },
        ].map((s, i) => (
          <div key={s.num} style={{ display: "flex", alignItems: "center" }}>
            <div className={styles.stepIndicator}>
              <div
                className={`${styles.stepCircle} ${
                  step === s.num
                    ? styles.stepCircleActive
                    : step > s.num
                    ? styles.stepCircleDone
                    : styles.stepCirclePending
                }`}
              >
                {step > s.num ? "✓" : s.num}
              </div>
              <span
                className={`${styles.stepName} ${step >= s.num ? styles.stepNameActive : ""}`}
              >
                {s.label}
              </span>
            </div>
            {i < 2 && (
              <div
                className={`${styles.stepLine} ${step > s.num ? styles.stepLineDone : ""}`}
              />
            )}
          </div>
        ))}
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {/* Step 1: Business Info */}
      {step === 1 && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Tell us about your business</h2>
          <p className={styles.cardSubtitle}>
            This information helps customers find and trust you.
          </p>

          <div className={styles.formGrid}>
            <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
              <label className={styles.formLabel}>Business Name *</label>
              <input
                type="text"
                className={styles.formInput}
                placeholder="e.g. Amit's Plumbing Services"
                value={profile.businessName}
                onChange={(e) => setProfile({ ...profile, businessName: e.target.value })}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>City *</label>
              <input
                type="text"
                className={styles.formInput}
                placeholder="e.g. Gurgaon"
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>State</label>
              <input
                type="text"
                className={styles.formInput}
                placeholder="e.g. Haryana"
                value={profile.state}
                onChange={(e) => setProfile({ ...profile, state: e.target.value })}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Phone Number</label>
              <input
                type="tel"
                className={styles.formInput}
                placeholder="+91 9876543210"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Years of Experience</label>
              <input
                type="number"
                className={styles.formInput}
                placeholder="e.g. 5"
                min="0"
                value={profile.experience}
                onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
              />
            </div>

            <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
              <label className={styles.formLabel}>Full Address</label>
              <input
                type="text"
                className={styles.formInput}
                placeholder="Your business or home address"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              />
            </div>

            <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
              <label className={styles.formLabel}>About Your Business</label>
              <textarea
                className={styles.formTextarea}
                placeholder="Tell customers what makes your service special..."
                value={profile.description}
                onChange={(e) => setProfile({ ...profile, description: e.target.value })}
              />
            </div>
          </div>

          <div className={styles.actions}>
            <div />
            <button
              className={styles.btnPrimary}
              disabled={!canGoStep2}
              onClick={() => setStep(2)}
            >
              Next → Select Services
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Select Services */}
      {step === 2 && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Select your services</h2>
          <p className={styles.cardSubtitle}>
            Choose the services you offer and set your starting price for each.
          </p>

          <div className={styles.serviceList}>
            {services.map((svc) => {
              const selected = selectedServices.find((s) => s.serviceId === svc.id);
              return (
                <div
                  key={svc.id}
                  className={`${styles.serviceItem} ${selected ? styles.serviceItemSelected : ""}`}
                  onClick={() => toggleService(svc.id)}
                >
                  <input
                    type="checkbox"
                    className={styles.serviceCheckbox}
                    checked={!!selected}
                    onChange={() => toggleService(svc.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className={styles.serviceInfo}>
                    <div className={styles.serviceName}>{svc.name}</div>
                    <div className={styles.serviceCategory}>{svc.categoryName}</div>
                  </div>
                  {selected && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <div className={styles.priceLabel}>Price (₹)</div>
                      <input
                        type="number"
                        className={styles.priceInput}
                        value={selected.price}
                        min={1}
                        onChange={(e) => updatePrice(svc.id, parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className={styles.actions}>
            <button className={styles.btnBack} onClick={() => setStep(1)}>
              ← Back
            </button>
            <button
              className={styles.btnPrimary}
              disabled={!canGoStep3}
              onClick={() => setStep(3)}
            >
              Next → Review
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Review your profile</h2>
          <p className={styles.cardSubtitle}>
            Make sure everything looks good before submitting for approval.
          </p>

          <div className={styles.reviewSection}>
            <div className={styles.reviewLabel}>Business Name</div>
            <div className={styles.reviewValue}>{profile.businessName}</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className={styles.reviewSection}>
              <div className={styles.reviewLabel}>City</div>
              <div className={styles.reviewValue}>{profile.city}{profile.state ? `, ${profile.state}` : ""}</div>
            </div>
            <div className={styles.reviewSection}>
              <div className={styles.reviewLabel}>Experience</div>
              <div className={styles.reviewValue}>{profile.experience ? `${profile.experience} years` : "Not specified"}</div>
            </div>
            <div className={styles.reviewSection}>
              <div className={styles.reviewLabel}>Phone</div>
              <div className={styles.reviewValue}>{profile.phone || "Not specified"}</div>
            </div>
            <div className={styles.reviewSection}>
              <div className={styles.reviewLabel}>Address</div>
              <div className={styles.reviewValue}>{profile.address || "Not specified"}</div>
            </div>
          </div>

          {profile.description && (
            <div className={styles.reviewSection}>
              <div className={styles.reviewLabel}>About</div>
              <div className={styles.reviewValue}>{profile.description}</div>
            </div>
          )}

          <div className={styles.reviewSection}>
            <div className={styles.reviewLabel}>Services ({selectedServices.length})</div>
            <div className={styles.reviewServiceGrid}>
              {selectedServices.map((ss) => {
                const svc = services.find((s) => s.id === ss.serviceId);
                return (
                  <div key={ss.serviceId} className={styles.reviewServiceCard}>
                    <div className={styles.reviewServiceName}>{svc?.name}</div>
                    <div className={styles.reviewServicePrice}>₹{ss.price}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={styles.actions}>
            <button className={styles.btnBack} onClick={() => setStep(2)}>
              ← Back
            </button>
            <button
              className={styles.btnPrimary}
              disabled={loading}
              onClick={handleSubmit}
            >
              {loading ? "Submitting..." : "Submit for Approval ✓"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
