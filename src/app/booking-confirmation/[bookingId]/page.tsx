import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function BookingConfirmation({ params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      service: true,
      vendor: { include: { user: true } },
      payment: true,
    },
  });

  if (!booking) notFound();

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", background: "var(--color-gray-50)" }}>
      <div style={{ maxWidth: 520, width: "100%", background: "white", padding: "3rem", borderRadius: "1rem", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", textAlign: "center" }}>
        <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>✅</div>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "0.5rem" }}>Booking Confirmed!</h1>
        <p style={{ color: "var(--color-gray-500)", marginBottom: "2rem" }}>Your service has been booked successfully.</p>

        <div style={{ background: "var(--color-gray-50)", padding: "1.5rem", borderRadius: "0.75rem", textAlign: "left", marginBottom: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span style={{ color: "var(--color-gray-500)" }}>Booking ID</span>
            <span style={{ fontFamily: "monospace", fontSize: "0.85rem" }}>{booking.id.slice(0, 12)}...</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span style={{ color: "var(--color-gray-500)" }}>Service</span>
            <span style={{ fontWeight: 600 }}>{booking.service.name}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span style={{ color: "var(--color-gray-500)" }}>Professional</span>
            <span style={{ fontWeight: 600 }}>{booking.vendor?.user.name || "TBD"}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span style={{ color: "var(--color-gray-500)" }}>Date</span>
            <span style={{ fontWeight: 600 }}>{new Date(booking.scheduledDate).toLocaleString()}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <span style={{ color: "var(--color-gray-500)" }}>Status</span>
            <span style={{ fontWeight: 600, color: "var(--color-primary)" }}>{booking.status}</span>
          </div>
          {booking.payment && (
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--color-gray-200)", paddingTop: "0.5rem", marginTop: "0.5rem" }}>
              <span style={{ color: "var(--color-gray-500)" }}>Payment</span>
              <span style={{ fontWeight: 700, color: booking.payment.status === "COMPLETED" ? "var(--color-primary)" : "var(--color-warning)" }}>{booking.payment.status} — ₹{booking.payment.amount}</span>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <Link href="/dashboard/customer" style={{ padding: "0.75rem 1.5rem", background: "var(--color-primary)", color: "white", borderRadius: "0.5rem", fontWeight: 600, textDecoration: "none" }}>
            My Bookings
          </Link>
          <Link href="/services" style={{ padding: "0.75rem 1.5rem", background: "var(--color-gray-100)", color: "var(--color-gray-700)", borderRadius: "0.5rem", fontWeight: 600, textDecoration: "none" }}>
            Browse Services
          </Link>
        </div>
      </div>
    </div>
  );
}
