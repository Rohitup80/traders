import { prisma } from "@/lib/prisma";
import UsersClient from "./UsersClient";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter } = await searchParams;

  const users = await prisma.user.findMany({
    include: {
      vendorProfile: {
        include: {
          _count: { select: { services: true, bookings: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Serialize dates for client component
  const serialized = users.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
    vendorProfile: u.vendorProfile
      ? {
          id: u.vendorProfile.id,
          isApproved: u.vendorProfile.isApproved,
          rating: u.vendorProfile.rating,
          businessName: u.vendorProfile.businessName,
          city: u.vendorProfile.city,
          state: u.vendorProfile.state,
          experience: u.vendorProfile.experience,
          description: u.vendorProfile.description,
          address: u.vendorProfile.address,
          serviceCount: u.vendorProfile._count.services,
          bookingCount: u.vendorProfile._count.bookings,
        }
      : null,
  }));

  return <UsersClient users={serialized} initialFilter={filter || "all"} />;
}
