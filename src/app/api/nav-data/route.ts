import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [categories, locations] = await Promise.all([
    prisma.category.findMany({
      include: {
        services: { select: { id: true, name: true, slug: true }, orderBy: { name: "asc" } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.location.findMany({
      where: { type: "STATE", isActive: true },
      include: {
        children: {
          where: { isActive: true },
          select: { id: true, name: true, slug: true, type: true },
          orderBy: { name: "asc" },
          take: 8,
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return NextResponse.json({
    categories: categories.map((c) => ({
      id: c.id, name: c.name, slug: c.slug,
      services: c.services,
    })),
    locations: locations.map((l) => ({
      id: l.id, name: l.name, slug: l.slug, type: l.type,
      children: l.children,
    })),
  });
}
