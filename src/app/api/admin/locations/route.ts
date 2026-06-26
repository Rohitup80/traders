import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function GET() {
  const locations = await prisma.location.findMany({
    where: { parentId: null },
    include: {
      children: {
        include: {
          children: {
            include: { locationPage: { select: { id: true, isPublished: true } } },
            orderBy: { name: "asc" },
          },
          locationPage: { select: { id: true, isPublished: true } },
        },
        orderBy: { name: "asc" },
      },
      locationPage: { select: { id: true, isPublished: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(locations);
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const { name, slug, type, parentId } = await req.json();

    if (!name || !slug || !type) {
      return NextResponse.json({ message: "Name, slug, and type are required" }, { status: 400 });
    }

    const location = await prisma.location.create({
      data: { name, slug, type, parentId: parentId || null },
    });

    return NextResponse.json(location, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Error";
    if (msg.includes("Unique constraint")) {
      return NextResponse.json({ message: "A location with this slug already exists" }, { status: 409 });
    }
    return NextResponse.json({ message: msg }, { status: 400 });
  }
}
