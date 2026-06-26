import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const { status } = await req.json();

    const validStatuses = ["PENDING", "ASSIGNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { vendor: true },
    });

    if (!booking) return NextResponse.json({ message: "Booking not found" }, { status: 404 });

    // Vendor can only update their own bookings, Admin can update any
    if (session.user.role === "VENDOR") {
      if (booking.vendor?.userId !== session.user.id) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
      }
    } else if (session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: status as any },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Booking update error:", error);
    return NextResponse.json({ message: "Internal error" }, { status: 500 });
  }
}
