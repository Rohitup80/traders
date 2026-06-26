import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import BookingClient from "./BookingClient";
import styles from "./book.module.css";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export default async function BookingPage({ params }: { params: Promise<{ vendorServiceId: string }> }) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login?callbackUrl=/services");
  }

  if (session.user.role !== "CUSTOMER") {
    // Only customers can book
    return (
      <main className={styles.main}>
        <div className={styles.container}>
          <h1 className={styles.title}>Access Denied</h1>
          <p className={styles.subtitle}>Only customers can book services.</p>
        </div>
      </main>
    );
  }

  const { vendorServiceId } = await params;

  const vendorService = await prisma.vendorService.findUnique({
    where: { id: vendorServiceId },
    include: {
      service: true,
      vendor: {
        include: { user: true }
      }
    }
  });

  if (!vendorService) {
    notFound();
  }

  return (
    <main className={styles.main}>
      <BookingClient
        vendorServiceId={vendorService.id}
        serviceName={vendorService.service.name}
        vendorName={vendorService.vendor.user.name || "Professional"}
        price={vendorService.price}
      />
    </main>
  );
}
