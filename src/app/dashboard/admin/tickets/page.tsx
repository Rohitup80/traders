import { prisma } from "@/lib/prisma";
import TicketsClient from "./TicketsClient";

export default async function AdminTicketsPage() {
  const tickets = await prisma.supportTicket.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <TicketsClient
      tickets={tickets.map((t) => ({
        id: t.id, subject: t.subject, description: t.description,
        status: t.status, priority: t.priority,
        bookingId: t.bookingId, adminReply: t.adminReply,
        userName: t.user.name || t.user.email,
        createdAt: t.createdAt.toISOString(), updatedAt: t.updatedAt.toISOString(),
      }))}
    />
  );
}
