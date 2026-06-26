import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") redirect("/dashboard");

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!vendor || !vendor.businessName) redirect("/dashboard/vendor/onboarding");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { phone: true },
  });

  return (
    <ProfileClient
      profile={{
        businessName: vendor.businessName || "",
        description: vendor.description || "",
        city: vendor.city || "",
        state: vendor.state || "",
        experience: vendor.experience,
        phone: user?.phone || "",
        address: vendor.address || "",
        isApproved: vendor.isApproved,
        rating: vendor.rating,
      }}
    />
  );
}
