import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "CUSTOMER") redirect("/dashboard");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, phone: true, address: true, createdAt: true },
  });

  if (!user) redirect("/auth/login");

  return (
    <ProfileClient
      user={{
        name: user.name || "",
        email: user.email,
        phone: user.phone || "",
        address: user.address || "",
        memberSince: user.createdAt.toISOString(),
      }}
    />
  );
}
