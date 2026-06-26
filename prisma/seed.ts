import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // 1. Create Admin
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@traders.com" },
    update: {},
    create: {
      email: "admin@traders.com",
      password: adminPassword,
      name: "Admin User",
      role: "ADMIN",
    },
  });
  console.log("✅ Admin created:", admin.email);

  // 2. Create Customers
  const customerPassword = await bcrypt.hash("customer123", 10);
  const customer = await prisma.user.upsert({
    where: { email: "rahul@example.com" },
    update: {},
    create: {
      email: "rahul@example.com",
      password: customerPassword,
      name: "Rahul Sharma",
      role: "CUSTOMER",
    },
  });
  console.log("✅ Customer created:", customer.email);

  // 3. Create Categories
  const categories = [
    { name: "Home Repair", slug: "home-repair" },
    { name: "Electrical", slug: "electrical" },
    { name: "Cleaning", slug: "cleaning" },
    { name: "Painting", slug: "painting" },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log("✅ Categories created");

  const homeRepair = await prisma.category.findUnique({ where: { slug: "home-repair" } });
  const electrical = await prisma.category.findUnique({ where: { slug: "electrical" } });
  const cleaning = await prisma.category.findUnique({ where: { slug: "cleaning" } });
  const painting = await prisma.category.findUnique({ where: { slug: "painting" } });

  // 4. Create Services
  const services = [
    { name: "Plumbing", slug: "plumbing", description: "Expert plumbing services — leak fixing, pipe installation, bathroom fitting, and more.", categoryId: homeRepair!.id },
    { name: "Electrician", slug: "electrician", description: "Certified electricians for wiring, switch repairs, fan installation, and electrical safety inspections.", categoryId: electrical!.id },
    { name: "Carpenter", slug: "carpenter", description: "Custom furniture, door repairs, modular kitchen fitting, and woodwork craftsmanship.", categoryId: homeRepair!.id },
    { name: "AC Repair", slug: "ac-repair", description: "AC servicing, gas refilling, installation, and annual maintenance contracts.", categoryId: electrical!.id },
    { name: "House Cleaning", slug: "house-cleaning", description: "Deep cleaning, regular home cleaning, kitchen and bathroom scrubbing.", categoryId: cleaning!.id },
    { name: "Wall Painting", slug: "wall-painting", description: "Interior and exterior painting, texture painting, and waterproofing.", categoryId: painting!.id },
  ];

  for (const svc of services) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {},
      create: svc,
    });
  }
  console.log("✅ Services created");

  // 5. Create Vendors
  const vendorsData = [
    { email: "amit@vendor.com", name: "Amit Kumar", phone: "9876543210", rating: 4.7 },
    { email: "priya@vendor.com", name: "Priya Singh", phone: "9876543211", rating: 4.9 },
    { email: "ravi@vendor.com", name: "Ravi Verma", phone: "9876543212", rating: 4.5 },
  ];
  const vendorPassword = await bcrypt.hash("vendor123", 10);

  const vendorProfiles = [];
  for (const v of vendorsData) {
    const user = await prisma.user.upsert({
      where: { email: v.email },
      update: {},
      create: {
        email: v.email,
        password: vendorPassword,
        name: v.name,
        phone: v.phone,
        role: "VENDOR",
      },
    });
    const profile = await prisma.vendorProfile.upsert({
      where: { userId: user.id },
      update: { rating: v.rating, isApproved: true },
      create: {
        userId: user.id,
        address: "Gurgaon, Haryana",
        rating: v.rating,
        isApproved: true,
      },
    });
    vendorProfiles.push(profile);
  }
  console.log("✅ Vendors created");

  // 6. Assign services to vendors with pricing
  const plumbing = await prisma.service.findUnique({ where: { slug: "plumbing" } });
  const electrician = await prisma.service.findUnique({ where: { slug: "electrician" } });
  const carpenter = await prisma.service.findUnique({ where: { slug: "carpenter" } });
  const acRepair = await prisma.service.findUnique({ where: { slug: "ac-repair" } });
  const houseCleaning = await prisma.service.findUnique({ where: { slug: "house-cleaning" } });
  const wallPainting = await prisma.service.findUnique({ where: { slug: "wall-painting" } });

  const vendorServicePairs = [
    { vendorId: vendorProfiles[0].id, serviceId: plumbing!.id, price: 499 },
    { vendorId: vendorProfiles[0].id, serviceId: carpenter!.id, price: 799 },
    { vendorId: vendorProfiles[1].id, serviceId: electrician!.id, price: 399 },
    { vendorId: vendorProfiles[1].id, serviceId: acRepair!.id, price: 699 },
    { vendorId: vendorProfiles[2].id, serviceId: houseCleaning!.id, price: 999 },
    { vendorId: vendorProfiles[2].id, serviceId: wallPainting!.id, price: 1499 },
    { vendorId: vendorProfiles[0].id, serviceId: electrician!.id, price: 449 },
    { vendorId: vendorProfiles[1].id, serviceId: plumbing!.id, price: 549 },
  ];

  for (const vs of vendorServicePairs) {
    await prisma.vendorService.upsert({
      where: { vendorId_serviceId: { vendorId: vs.vendorId, serviceId: vs.serviceId } },
      update: { price: vs.price },
      create: vs,
    });
  }
  console.log("✅ Vendor-Service assignments created");

  // 7. Create CMS Pages
  await prisma.page.upsert({
    where: { slug: "plumber-in-gurgaon" },
    update: {},
    create: {
      title: "Best Plumber in Gurgaon",
      slug: "plumber-in-gurgaon",
      content: `<h2>Looking for a Plumber in Gurgaon?</h2><p>Traders connects you with the most trusted plumbing professionals in Gurgaon. Whether you have a leaking tap, a clogged drain, or need a full bathroom renovation, our verified plumbers are here to help.</p><h3>Why Choose Us?</h3><ul><li>Verified and background-checked plumbers</li><li>Transparent pricing — no hidden charges</li><li>Same-day service available</li><li>Rated 4.8★ by 500+ happy customers</li></ul><p><a href="/services/plumbing">Book a plumber now →</a></p>`,
      metaTitle: "Best Plumber in Gurgaon | Traders",
      metaDescription: "Find the best plumber in Gurgaon. Verified professionals, transparent pricing, same-day service. Book now!",
      keywords: "plumber in gurgaon, plumbing services gurgaon, best plumber gurgaon",
      canonicalUrl: "/plumber-in-gurgaon",
      schemaJson: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": "Traders Plumbing Services",
        "address": { "@type": "PostalAddress", "addressLocality": "Gurgaon", "addressRegion": "Haryana" },
        "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.8", "reviewCount": "500" }
      }),
      isPublished: true,
    },
  });

  await prisma.page.upsert({
    where: { slug: "electrician-in-gurgaon" },
    update: {},
    create: {
      title: "Top Electricians in Gurgaon",
      slug: "electrician-in-gurgaon",
      content: `<h2>Need an Electrician in Gurgaon?</h2><p>Our certified electricians handle everything from wiring repairs and switch installations to full-house rewiring projects. Safe, certified, and affordable.</p><h3>Services Include</h3><ul><li>MCB & switchboard installation</li><li>Fan and light installation</li><li>Electrical safety inspection</li><li>Emergency electrical repairs</li></ul><p><a href="/services/electrician">Hire an electrician now →</a></p>`,
      metaTitle: "Top Electricians in Gurgaon | Traders",
      metaDescription: "Hire certified electricians in Gurgaon. Wiring, switch repairs, fan installation, and more. Book today!",
      keywords: "electrician in gurgaon, electrical services, best electrician gurgaon",
      isPublished: true,
    },
  });
  console.log("✅ CMS Pages created");

  // 8. Create Blog Posts
  await prisma.blog.upsert({
    where: { slug: "how-to-fix-a-leaking-tap" },
    update: {},
    create: {
      title: "How to Fix a Leaking Tap: A Complete Guide",
      slug: "how-to-fix-a-leaking-tap",
      content: `<p>A leaking tap is one of the most common household problems. Left unchecked, it can waste thousands of litres of water per year and increase your water bill significantly.</p><h2>Step 1: Turn Off the Water Supply</h2><p>Before you start, locate the main water valve and turn it off. This prevents any flooding while you work.</p><h2>Step 2: Remove the Tap Handle</h2><p>Use a screwdriver to remove the decorative cap on the handle, then unscrew the handle itself.</p><h2>Step 3: Replace the Washer</h2><p>The most common cause of leaks is a worn-out washer. Remove the old one and replace it with a new washer of the same size.</p><h2>Step 4: Reassemble and Test</h2><p>Put everything back together and turn on the water supply. Check for leaks.</p><h3>When to Call a Professional</h3><p>If you're not comfortable doing this yourself, or if the leak persists after replacing the washer, it's time to call a professional plumber. <a href="/services/plumbing">Book a plumber on Traders →</a></p>`,
      author: "Traders Team",
      metaTitle: "How to Fix a Leaking Tap – DIY Guide | Traders Blog",
      metaDescription: "Learn how to fix a leaking tap yourself with this simple step-by-step guide. Save water and money!",
      isPublished: true,
    },
  });

  await prisma.blog.upsert({
    where: { slug: "5-signs-you-need-an-electrician" },
    update: {},
    create: {
      title: "5 Warning Signs You Need an Electrician Immediately",
      slug: "5-signs-you-need-an-electrician",
      content: `<p>Electrical problems are not just inconvenient — they can be genuinely dangerous. Here are five warning signs you should never ignore.</p><h2>1. Flickering Lights</h2><p>Occasional flickering might be a loose bulb, but frequent flickering across multiple rooms indicates a wiring problem.</p><h2>2. Burning Smell</h2><p>If you ever smell burning near an outlet or switch, <strong>turn off the breaker immediately</strong> and call an electrician.</p><h2>3. Frequent Circuit Breaker Trips</h2><p>A breaker that trips regularly is telling you the circuit is overloaded or there's a fault in the wiring.</p><h2>4. Warm or Discoloured Outlets</h2><p>Outlets that feel warm to the touch or show discolouration are a fire hazard. Don't use them and get them inspected.</p><h2>5. Buzzing Sounds</h2><p>Buzzing from outlets or switches usually means loose wiring connections. This needs immediate professional attention.</p><p><a href="/services/electrician">Book a certified electrician on Traders →</a></p>`,
      author: "Traders Team",
      metaTitle: "5 Signs You Need an Electrician | Traders Blog",
      metaDescription: "Don't ignore these 5 electrical warning signs. Learn when to call a professional electrician.",
      isPublished: true,
    },
  });
  console.log("✅ Blog posts created");

  // 9. Create a Setting for demo
  await prisma.setting.upsert({
    where: { key: "SITE_NAME" },
    update: {},
    create: { key: "SITE_NAME", value: "Traders" },
  });
  console.log("✅ Settings created");

  console.log("\n🎉 Database seeded successfully!");
  console.log("\n📋 Login Credentials:");
  console.log("   Admin:    admin@traders.com / admin123");
  console.log("   Customer: rahul@example.com / customer123");
  console.log("   Vendor:   amit@vendor.com / vendor123");
  console.log("   Vendor:   priya@vendor.com / vendor123");
  console.log("   Vendor:   ravi@vendor.com / vendor123");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
