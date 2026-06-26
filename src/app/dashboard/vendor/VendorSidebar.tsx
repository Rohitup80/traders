"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./vendor.module.css";

interface Props {
  isApproved: boolean;
}

const navItems = [
  { href: "/dashboard/vendor", icon: "📊", label: "Dashboard" },
  { href: "/dashboard/vendor/profile", icon: "👤", label: "My Profile" },
  { href: "/dashboard/vendor/services", icon: "🛠️", label: "My Services" },
];

export default function VendorSidebar({ isApproved }: Props) {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <div className={styles.sidebarTitle}>Vendor Panel</div>
        <div className={styles.sidebarStatus}>
          <span
            className={`${styles.statusDot} ${
              isApproved ? styles.statusApproved : styles.statusPending
            }`}
          />
          <span style={{ color: isApproved ? "var(--color-primary-light)" : "var(--color-warning)" }}>
            {isApproved ? "Approved" : "Pending Approval"}
          </span>
        </div>
      </div>
      <nav>
        <ul className={styles.navList}>
          {navItems.map((item) => {
            const isActive =
              item.href === "/dashboard/vendor"
                ? pathname === "/dashboard/vendor"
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
      </nav>
    </aside>
  );
}
