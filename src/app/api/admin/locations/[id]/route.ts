import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const location = await prisma.location.findUnique({
    where: { id },
    include: {
      parent: true,
      children: { orderBy: { name: "asc" } },
      locationPage: true,
    },
  });
  if (!location) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(location);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();

  try {
    const update: Record<string, unknown> = {};
    if (body.name !== undefined) update.name = body.name;
    if (body.slug !== undefined) update.slug = body.slug;
    if (body.isActive !== undefined) update.isActive = body.isActive;

    const location = await prisma.location.update({ where: { id }, data: update });
    return NextResponse.json(location);
  } catch (e: unknown) {
    return NextResponse.json({ message: e instanceof Error ? e.message : "Error" }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  try {
    // Delete all children recursively
    const children = await prisma.location.findMany({ where: { parentId: id } });
    for (const child of children) {
      // Delete grandchildren
      const grandchildren = await prisma.location.findMany({ where: { parentId: child.id } });
      for (const gc of grandchildren) {
        await prisma.locationPage.deleteMany({ where: { locationId: gc.id } });
        await prisma.vendorLocation.deleteMany({ where: { locationId: gc.id } });
        await prisma.location.delete({ where: { id: gc.id } });
      }
      await prisma.locationPage.deleteMany({ where: { locationId: child.id } });
      await prisma.vendorLocation.deleteMany({ where: { locationId: child.id } });
      await prisma.location.delete({ where: { id: child.id } });
    }

    await prisma.locationPage.deleteMany({ where: { locationId: id } });
    await prisma.vendorLocation.deleteMany({ where: { locationId: id } });
    await prisma.location.delete({ where: { id } });

    return NextResponse.json({ message: "Deleted" });
  } catch (e: unknown) {
    return NextResponse.json({ message: e instanceof Error ? e.message : "Error" }, { status: 400 });
  }
}
