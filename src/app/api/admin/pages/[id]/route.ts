import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const body = await req.json();
    const data = {
      title: body.title, slug: body.slug, content: body.content,
      featuredImage: body.featuredImage || null, sidebarCta: body.sidebarCta || null,
      faqJson: body.faqJson || null, serviceId: body.serviceId || null,
      locationId: body.locationId || null, metaTitle: body.metaTitle || null,
      metaDescription: body.metaDescription || null, keywords: body.keywords || null,
      canonicalUrl: body.canonicalUrl || null, schemaJson: body.schemaJson || null,
      isPublished: body.isPublished,
    };
    const page = await prisma.page.update({ where: { id }, data });
    return NextResponse.json(page);
  } catch (e: unknown) {
    return NextResponse.json({ message: e instanceof Error ? e.message : "Error" }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await prisma.page.delete({ where: { id } });
  return NextResponse.json({ message: "Deleted" });
}
