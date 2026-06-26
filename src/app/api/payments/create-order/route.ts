import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "test_key",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "test_secret",
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { bookingId } = await req.json();

    if (!bookingId) {
      return NextResponse.json({ message: "Booking ID required" }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: true },
    });

    if (!booking || booking.customerId !== session.user.id) {
      return NextResponse.json({ message: "Booking not found or unauthorized" }, { status: 404 });
    }

    const amountInPaise = Math.round(booking.totalAmount * 100);

    const options = {
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_${booking.id}`,
    };

    const order = await razorpay.orders.create(options);

    // Create a pending payment record
    await prisma.payment.upsert({
      where: { bookingId: booking.id },
      update: {
        amount: booking.totalAmount,
        razorpayId: order.id,
        status: "PENDING",
      },
      create: {
        bookingId: booking.id,
        amount: booking.totalAmount,
        razorpayId: order.id,
        status: "PENDING",
      },
    });

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    console.error("Razorpay Order Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
