const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // Find the Agra district
  const agra = await prisma.location.findUnique({ where: { slug: "agra" } });
  if (!agra) { console.log("Agra district not found!"); return; }

  // Update the page slug and link to Agra district
  const result = await prisma.page.updateMany({
    where: { slug: "plumber-in-kamla-nagar-agra" },
    data: { slug: "plumber-in-kamla-nagar", locationId: agra.id },
  });
  console.log(`Updated ${result.count} page(s): slug -> plumber-in-kamla-nagar, locationId -> ${agra.id}`);

  // Verify
  const page = await prisma.page.findUnique({ where: { slug: "plumber-in-kamla-nagar" } });
  if (page) {
    console.log(`✅ Page found: "${page.title}" at /agra/plumber-in-kamla-nagar`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
