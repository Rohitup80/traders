import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "CUSTOMER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { vendorServiceId, scheduledDate, address } = await req.json();

    if (!vendorServiceId || !scheduledDate || !address) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const vendorService = await prisma.vendorService.findUnique({
      where: { id: vendorServiceId },
    });

    if (!vendorService) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 });
    }

    // Double Booking Prevention
    // Check if the vendor is already booked around this time (e.g. within 2 hours)
    const twoHoursBefore = new Date(new Date(scheduledDate).getTime() - 2 * 60 * 60 * 1000);
    const twoHoursAfter = new Date(new Date(scheduledDate).getTime() + 2 * 60 * 60 * 1000);

    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        vendorId: vendorService.vendorId,
        status: { in: ["PENDING", "ASSIGNED", "IN_PROGRESS"] },
        scheduledDate: {
          gte: twoHoursBefore,
          lte: twoHoursAfter,
        }
      }
    });

    if (conflictingBooking) {
      return NextResponse.json({ 
        message: "This professional is already booked during this time slot." 
      }, { status: 409 });
    }

    const booking = await prisma.booking.create({
      data: {
        customerId: session.user.id,
        vendorId: vendorService.vendorId,
        serviceId: vendorService.serviceId,
        scheduledDate: new Date(scheduledDate),
        address,
        totalAmount: vendorService.price,
        status: "PENDING",
      }
    });

    return NextResponse.json({ message: "Booking created", booking }, { status: 201 });
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
