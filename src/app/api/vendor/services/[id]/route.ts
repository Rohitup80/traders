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

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const vendor = await getVendor();
    if (!vendor) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const { price } = await req.json();

    if (!price || price <= 0) {
      return NextResponse.json({ message: "Valid price is required" }, { status: 400 });
    }

    // Verify ownership
    const vendorService = await prisma.vendorService.findFirst({
      where: { id, vendorId: vendor.id },
    });

    if (!vendorService) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 });
    }

    const updated = await prisma.vendorService.update({
      where: { id },
      data: { price },
    });

    return NextResponse.json({ message: "Price updated", vendorService: updated });
  } catch (error) {
    console.error("Update service error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const vendor = await getVendor();
    if (!vendor) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { id } = await params;

    // Verify ownership
    const vendorService = await prisma.vendorService.findFirst({
      where: { id, vendorId: vendor.id },
    });

    if (!vendorService) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 });
    }

    await prisma.vendorService.delete({ where: { id } });

    return NextResponse.json({ message: "Service removed" });
  } catch (error) {
    console.error("Delete service error:", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
