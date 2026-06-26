"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../vendor.module.css";

interface VendorServiceData {
  id: string;
  serviceId: string;
  serviceName: string;
  categoryName: string;
  price: number;
}

interface AvailableService {
  id: string;
  name: string;
  categoryName: string;
}

interface Props {
  vendorServices: VendorServiceData[];
  availableServices: AvailableService[];
}

export default function ServicesClient({ vendorServices, availableServices }: Props) {
  const router = useRouter();
  const [services, setServices] = useState(vendorServices);
  const [showAdd, setShowAdd] = useState(false);
  const [newServiceId, setNewServiceId] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Filter out already-added services
  const remainingServices = availableServices.filter(
    (as) => !services.some((vs) => vs.serviceId === as.id)
  );

  const addService = async () => {
    if (!newServiceId || !newPrice) return;
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/vendor/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceId: newServiceId, price: parseFloat(newPrice) }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to add");
      }

      setMessage("Service added!");
      setShowAdd(false);
      setNewServiceId("");
      setNewPrice("");
      router.refresh();

      // Optimistic update
      const svc = availableServices.find((s) => s.id === newServiceId);
      const data = await res.json();
      setServices([...services, {
        id: data.vendorService.id,
        serviceId: newServiceId,
        serviceName: svc?.name || "",
        categoryName: svc?.categoryName || "",
        price: parseFloat(newPrice),
      }]);
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  };

  const updatePrice = async (vendorServiceId: string) => {
    if (!editPrice) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/vendor/services/${vendorServiceId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: parseFloat(editPrice) }),
      });

      if (!res.ok) throw new Error("Failed to update");

      setServices(services.map((s) =>
        s.id === vendorServiceId ? { ...s, price: parseFloat(editPrice) } : s
      ));
      setEditingId(null);
      setMessage("Price updated!");
    } catch {
      setMessage("Failed to update price");
    } finally {
      setLoading(false);
    }
  };

  const removeService = async (vendorServiceId: string) => {
    if (!confirm("Remove this service?")) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/vendor/services/${vendorServiceId}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to remove");

      setServices(services.filter((s) => s.id !== vendorServiceId));
      setMessage("Service removed.");
    } catch {
      setMessage("Failed to remove service");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>My Services</h1>
        {remainingServices.length > 0 && (
          <button className={styles.btnPrimary} onClick={() => setShowAdd(!showAdd)}>
            {showAdd ? "Cancel" : "+ Add Service"}
          </button>
        )}
      </div>

      {message && (
        <div className={`${styles.message} ${message.includes("Failed") || message.includes("Error") ? styles.messageError : styles.messageSuccess}`}>
          {message}
        </div>
      )}

      {/* Add Service Form */}
      {showAdd && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Add a Service</h3>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Service</label>
              <select
                className={styles.formInput}
                value={newServiceId}
                onChange={(e) => setNewServiceId(e.target.value)}
                style={{ background: "white" }}
              >
                <option value="">Select a service...</option>
                {remainingServices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.categoryName})
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Your Price (₹)</label>
              <input
                type="number"
                className={styles.formInput}
                placeholder="e.g. 500"
                min="1"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
              />
            </div>
          </div>
          <div className={styles.formActions}>
            <button
              className={styles.btnPrimary}
              onClick={addService}
              disabled={loading || !newServiceId || !newPrice}
            >
              {loading ? "Adding..." : "Add Service"}
            </button>
          </div>
        </div>
      )}

      {/* Service Cards */}
      {services.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🛠️</div>
          <p className={styles.emptyText}>You haven&apos;t added any services yet.</p>
          <button className={styles.btnPrimary} onClick={() => setShowAdd(true)}>
            + Add Your First Service
          </button>
        </div>
      ) : (
        <div className={styles.serviceGrid}>
          {services.map((svc) => (
            <div key={svc.id} className={styles.serviceCard}>
              <div className={styles.serviceName}>{svc.serviceName}</div>
              <div style={{ fontSize: "0.8rem", color: "var(--color-gray-500)" }}>
                {svc.categoryName}
              </div>

              {editingId === svc.id ? (
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <span style={{ fontSize: "0.85rem", color: "var(--color-gray-500)" }}>₹</span>
                  <input
                    type="number"
                    className={styles.formInput}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    style={{ flex: 1 }}
                    min="1"
                    autoFocus
                  />
                  <button className={styles.btnPrimary} onClick={() => updatePrice(svc.id)} disabled={loading}>
                    Save
                  </button>
                  <button className={styles.btnSecondary} onClick={() => setEditingId(null)}>
                    ✕
                  </button>
                </div>
              ) : (
                <div className={styles.servicePrice}>₹{svc.price}</div>
              )}

              <div className={styles.serviceActions}>
                {editingId !== svc.id && (
                  <>
                    <button
                      className={styles.btnSecondary}
                      onClick={() => {
                        setEditingId(svc.id);
                        setEditPrice(svc.price.toString());
                      }}
                    >
                      ✏️ Edit Price
                    </button>
                    <button className={styles.btnDanger} onClick={() => removeService(svc.id)}>
                      🗑️ Remove
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
