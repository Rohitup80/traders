import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "VENDOR") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      businessName,
      description,
      city,
      state,
      experience,
      phone,
      address,
      services,
    } = body;

    if (!businessName || !city) {
      return NextResponse.json(
        { message: "Business name and city are required" },
        { status: 400 }
      );
    }

    if (!services || services.length === 0) {
      return NextResponse.json(
        { message: "Please select at least one service" },
        { status: 400 }
      );
    }

    // Update user phone if provided
    if (phone) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { phone },
      });
    }

    // Update vendor profile
    const vendor = await prisma.vendorProfile.update({
      where: { userId: session.user.id },
      data: {
        businessName,
        description: description || null,
        city,
        state: state || null,
        experience: experience || null,
        address: address || null,
      },
    });

    // Create vendor services (upsert to avoid duplicates)
    for (const svc of services) {
      await prisma.vendorService.upsert({
        where: {
          vendorId_serviceId: {
            vendorId: vendor.id,
            serviceId: svc.serviceId,
          },
        },
        update: { price: svc.price },
        create: {
          vendorId: vendor.id,
          serviceId: svc.serviceId,
          price: svc.price,
        },
      });
    }

    return NextResponse.json(
      { message: "Onboarding complete! Your profile is pending admin approval." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
