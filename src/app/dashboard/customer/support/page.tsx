import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import SupportClient from "./SupportClient";

export default async function SupportPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "CUSTOMER") redirect("/dashboard");

  const [tickets, bookings] = await Promise.all([
    prisma.supportTicket.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.booking.findMany({
      where: { customerId: session.user.id },
      select: { id: true, service: { select: { name: true } }, scheduledDate: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <SupportClient
      tickets={tickets.map((t) => ({
        id: t.id, subject: t.subject, description: t.description,
        status: t.status, priority: t.priority,
        bookingId: t.bookingId, adminReply: t.adminReply,
        createdAt: t.createdAt.toISOString(), updatedAt: t.updatedAt.toISOString(),
      }))}
      bookings={bookings.map((b) => ({
        id: b.id,
        label: `${b.service.name} — ${new Date(b.scheduledDate).toLocaleDateString("en-IN")}`,
      }))}
    />
  );
}
