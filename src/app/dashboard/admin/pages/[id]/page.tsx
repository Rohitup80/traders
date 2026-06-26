import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import PageForm from "../PageForm";

export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [page, services, locations] = await Promise.all([
    prisma.page.findUnique({ where: { id } }),
    prisma.service.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.location.findMany({ select: { id: true, name: true, type: true }, orderBy: { name: "asc" } }),
  ]);

  if (!page) notFound();

  return (
    <PageForm
      initialData={{
        id: page.id,
        title: page.title,
        slug: page.slug,
        content: page.content,
        featuredImage: page.featuredImage || "",
        sidebarCta: page.sidebarCta || "",
        faqJson: page.faqJson || "[]",
        serviceId: page.serviceId || "",
        locationId: page.locationId || "",
        metaTitle: page.metaTitle || "",
        metaDescription: page.metaDescription || "",
        keywords: page.keywords || "",
        canonicalUrl: page.canonicalUrl || "",
        schemaJson: page.schemaJson || "",
        isPublished: page.isPublished,
      }}
      services={services}
      locations={locations}
    />
  );
}
