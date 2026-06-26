import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import LocationPageForm from "../LocationPageForm";

export default async function LocationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const location = await prisma.location.findUnique({
    where: { id },
    include: {
      parent: { include: { parent: true } },
      locationPage: true,
    },
  });

  if (!location) notFound();

  // Build breadcrumb
  const breadcrumb = [location.name];
  if (location.parent) {
    breadcrumb.unshift(location.parent.name);
    if (location.parent.parent) breadcrumb.unshift(location.parent.parent.name);
  }

  return (
    <LocationPageForm
      locationId={location.id}
      locationName={location.name}
      locationType={location.type}
      breadcrumb={breadcrumb}
      initialData={location.locationPage ? {
        headline: location.locationPage.headline,
        heroImage: location.locationPage.heroImage || "",
        eeatContent: location.locationPage.eeatContent || "",
        content: location.locationPage.content || "",
        reviewsContent: location.locationPage.reviewsContent || "",
        faqJson: location.locationPage.faqJson || "[]",
        metaTitle: location.locationPage.metaTitle || "",
        metaDescription: location.locationPage.metaDescription || "",
        keywords: location.locationPage.keywords || "",
        canonicalUrl: location.locationPage.canonicalUrl || "",
        schemaJson: location.locationPage.schemaJson || "",
        isPublished: location.locationPage.isPublished,
      } : null}
    />
  );
}
