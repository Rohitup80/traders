import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import PaymentClient from "./PaymentClient";
import Script from "next/script";

export default async function PaymentPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const { bookingId } = await params;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      service: true,
      vendor: { include: { user: true } },
    },
  });

  if (!booking || booking.customerId !== session.user.id) {
    notFound();
  }

  // Get Razorpay Key ID from settings
  const razorpayKey = await prisma.setting.findUnique({ where: { key: "RAZORPAY_KEY_ID" } });
  const keyId = razorpayKey?.value || process.env.RAZORPAY_KEY_ID || "";

  return (
    <div style={{ minHeight: "100vh", padding: "4rem 2rem", background: "var(--color-gray-50)" }}>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <PaymentClient
        bookingId={booking.id}
        serviceName={booking.service.name}
        vendorName={booking.vendor?.user.name || "Professional"}
        amount={booking.totalAmount}
        scheduledDate={booking.scheduledDate.toISOString()}
        address={booking.address}
        razorpayKeyId={keyId}
      />
    </div>
  );
}
