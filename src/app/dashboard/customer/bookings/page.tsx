import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import BookingsClient from "./BookingsClient";

export default async function BookingsPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "CUSTOMER") redirect("/dashboard");

  const bookings = await prisma.booking.findMany({
    where: { customerId: session.user.id },
    include: {
      service: true,
      vendor: { include: { user: { select: { name: true } } } },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const serialized = bookings.map((b) => ({
    id: b.id,
    serviceName: b.service.name,
    vendorName: b.vendor?.user.name || "Unassigned",
    status: b.status,
    scheduledDate: b.scheduledDate.toISOString(),
    address: b.address,
    totalAmount: b.totalAmount,
    paymentStatus: b.payment?.status || null,
    createdAt: b.createdAt.toISOString(),
  }));

  return <BookingsClient bookings={serialized} />;
}
