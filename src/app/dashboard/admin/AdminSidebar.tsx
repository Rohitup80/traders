"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./admin.module.css";

const navItems = [
  { href: "/dashboard/admin", icon: "📊", label: "Dashboard" },
  { href: "/dashboard/admin/homepage", icon: "🏠", label: "Homepage" },
  { href: "/dashboard/admin/users", icon: "👥", label: "Users" },
  { href: "/dashboard/admin/services", icon: "🛠️", label: "Services" },
  { href: "/dashboard/admin/pages", icon: "📄", label: "Pages" },
  { href: "/dashboard/admin/blogs", icon: "✏️", label: "Blog Posts" },
  { href: "/dashboard/admin/ads", icon: "📢", label: "Ads" },
  { href: "/dashboard/admin/locations", icon: "📍", label: "Locations" },
  { href: "/dashboard/admin/tickets", icon: "🎫", label: "Tickets" },
  { href: "/dashboard/admin/settings", icon: "⚙️", label: "Settings" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <div className={styles.sidebarTitle}>Admin Panel</div>
      </div>
      <ul className={styles.navList}>
        {navItems.map((item) => {
          const isActive =
            item.href === "/dashboard/admin"
              ? pathname === "/dashboard/admin"
              : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
