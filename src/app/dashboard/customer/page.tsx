import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function CustomerOverview() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "CUSTOMER") redirect("/dashboard");

  const [user, bookings, tickets] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.user.id }, select: { name: true, email: true, phone: true, address: true, createdAt: true } }),
    prisma.booking.findMany({
      where: { customerId: session.user.id },
      include: { service: true, vendor: { include: { user: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.supportTicket.count({ where: { userId: session.user.id, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
  ]);

  const totalBookings = await prisma.booking.count({ where: { customerId: session.user.id } });
  const activeBookings = await prisma.booking.count({ where: { customerId: session.user.id, status: { in: ["PENDING", "ASSIGNED", "IN_PROGRESS"] } } });
  const completedBookings = await prisma.booking.count({ where: { customerId: session.user.id, status: "COMPLETED" } });

  const statusColor: Record<string, string> = {
    PENDING: "#f59e0b", ASSIGNED: "#2563eb", IN_PROGRESS: "#7c3aed",
    COMPLETED: "#16a34a", CANCELLED: "#dc2626",
  };
  const statusBg: Record<string, string> = {
    PENDING: "#fef3c7", ASSIGNED: "#dbeafe", IN_PROGRESS: "#ede9fe",
    COMPLETED: "#dcfce7", CANCELLED: "#fce7e7",
  };

  return (
    <>
      {/* Welcome */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#111827", marginBottom: "0.25rem" }}>
          Welcome back, {user?.name || "there"}! 👋
        </h1>
        <p style={{ color: "#6b7280", fontSize: "0.95rem" }}>
          Here's a quick overview of your account activity.
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
        {[
          { label: "Total Bookings", value: totalBookings, icon: "📅", color: "#eff6ff", accent: "#2563eb" },
          { label: "Active", value: activeBookings, icon: "⚡", color: "#fefce8", accent: "#ca8a04" },
          { label: "Completed", value: completedBookings, icon: "✅", color: "#f0fdf4", accent: "#16a34a" },
          { label: "Open Tickets", value: tickets, icon: "🎫", color: "#fef2f2", accent: "#dc2626" },
        ].map((stat, i) => (
          <div key={i} style={{
            background: "white", borderRadius: "1rem", padding: "1.25rem", border: "1px solid #f3f4f6",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "0.75rem" }}>
              <span style={{ fontSize: "0.8rem", color: "#6b7280", fontWeight: 500 }}>{stat.label}</span>
              <span style={{ width: 36, height: 36, background: stat.color, borderRadius: "0.5rem", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>{stat.icon}</span>
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 800, color: stat.accent }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem", marginBottom: "2rem" }}>
        <Link href="/services" style={{
          display: "flex", alignItems: "center", gap: "0.75rem", padding: "1rem 1.25rem",
          background: "white", borderRadius: "0.75rem", border: "1px solid #f3f4f6",
          textDecoration: "none", color: "#374151", fontWeight: 600, fontSize: "0.9rem",
          transition: "all 0.15s",
        }}>
          🔍 Book a New Service
        </Link>
        <Link href="/dashboard/customer/profile" style={{
          display: "flex", alignItems: "center", gap: "0.75rem", padding: "1rem 1.25rem",
          background: "white", borderRadius: "0.75rem", border: "1px solid #f3f4f6",
          textDecoration: "none", color: "#374151", fontWeight: 600, fontSize: "0.9rem",
        }}>
          👤 Edit Profile
        </Link>
        <Link href="/dashboard/customer/support" style={{
          display: "flex", alignItems: "center", gap: "0.75rem", padding: "1rem 1.25rem",
          background: "white", borderRadius: "0.75rem", border: "1px solid #f3f4f6",
          textDecoration: "none", color: "#374151", fontWeight: 600, fontSize: "0.9rem",
        }}>
          🎫 Get Help
        </Link>
      </div>

      {/* Profile Completion Alert */}
      {(!user?.phone || !user?.address) && (
        <div style={{
          padding: "1rem 1.25rem", background: "#fffbeb", border: "1px solid #fde68a",
          borderRadius: "0.75rem", marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <strong style={{ color: "#92400e" }}>⚠️ Complete your profile</strong>
            <p style={{ color: "#a16207", fontSize: "0.85rem", marginTop: "0.25rem" }}>
              Add your {!user?.phone ? "phone number" : ""}{!user?.phone && !user?.address ? " and " : ""}{!user?.address ? "address" : ""} for a better experience.
            </p>
          </div>
          <Link href="/dashboard/customer/profile" style={{
            padding: "0.5rem 1rem", background: "#f59e0b", color: "white",
            borderRadius: "9999px", fontWeight: 600, fontSize: "0.85rem", textDecoration: "none", whiteSpace: "nowrap",
          }}>
            Update Now
          </Link>
        </div>
      )}

      {/* Recent Bookings */}
      <div style={{ background: "white", borderRadius: "1rem", border: "1px solid #f3f4f6", overflow: "hidden" }}>
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #f3f4f6", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#111827" }}>📅 Recent Bookings</h2>
          <Link href="/dashboard/customer/bookings" style={{ fontSize: "0.85rem", color: "#16a34a", fontWeight: 600, textDecoration: "none" }}>View All →</Link>
        </div>
        {bookings.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#9ca3af" }}>
            <p style={{ marginBottom: "0.75rem" }}>No bookings yet.</p>
            <Link href="/services" style={{ color: "#16a34a", fontWeight: 600, textDecoration: "none" }}>Browse Services →</Link>
          </div>
        ) : (
          bookings.map((b) => (
            <div key={b.id} style={{
              padding: "1rem 1.5rem", borderBottom: "1px solid #f9fafb",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <div style={{ fontWeight: 600, color: "#111827", marginBottom: "0.2rem" }}>{b.service.name}</div>
                <div style={{ fontSize: "0.85rem", color: "#6b7280" }}>
                  {b.vendor?.user.name || "Unassigned"} • {new Date(b.scheduledDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <span style={{
                  display: "inline-block", padding: "0.2rem 0.625rem", borderRadius: "9999px",
                  fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.03em",
                  color: statusColor[b.status] || "#6b7280",
                  background: statusBg[b.status] || "#f3f4f6",
                }}>
                  {b.status.replace("_", " ")}
                </span>
                <div style={{ fontSize: "1rem", fontWeight: 700, color: "#111827", marginTop: "0.25rem" }}>₹{b.totalAmount}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
