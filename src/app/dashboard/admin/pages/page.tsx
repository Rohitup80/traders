import { prisma } from "@/lib/prisma";
import Link from "next/link";
import styles from "../admin.module.css";

export default async function PagesListPage() {
  const pages = await prisma.page.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>CMS Pages</h1>
        <Link href="/dashboard/admin/pages/new" className={styles.headerBtn}>
          + New Page
        </Link>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Slug</th>
            <th>Status</th>
            <th>Updated</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pages.map((page) => (
            <tr key={page.id}>
              <td style={{ fontWeight: 600 }}>{page.title}</td>
              <td style={{ color: "var(--color-gray-500)", fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>/{page.slug}</td>
              <td>
                <span className={`${styles.badge} ${page.isPublished ? styles.badgeActive : styles.badgePending}`}>
                  {page.isPublished ? "Published" : "Draft"}
                </span>
              </td>
              <td>{new Date(page.updatedAt).toLocaleDateString()}</td>
              <td>
                <Link href={`/dashboard/admin/pages/${page.id}`} className={styles.btnSmall} style={{ color: "var(--color-accent)", background: "#eff6ff" }}>
                  Edit
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
