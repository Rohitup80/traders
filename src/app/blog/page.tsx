import { prisma } from "@/lib/prisma";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog | Traders",
  description: "Tips, guides, and insights about home services, maintenance, and finding the right professionals.",
};

export default async function BlogListPage() {
  const blogs = await prisma.blog.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div style={{ minHeight: "100vh", padding: "4rem 2rem", background: "var(--color-gray-50)" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, marginBottom: "0.5rem" }}>Blog</h1>
        <p style={{ color: "var(--color-gray-500)", marginBottom: "3rem", fontSize: "1.1rem" }}>
          Tips, guides, and insights for homeowners.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {blogs.map((blog) => (
            <Link
              key={blog.id}
              href={`/blog/${blog.slug}`}
              style={{
                background: "white",
                padding: "2rem",
                borderRadius: "1rem",
                boxShadow: "var(--shadow-sm)",
                textDecoration: "none",
                color: "inherit",
                transition: "all 0.2s",
                display: "block",
                border: "1px solid transparent",
              }}
            >
              <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem", color: "var(--color-gray-900)" }}>
                {blog.title}
              </h2>
              <div style={{ display: "flex", gap: "0.75rem", fontSize: "0.9rem", color: "var(--color-gray-500)" }}>
                <span>By {blog.author || "Traders Team"}</span>
                <span>•</span>
                <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
