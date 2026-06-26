import { prisma } from "@/lib/prisma";
import Link from "next/link";
import styles from "./admin.module.css";

export default async function AdminDashboard() {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalUsers, totalVendors, totalBookings, totalPages, totalBlogs, totalServices,
    newUsersThisWeek, newVendorsThisWeek, newBookingsThisWeek,
    pendingBookings, completedBookings, totalRevenue,
    pendingVendors,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.vendorProfile.count(),
    prisma.booking.count(),
    prisma.page.count(),
    prisma.blog.count(),
    prisma.service.count(),
    prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.vendorProfile.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.booking.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.booking.count({ where: { status: "COMPLETED" } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "COMPLETED" } }),
    prisma.vendorProfile.count({ where: { isApproved: false } }),
  ]);

  const recentBookings = await prisma.booking.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: { service: true, customer: true, vendor: { include: { user: true } } },
  });

  const recentUsers = await prisma.user.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
  });

  // Pending vendors for quick-approve widget
  const pendingVendorsList = await prisma.vendorProfile.findMany({
    where: { isApproved: false },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      _count: { select: { services: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const statsCards = [
    { icon: "👥", value: totalUsers, label: "Total Users", sub: `+${newUsersThisWeek} this week`, href: "/dashboard/admin/users" },
    { icon: "🔧", value: totalVendors, label: "Vendors", sub: `+${newVendorsThisWeek} this week`, href: "/dashboard/admin/users?filter=vendors" },
    { icon: "📋", value: totalBookings, label: "Total Bookings", sub: `+${newBookingsThisWeek} this week`, href: null },
    { icon: "⏳", value: pendingBookings, label: "Pending Bookings", sub: "needs attention", href: null },
    { icon: "✅", value: completedBookings, label: "Completed", sub: "all time", href: null },
    { icon: "💰", value: `₹${(totalRevenue._sum.amount || 0).toLocaleString()}`, label: "Revenue", sub: "total earned", href: null },
  ];

  const cmsCards = [
    { icon: "📄", value: totalPages, label: "CMS Pages", href: "/dashboard/admin/pages" },
    { icon: "✏️", value: totalBlogs, label: "Blog Posts", href: "/dashboard/admin/blogs" },
    { icon: "🛠️", value: totalServices, label: "Services", href: "/dashboard/admin/services" },
  ];

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Dashboard Overview</h1>
      </div>

      {/* Pending Vendor Alert */}
      {pendingVendors > 0 && (
        <Link href="/dashboard/admin/users?filter=pending" style={{ textDecoration: "none" }}>
          <div style={{
            background: "linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)",
            border: "1px solid #fbbf24",
            borderRadius: "var(--radius-lg)",
            padding: "1rem 1.5rem",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
            transition: "all 0.15s",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span style={{ fontSize: "1.5rem" }}>🔔</span>
              <div>
                <div style={{ fontWeight: 700, color: "#92400e", fontSize: "0.95rem" }}>
                  {pendingVendors} vendor{pendingVendors > 1 ? "s" : ""} awaiting approval
                </div>
                <div style={{ fontSize: "0.8rem", color: "#a16207" }}>
                  Click here to review and approve vendor registrations
                </div>
              </div>
            </div>
            <span style={{ color: "#92400e", fontWeight: 700, fontSize: "1.25rem" }}>→</span>
          </div>
        </Link>
      )}

      {/* Primary Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {statsCards.map((card) => {
          const inner = (
            <div className={styles.panel} style={{
              textAlign: "center", padding: "1.5rem",
              cursor: card.href ? "pointer" : "default",
              transition: "all 0.15s",
            }}>
              <div style={{ fontSize: "1.5rem", marginBottom: "0.25rem" }}>{card.icon}</div>
              <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--color-gray-900)" }}>{card.value}</div>
              <div style={{ fontSize: "0.85rem", color: "var(--color-gray-500)", fontWeight: 500 }}>{card.label}</div>
              <div style={{ fontSize: "0.75rem", color: "var(--color-primary)", marginTop: "0.25rem" }}>{card.sub}</div>
            </div>
          );

          return card.href ? (
            <Link key={card.label} href={card.href} style={{ textDecoration: "none" }}>{inner}</Link>
          ) : (
            <div key={card.label}>{inner}</div>
          );
        })}
      </div>

      {/* CMS Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {cmsCards.map((card) => (
          <Link key={card.label} href={card.href} style={{ textDecoration: "none" }}>
            <div className={styles.panel} style={{ textAlign: "center", padding: "1.25rem", cursor: "pointer", transition: "all 0.15s" }}>
              <div style={{ fontSize: "1.25rem", marginBottom: "0.25rem" }}>{card.icon}</div>
              <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--color-gray-900)" }}>{card.value}</div>
              <div style={{ fontSize: "0.85rem", color: "var(--color-gray-500)", fontWeight: 500 }}>{card.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Approve + Recent Activity */}
      <div style={{ display: "grid", gridTemplateColumns: pendingVendorsList.length > 0 ? "1fr 1fr" : "1fr 1fr", gap: "1.5rem" }}>
        {/* Pending Vendor Approvals */}
        {pendingVendorsList.length > 0 && (
          <div className={styles.panel} style={{ gridColumn: "1 / -1" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 className={styles.panelTitle} style={{ marginBottom: 0 }}>🔔 Pending Vendor Approvals</h3>
              <Link href="/dashboard/admin/users?filter=pending" className={styles.headerBtn} style={{ fontSize: "0.8rem", padding: "0.4rem 0.875rem" }}>
                View All →
              </Link>
            </div>
            <table className={styles.table}>
              <thead>
                <tr><th>Vendor</th><th>Email</th><th>Business</th><th>Services</th><th>Action</th></tr>
              </thead>
              <tbody>
                {pendingVendorsList.map((v) => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 600 }}>{v.user.name || "—"}</td>
                    <td>{v.user.email}</td>
                    <td>{v.businessName || <span style={{ color: "var(--color-gray-400)" }}>Not set</span>}</td>
                    <td>{v._count.services} service{v._count.services !== 1 ? "s" : ""}</td>
                    <td>
                      <Link
                        href={`/dashboard/admin/users?filter=pending`}
                        style={{
                          padding: "0.3rem 0.75rem", fontSize: "0.8rem", fontWeight: 600,
                          background: "#dcfce7", color: "#166534", borderRadius: "0.375rem",
                          textDecoration: "none", display: "inline-block",
                        }}
                      >
                        Review →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Recent Bookings */}
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>📋 Recent Bookings</h3>
          <table className={styles.table}>
            <thead><tr><th>Service</th><th>Customer</th><th>Status</th></tr></thead>
            <tbody>
              {recentBookings.map((b) => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 600 }}>{b.service.name}</td>
                  <td>{b.customer.name || b.customer.email}</td>
                  <td>
                    <span className={`${styles.badge} ${
                      b.status === "COMPLETED" ? styles.badgeActive :
                      b.status === "PENDING" ? styles.badgePending :
                      b.status === "CANCELLED" ? styles.badgeAdmin : styles.badgeVendor
                    }`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
              {recentBookings.length === 0 && <tr><td colSpan={3} style={{ textAlign: "center", color: "var(--color-gray-400)" }}>No bookings yet</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Recent Users */}
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>👥 New Users</h3>
          <table className={styles.table}>
            <thead><tr><th>Name</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>
              {recentUsers.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.name || u.email}</td>
                  <td><span className={`${styles.badge} ${{ ADMIN: styles.badgeAdmin, VENDOR: styles.badgeVendor, CUSTOMER: styles.badgeCustomer }[u.role]}`}>{u.role}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
