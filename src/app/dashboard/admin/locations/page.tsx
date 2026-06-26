import { prisma } from "@/lib/prisma";
import LocationsClient from "./LocationsClient";

export default async function LocationsPage() {
  const locations = await prisma.location.findMany({
    where: { parentId: null },
    include: {
      children: {
        include: {
          children: {
            include: {
              locationPage: { select: { id: true, isPublished: true } },
              _count: { select: { vendorLocations: true } },
            },
            orderBy: { name: "asc" },
          },
          locationPage: { select: { id: true, isPublished: true } },
          _count: { select: { vendorLocations: true, children: true } },
        },
        orderBy: { name: "asc" },
      },
      locationPage: { select: { id: true, isPublished: true } },
      _count: { select: { children: true } },
    },
    orderBy: { name: "asc" },
  });

  return <LocationsClient locations={JSON.parse(JSON.stringify(locations))} />;
}
