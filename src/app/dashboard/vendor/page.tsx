import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import VendorBookingActions from "./VendorBookingActions";
import styles from "./vendor.module.css";

export default async function VendorDashboard() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") redirect("/dashboard");

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!vendor) redirect("/dashboard");

  // Redirect to onboarding if profile is incomplete
  if (!vendor.businessName) redirect("/dashboard/vendor/onboarding");

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalBookings, completedBookings, pendingBookings,
    weekBookings, totalEarnings, serviceCount,
  ] = await Promise.all([
    prisma.booking.count({ where: { vendorId: vendor.id } }),
    prisma.booking.count({ where: { vendorId: vendor.id, status: "COMPLETED" } }),
    prisma.booking.count({ where: { vendorId: vendor.id, status: "PENDING" } }),
    prisma.booking.count({ where: { vendorId: vendor.id, createdAt: { gte: sevenDaysAgo } } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { booking: { vendorId: vendor.id }, status: "COMPLETED" } }),
    prisma.vendorService.count({ where: { vendorId: vendor.id } }),
  ]);

  const bookings = await prisma.booking.findMany({
    where: { vendorId: vendor.id },
    include: { service: true, customer: true, payment: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const statusColor: Record<string, string> = {
    PENDING: "var(--color-warning)", ASSIGNED: "var(--color-accent)",
    IN_PROGRESS: "#7c3aed", COMPLETED: "var(--color-primary)", CANCELLED: "var(--color-danger)",
  };

  return (
    <>
      <h1 className={styles.pageTitle}>Dashboard</h1>
      <p className={styles.pageSubtitle}>
        Welcome back, {session.user.name}! • ⭐ {vendor.rating.toFixed(1)} rating
        {!vendor.isApproved && (
          <span className={`${styles.badge} ${styles.badgePending}`} style={{ marginLeft: "0.75rem" }}>
            Pending Approval
          </span>
        )}
      </p>

      {/* Stats Grid */}
      <div className={styles.statsGrid}>
        {[
          { icon: "📋", value: totalBookings, label: "Total Bookings" },
          { icon: "✅", value: completedBookings, label: "Completed" },
          { icon: "⏳", value: pendingBookings, label: "Pending", highlight: pendingBookings > 0 },
          { icon: "📅", value: weekBookings, label: "This Week" },
          { icon: "💰", value: `₹${(totalEarnings._sum.amount || 0).toLocaleString()}`, label: "Total Earned" },
          { icon: "🛠️", value: serviceCount, label: "My Services" },
        ].map((card) => (
          <div key={card.label} className={`${styles.statCard} ${card.highlight ? styles.statCardHighlight : ""}`}>
            <div className={styles.statIcon}>{card.icon}</div>
            <div className={styles.statValue}>{card.value}</div>
            <div className={styles.statLabel}>{card.label}</div>
          </div>
        ))}
      </div>

      {/* Bookings */}
      <h2 className={styles.panelTitle}>📋 Recent Booking Requests</h2>
      {bookings.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📭</div>
          <p className={styles.emptyText}>No booking requests yet. Once customers book your services, they&apos;ll appear here.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {bookings.map((b) => (
            <div key={b.id} className={styles.bookingCard}>
              <div className={styles.bookingHeader}>
                <div>
                  <div className={styles.bookingService}>{b.service.name}</div>
                  <div className={styles.bookingMeta}>Customer: {b.customer.name || b.customer.email}</div>
                  <div className={styles.bookingMeta}>📅 {new Date(b.scheduledDate).toLocaleDateString()} • 📍 {b.address}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className={styles.badgeStatus} style={{ color: statusColor[b.status] }}>
                    {b.status.replace("_", " ")}
                  </div>
                  <div className={styles.bookingAmount}>₹{b.totalAmount}</div>
                  {b.payment && (
                    <div style={{ fontSize: "0.8rem", color: b.payment.status === "COMPLETED" ? "var(--color-primary)" : "var(--color-warning)" }}>
                      Payment: {b.payment.status}
                    </div>
                  )}
                </div>
              </div>
              <VendorBookingActions bookingId={b.id} currentStatus={b.status} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
