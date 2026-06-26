import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  try {
    const { name, slug, description, categoryId } = await req.json();
    if (!name || !slug || !categoryId) return NextResponse.json({ message: "Name, slug, and category are required" }, { status: 400 });
    const service = await prisma.service.create({ data: { name, slug, description, categoryId } });
    return NextResponse.json(service, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ message: e.message }, { status: 400 });
  }
}
