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
  const page = await prisma.locationPage.findUnique({ where: { locationId: id } });
  return NextResponse.json(page);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();

  try {
    const data = {
      headline: body.headline,
      heroImage: body.heroImage || null,
      eeatContent: body.eeatContent || null,
      content: body.content || null,
      reviewsContent: body.reviewsContent || null,
      faqJson: body.faqJson || null,
      metaTitle: body.metaTitle || null,
      metaDescription: body.metaDescription || null,
      keywords: body.keywords || null,
      canonicalUrl: body.canonicalUrl || null,
      schemaJson: body.schemaJson || null,
      isPublished: body.isPublished ?? true,
    };

    const page = await prisma.locationPage.upsert({
      where: { locationId: id },
      update: data,
      create: { locationId: id, ...data },
    });

    return NextResponse.json({ message: "Page saved", page });
  } catch (e: unknown) {
    return NextResponse.json({ message: e instanceof Error ? e.message : "Error" }, { status: 400 });
  }
}
