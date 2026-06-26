import { prisma } from "@/lib/prisma";

export default async function AdSlot({ placement }: { placement: string }) {
  const ad = await prisma.ad.findFirst({
    where: {
      placement,
      isEnabled: true,
      OR: [
        { startDate: null, endDate: null },
        { startDate: { lte: new Date() }, endDate: { gte: new Date() } }
      ]
    }
  });

  if (!ad) return null;

  return (
    <div 
      className="ad-container"
      style={{ margin: "2rem 0", textAlign: "center" }}
      dangerouslySetInnerHTML={{ __html: ad.htmlCode }} 
    />
  );
}
