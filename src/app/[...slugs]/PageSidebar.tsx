"use client";

import Link from "next/link";
import styles from "./dynamic-page.module.css";

interface VendorInfo {
  id: string;
  vendor: { user: { name: string | null }; rating: number };
  price: number;
}

interface SidebarProps {
  sidebarCta?: string | null;
  serviceName?: string | null;
  vendors?: VendorInfo[];
}

export default function PageSidebar({ sidebarCta, serviceName, vendors }: SidebarProps) {
  return (
    <aside className={styles.sidebar}>
      {sidebarCta && (
        <div className={styles.sidebarCard} dangerouslySetInnerHTML={{ __html: sidebarCta }} />
      )}

      <div className={styles.sidebarCard}>
        <div className={styles.sidebarCardTitle}>📞 Get a Free Quote</div>
        <form className={styles.queryForm} onSubmit={(e) => e.preventDefault()}>
          <input className={styles.queryInput} placeholder="Your Name" />
          <input className={styles.queryInput} placeholder="Phone Number" type="tel" />
          <input className={styles.queryInput} placeholder="Describe your requirement" />
          <button className={styles.queryBtn} type="submit">Submit Query</button>
        </form>
      </div>

      {serviceName && vendors && vendors.length > 0 && (
        <div className={styles.sidebarCard}>
          <div className={styles.sidebarCardTitle}>🔧 {serviceName} Professionals</div>
          {vendors.map((vs) => (
            <div key={vs.id} className={styles.vendorMini}>
              <div className={styles.vendorMiniInfo}>
                <span className={styles.vendorMiniName}>{vs.vendor.user.name || "Pro"}</span>
                <span className={styles.vendorMiniRating}>⭐ {vs.vendor.rating.toFixed(1)}</span>
              </div>
              <div className={styles.vendorMiniPrice}>₹{vs.price}</div>
              <Link href={`/book/${vs.id}`} className={styles.vendorMiniBook}>Book</Link>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
