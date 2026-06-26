"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard/customer", icon: "📊", label: "Overview" },
  { href: "/dashboard/customer/bookings", icon: "📅", label: "My Bookings" },
  { href: "/dashboard/customer/profile", icon: "👤", label: "My Profile" },
  { href: "/dashboard/customer/support", icon: "🎫", label: "Help & Support" },
];

export default function CustomerSidebar({ userName }: { userName: string }) {
  const pathname = usePathname();

  return (
    <aside style={{
      width: 240, background: "linear-gradient(180deg, #1e293b 0%, #0f172a 100%)",
      color: "white", padding: "1.5rem 0", display: "flex", flexDirection: "column",
    }}>
      <div style={{ padding: "0 1.25rem 1.5rem", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "rgba(255,255,255,0.4)", marginBottom: "0.5rem" }}>
          My Account
        </div>
        <div style={{ fontSize: "0.95rem", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          👋 {userName}
        </div>
      </div>

      <nav style={{ padding: "1rem 0.75rem", flex: 1, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        {navItems.map((item) => {
          const isActive = item.href === "/dashboard/customer"
            ? pathname === "/dashboard/customer"
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: "flex", alignItems: "center", gap: "0.625rem",
                padding: "0.625rem 0.75rem", borderRadius: "0.5rem",
                fontSize: "0.9rem", fontWeight: isActive ? 600 : 400,
                color: isActive ? "white" : "rgba(255,255,255,0.6)",
                background: isActive ? "rgba(22,163,74,0.2)" : "transparent",
                borderLeft: isActive ? "3px solid #16a34a" : "3px solid transparent",
                textDecoration: "none", transition: "all 0.15s",
              }}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: "0 1.25rem" }}>
        <Link
          href="/services"
          style={{
            display: "block", textAlign: "center", padding: "0.625rem",
            background: "rgba(22,163,74,0.15)", color: "#4ade80",
            borderRadius: "0.5rem", fontSize: "0.85rem", fontWeight: 600,
            textDecoration: "none", border: "1px solid rgba(22,163,74,0.2)",
          }}
        >
          🔍 Browse Services
        </Link>
      </div>
    </aside>
  );
}
