"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  bookingId: string;
  serviceName: string;
  vendorName: string;
  amount: number;
  scheduledDate: string;
  address: string;
  razorpayKeyId: string;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentClient({ bookingId, serviceName, vendorName, amount, scheduledDate, address, razorpayKeyId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePayment = async () => {
    setLoading(true);
    setError("");

    try {
      // 1. Create Razorpay order
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.message);

      // 2. Open Razorpay checkout
      const options = {
        key: razorpayKeyId,
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: "Traders",
        description: `${serviceName} by ${vendorName}`,
        order_id: orderData.order.id,
        handler: async function (response: any) {
          // 3. Verify payment
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId,
            }),
          });
          if (verifyRes.ok) {
            router.push(`/booking-confirmation/${bookingId}`);
          } else {
            setError("Payment verification failed. Contact support.");
          }
        },
        theme: { color: "#16a34a" },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function () {
        setError("Payment failed. Please try again.");
        setLoading(false);
      });
      rzp.open();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", background: "white", padding: "2.5rem", borderRadius: "1rem", boxShadow: "0 10px 25px rgba(0,0,0,0.08)" }}>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.5rem", textAlign: "center" }}>Complete Payment</h1>
      <p style={{ textAlign: "center", color: "var(--color-gray-500)", marginBottom: "2rem" }}>Secure checkout powered by Razorpay</p>

      {error && <div style={{ background: "#fee2e2", color: "#991b1b", padding: "0.75rem 1rem", borderRadius: "0.5rem", marginBottom: "1.5rem", textAlign: "center" }}>{error}</div>}

      <div style={{ background: "var(--color-gray-50)", padding: "1.5rem", borderRadius: "0.75rem", marginBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
          <span style={{ color: "var(--color-gray-500)" }}>Service</span>
          <span style={{ fontWeight: 600 }}>{serviceName}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
          <span style={{ color: "var(--color-gray-500)" }}>Professional</span>
          <span style={{ fontWeight: 600 }}>{vendorName}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
          <span style={{ color: "var(--color-gray-500)" }}>Date</span>
          <span style={{ fontWeight: 600 }}>{new Date(scheduledDate).toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
          <span style={{ color: "var(--color-gray-500)" }}>Address</span>
          <span style={{ fontWeight: 600, maxWidth: 200, textAlign: "right" }}>{address}</span>
        </div>
        <div style={{ borderTop: "1px solid var(--color-gray-200)", paddingTop: "0.75rem", display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontWeight: 700, color: "var(--color-gray-900)" }}>Total</span>
          <span style={{ fontWeight: 800, fontSize: "1.25rem", color: "var(--color-primary)" }}>₹{amount}</span>
        </div>
      </div>

      <button
        onClick={handlePayment}
        disabled={loading}
        style={{
          width: "100%", padding: "1rem", fontSize: "1.1rem", fontWeight: 700, color: "white",
          background: "var(--color-primary)", border: "none", borderRadius: "0.5rem", cursor: "pointer",
          boxShadow: "0 4px 14px rgba(22,163,74,0.35)", transition: "all 0.15s",
        }}
      >
        {loading ? "Processing..." : `Pay ₹${amount}`}
      </button>
    </div>
  );
}
