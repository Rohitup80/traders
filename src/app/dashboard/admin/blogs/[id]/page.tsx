import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import BlogForm from "../BlogForm";

export default async function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const blog = await prisma.blog.findUnique({ where: { id } });
  if (!blog) notFound();
  return (
    <BlogForm initialData={{
      id: blog.id, title: blog.title, slug: blog.slug, content: blog.content,
      author: blog.author || "", featuredImage: blog.featuredImage || "",
      metaTitle: blog.metaTitle || "", metaDescription: blog.metaDescription || "",
      isPublished: blog.isPublished,
    }} />
  );
}
