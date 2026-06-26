import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import VendorSidebar from "./VendorSidebar";
import styles from "./vendor.module.css";

export default async function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") redirect("/dashboard");

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });

  // If no vendor profile exists at all, create one (edge case)
  if (!vendor) {
    await prisma.vendorProfile.create({ data: { userId: session.user.id } });
    redirect("/dashboard/vendor/onboarding");
  }

  // If profile is incomplete (no businessName), redirect to onboarding
  // But only if they're not already on the onboarding page
  const isOnboarding =
    typeof children === "object" && children !== null;

  const needsOnboarding = !vendor.businessName;

  return (
    <div className={styles.wrapper}>
      {!needsOnboarding && <VendorSidebar isApproved={vendor.isApproved} />}
      <main className={styles.content}>{children}</main>
    </div>
  );
}
