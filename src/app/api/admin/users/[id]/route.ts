import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();

  try {
    if (body.approveVendor) {
      await prisma.vendorProfile.update({
        where: { userId: id },
        data: { isApproved: true },
      });
      return NextResponse.json({ message: "Vendor approved" });
    }

    if (body.rejectVendor) {
      await prisma.vendorService.deleteMany({ where: { vendor: { userId: id } } });
      await prisma.vendorLocation.deleteMany({ where: { vendor: { userId: id } } });
      await prisma.vendorProfile.delete({ where: { userId: id } });
      await prisma.user.update({ where: { id }, data: { role: "CUSTOMER" } });
      return NextResponse.json({ message: "Vendor rejected" });
    }

    // General user update
    const userUpdate: Record<string, unknown> = {};
    if (body.name !== undefined) userUpdate.name = body.name;
    if (body.phone !== undefined) userUpdate.phone = body.phone;
    if (body.email !== undefined) userUpdate.email = body.email;
    if (body.role !== undefined) userUpdate.role = body.role;

    if (Object.keys(userUpdate).length > 0) {
      await prisma.user.update({ where: { id }, data: userUpdate });
    }

    // Vendor profile update
    if (body.vendorProfile) {
      const vp = body.vendorProfile;
      const vpUpdate: Record<string, unknown> = {};
      if (vp.businessName !== undefined) vpUpdate.businessName = vp.businessName;
      if (vp.city !== undefined) vpUpdate.city = vp.city;
      if (vp.state !== undefined) vpUpdate.state = vp.state;
      if (vp.experience !== undefined) vpUpdate.experience = vp.experience ? parseInt(vp.experience) : null;
      if (vp.description !== undefined) vpUpdate.description = vp.description;
      if (vp.address !== undefined) vpUpdate.address = vp.address;
      if (vp.isApproved !== undefined) vpUpdate.isApproved = vp.isApproved;

      if (Object.keys(vpUpdate).length > 0) {
        await prisma.vendorProfile.update({
          where: { userId: id },
          data: vpUpdate,
        });
      }
    }

    const user = await prisma.user.findUnique({
      where: { id },
      include: { vendorProfile: true },
    });
    return NextResponse.json(user);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ message: msg }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await prisma.vendorService.deleteMany({ where: { vendor: { userId: id } } });
    await prisma.vendorLocation.deleteMany({ where: { vendor: { userId: id } } });
    await prisma.vendorProfile.deleteMany({ where: { userId: id } });
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ message: "Deleted" });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ message: msg }, { status: 400 });
  }
}
