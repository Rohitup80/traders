import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ServicesClient from "./ServicesClient";

export default async function VendorServicesPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") redirect("/dashboard");

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!vendor || !vendor.businessName) redirect("/dashboard/vendor/onboarding");

  // Get vendor's current services
  const vendorServices = await prisma.vendorService.findMany({
    where: { vendorId: vendor.id },
    include: { service: { include: { category: true } } },
    orderBy: { service: { name: "asc" } },
  });

  // Get all available services for the "add" dropdown
  const allServices = await prisma.service.findMany({
    include: { category: true },
    orderBy: { name: "asc" },
  });

  return (
    <ServicesClient
      vendorServices={vendorServices.map((vs) => ({
        id: vs.id,
        serviceId: vs.serviceId,
        serviceName: vs.service.name,
        categoryName: vs.service.category.name,
        price: vs.price,
      }))}
      availableServices={allServices.map((s) => ({
        id: s.id,
        name: s.name,
        categoryName: s.category.name,
      }))}
    />
  );
}
