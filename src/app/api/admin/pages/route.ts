import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const pages = await prisma.page.findMany({ orderBy: { updatedAt: "desc" } });
  return NextResponse.json(pages);
}

function sanitizePageData(body: Record<string, unknown>) {
  return {
    title: body.title as string,
    slug: body.slug as string,
    content: body.content as string,
    featuredImage: (body.featuredImage as string) || null,
    sidebarCta: (body.sidebarCta as string) || null,
    faqJson: (body.faqJson as string) || null,
    serviceId: (body.serviceId as string) || null,
    locationId: (body.locationId as string) || null,
    metaTitle: (body.metaTitle as string) || null,
    metaDescription: (body.metaDescription as string) || null,
    keywords: (body.keywords as string) || null,
    canonicalUrl: (body.canonicalUrl as string) || null,
    schemaJson: (body.schemaJson as string) || null,
    isPublished: body.isPublished as boolean,
  };
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const page = await prisma.page.create({ data: sanitizePageData(body) });
    return NextResponse.json(page, { status: 201 });
  } catch (e: unknown) {
    return NextResponse.json({ message: e instanceof Error ? e.message : "Error" }, { status: 400 });
  }
}
