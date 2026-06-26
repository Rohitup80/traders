import { prisma } from "@/lib/prisma";
import Link from "next/link";
import styles from "../admin.module.css";

export default async function BlogsListPage() {
  const blogs = await prisma.blog.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Blog Posts</h1>
        <Link href="/dashboard/admin/blogs/new" className={styles.headerBtn}>+ New Post</Link>
      </div>
      <table className={styles.table}>
        <thead>
          <tr><th>Title</th><th>Author</th><th>Status</th><th>Updated</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {blogs.map((blog) => (
            <tr key={blog.id}>
              <td style={{ fontWeight: 600 }}>{blog.title}</td>
              <td>{blog.author || "—"}</td>
              <td><span className={`${styles.badge} ${blog.isPublished ? styles.badgeActive : styles.badgePending}`}>{blog.isPublished ? "Published" : "Draft"}</span></td>
              <td>{new Date(blog.updatedAt).toLocaleDateString()}</td>
              <td><Link href={`/dashboard/admin/blogs/${blog.id}`} className={styles.btnSmall} style={{ color: "var(--color-accent)", background: "#eff6ff" }}>Edit</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
