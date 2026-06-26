import { prisma } from "@/lib/prisma";
import AdsClient from "./AdsClient";

export default async function AdsPage() {
  const ads = await prisma.ad.findMany({ orderBy: { createdAt: "desc" } });

  const serialized = ads.map((ad) => ({
    id: ad.id,
    name: ad.name,
    htmlCode: ad.htmlCode,
    placement: ad.placement,
    isEnabled: ad.isEnabled,
    startDate: ad.startDate ? ad.startDate.toISOString() : null,
    endDate: ad.endDate ? ad.endDate.toISOString() : null,
  }));

  return <AdsClient ads={serialized} />;
}
