import { prisma } from "@/lib/prisma";
import ServicesClient from "./ServicesClient";

export default async function ServicesAdminPage() {
  const categories = await prisma.category.findMany({
    include: {
      services: {
        include: { _count: { select: { vendors: true } } },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  const serialized = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    heroImage: cat.heroImage,
    description: cat.description,
    metaTitle: cat.metaTitle,
    metaDescription: cat.metaDescription,
    services: cat.services.map((s) => ({
      id: s.id, name: s.name, slug: s.slug, description: s.description,
      heroImage: s.heroImage, content: s.content, reviewsContent: s.reviewsContent,
      faqJson: s.faqJson, metaTitle: s.metaTitle, metaDescription: s.metaDescription,
      keywords: s.keywords, canonicalUrl: s.canonicalUrl, schemaJson: s.schemaJson,
      _count: s._count,
    })),
  }));

  return <ServicesClient categories={serialized} />;
}
