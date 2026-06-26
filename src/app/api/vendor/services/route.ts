import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

async function getVendor() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") return null;

  return prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });
}

export async function GET() {
  const vendor = await getVendor();
  if (!vendor) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const services = await prisma.vendorService.findMany({
    where: { vendorId: vendor.id },
    include: { service: { include: { category: true } } },
  });

  return NextResponse.json(services);
}

export async function POST(req: Request) {
  try {
    const vendor = await getVendor();
    if (!vendor) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { serviceId, price } = await req.json();

    if (!serviceId || !price || price <= 0) {
      return NextResponse.json({ message: "Service and valid price are required" }, { status: 400 });
    }

    // Check if already added
    const existing = await prisma.vendorService.findUnique({
      where: { vendorId_serviceId: { vendorId: vendor.id, serviceId } },
    });

    if (existing) {
      return NextResponse.json({ message: "Service already added" }, { status: 409 });
    }

    const vendorService = await prisma.vendorService.create({
      data: { vendorId: vendor.id, serviceId, price },
    });

    return NextResponse.json({ message: "Service added", vendorService }, { status: 201 });
  } catch (error) {
    console.error("Add service error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
