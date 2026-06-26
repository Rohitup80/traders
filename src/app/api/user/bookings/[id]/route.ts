import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

async function getUser() {
  const session = await getServerSession(authOptions);
  return session?.user;
}

// Cancel booking
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  try {
    const body = await req.json();
    const action = body.action as string;

    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking || booking.customerId !== user.id) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    if (action === "cancel") {
      if (booking.status === "COMPLETED" || booking.status === "CANCELLED") {
        return NextResponse.json({ message: "Cannot cancel this booking" }, { status: 400 });
      }
      const updated = await prisma.booking.update({
        where: { id },
        data: { status: "CANCELLED" },
      });
      return NextResponse.json(updated);
    }

    if (action === "reschedule") {
      if (booking.status === "COMPLETED" || booking.status === "CANCELLED") {
        return NextResponse.json({ message: "Cannot reschedule this booking" }, { status: 400 });
      }
      const newDate = body.scheduledDate;
      if (!newDate) return NextResponse.json({ message: "New date required" }, { status: 400 });
      const updated = await prisma.booking.update({
        where: { id },
        data: { scheduledDate: new Date(newDate), status: "PENDING" },
      });
      return NextResponse.json(updated);
    }

    return NextResponse.json({ message: "Invalid action" }, { status: 400 });
  } catch (e: unknown) {
    return NextResponse.json({ message: e instanceof Error ? e.message : "Error" }, { status: 400 });
  }
}
