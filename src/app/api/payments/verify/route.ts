import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET || "test_secret";
    
    // Verify signature
    const generatedSignature = crypto
      .createHmac("sha256", secret)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      // Signature mismatch
      await prisma.payment.update({
        where: { bookingId },
        data: { status: "FAILED" }
      });
      return NextResponse.json({ message: "Invalid payment signature" }, { status: 400 });
    }

    // Payment successful
    await prisma.$transaction([
      prisma.payment.update({
        where: { bookingId },
        data: { 
          status: "COMPLETED",
          paymentMethod: "Razorpay"
        }
      }),
      prisma.booking.update({
        where: { id: bookingId },
        data: { status: "ASSIGNED" } // or whatever state logic is required
      })
    ]);

    return NextResponse.json({ message: "Payment verified successfully" }, { status: 200 });
  } catch (error) {
    console.error("Razorpay Verification Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
