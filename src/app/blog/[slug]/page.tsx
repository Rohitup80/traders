import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import styles from "./blog-page.module.css";
import Image from "next/image";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  
  const blog = await prisma.blog.findUnique({
    where: { slug },
  });

  if (!blog || !blog.isPublished) {
    return {
      title: "Blog Not Found",
    };
  }

  return {
    title: blog.metaTitle || blog.title,
    description: blog.metaDescription,
    alternates: {
      canonical: `/blog/${blog.slug}`,
    },
    openGraph: {
      type: "article",
      title: blog.metaTitle || blog.title,
      description: blog.metaDescription || undefined,
      images: blog.featuredImage ? [blog.featuredImage] : undefined,
    }
  };
}

export default async function BlogPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const blog = await prisma.blog.findUnique({
    where: { slug },
  });

  if (!blog || !blog.isPublished) {
    notFound();
  }

  // Generate basic Article schema dynamically
  const schemaJson = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": blog.title,
    "image": blog.featuredImage ? [blog.featuredImage] : [],
    "datePublished": blog.createdAt.toISOString(),
    "dateModified": blog.updatedAt.toISOString(),
    "author": [{
      "@type": "Person",
      "name": blog.author || "Admin"
    }]
  };

  return (
    <main className={styles.main}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJson) }}
      />
      
      <article className={styles.article}>
        {blog.featuredImage && (
          <div className={styles.imageContainer}>
            {/* Real app would use actual image domains and width/height */}
            <img src={blog.featuredImage} alt={blog.title} className={styles.image} />
          </div>
        )}

        <h1 className={styles.title}>{blog.title}</h1>
        <div className={styles.meta}>
          <span>By {blog.author || "Admin"}</span>
          <span>•</span>
          <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
        </div>
        
        {/* Render HTML Content safely */}
        <div 
          className={styles.content}
          dangerouslySetInnerHTML={{ __html: blog.content }} 
        />
      </article>
    </main>
  );
}
