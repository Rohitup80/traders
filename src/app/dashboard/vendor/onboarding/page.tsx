import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import OnboardingClient from "./OnboardingClient";

export default async function OnboardingPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") redirect("/dashboard");

  // Check if vendor already completed onboarding
  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (vendor?.businessName) {
    // Already onboarded — go to dashboard
    redirect("/dashboard/vendor");
  }

  // Get all services grouped by category
  const services = await prisma.service.findMany({
    include: { category: true },
    orderBy: { category: { name: "asc" } },
  });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, phone: true },
  });

  const serviceOptions = services.map((s) => ({
    id: s.id,
    name: s.name,
    categoryName: s.category.name,
  }));

  return (
    <div style={{ padding: "2rem 1rem" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--color-gray-900)" }}>
          Welcome, {user?.name || "Pro"}! 👋
        </h1>
        <p style={{ color: "var(--color-gray-500)", fontSize: "1.05rem" }}>
          Let&apos;s set up your vendor profile in 3 easy steps.
        </p>
      </div>
      <OnboardingClient
        services={serviceOptions}
        userName={user?.name || ""}
        userPhone={user?.phone || ""}
      />
    </div>
  );
}
