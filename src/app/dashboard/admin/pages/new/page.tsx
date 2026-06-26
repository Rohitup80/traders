import { prisma } from "@/lib/prisma";
import PageForm from "../PageForm";

export default async function NewPagePage() {
  const [services, locations] = await Promise.all([
    prisma.service.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.location.findMany({ select: { id: true, name: true, type: true }, orderBy: { name: "asc" } }),
  ]);

  return <PageForm services={services} locations={locations} />;
}
