import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
    include: { user: { select: { name: true, email: true, phone: true } } },
  });

  if (!vendor) {
    return NextResponse.json({ message: "Vendor profile not found" }, { status: 404 });
  }

  return NextResponse.json(vendor);
}

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "VENDOR") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { businessName, description, city, state, experience, phone, address } = body;

    // Update user phone
    if (phone !== undefined) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { phone },
      });
    }

    // Update vendor profile
    const vendor = await prisma.vendorProfile.update({
      where: { userId: session.user.id },
      data: {
        businessName: businessName || undefined,
        description: description || null,
        city: city || undefined,
        state: state || null,
        experience: experience || null,
        address: address || null,
      },
    });

    return NextResponse.json({ message: "Profile updated", vendor });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
