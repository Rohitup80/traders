const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding locations...");

  // --- State ---
  const up = await prisma.location.upsert({
    where: { slug: "uttar-pradesh" },
    update: {},
    create: { name: "Uttar Pradesh", slug: "uttar-pradesh", type: "STATE" },
  });
  console.log("  ✅ State: Uttar Pradesh");

  // --- District ---
  const agra = await prisma.location.upsert({
    where: { slug: "agra" },
    update: {},
    create: { name: "Agra", slug: "agra", type: "DISTRICT", parentId: up.id },
  });
  console.log("  ✅ District: Agra");

  // --- Areas ---
  const areas = [
    "Kamla Nagar", "Bhagwan Talkies", "Dhanoli", "Shahganj",
    "Sikandra", "Bodla", "Dayal Bagh", "Tajganj", "Khandari",
    "Lohamandi", "Sadar Bazaar", "Raja Ki Mandi"
  ];

  for (const name of areas) {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    await prisma.location.upsert({
      where: { slug },
      update: {},
      create: { name, slug, type: "AREA", parentId: agra.id },
    });
    console.log(`    ✅ Area: ${name}`);
  }

  // --- Create sample LocationPage for Agra ---
  await prisma.locationPage.upsert({
    where: { locationId: agra.id },
    update: {},
    create: {
      locationId: agra.id,
      headline: "Professional Home Services in Agra",
      heroImage: "",
      eeatContent: `<div style="display:flex;gap:2rem;justify-content:center;flex-wrap:wrap;padding:1rem 0;">
        <div style="text-align:center;"><strong style="font-size:1.5rem;color:#16a34a;">100+</strong><br/><span style="font-size:0.85rem;color:#6b7280;">Verified Professionals</span></div>
        <div style="text-align:center;"><strong style="font-size:1.5rem;color:#16a34a;">500+</strong><br/><span style="font-size:0.85rem;color:#6b7280;">Jobs Completed</span></div>
        <div style="text-align:center;"><strong style="font-size:1.5rem;color:#16a34a;">4.8★</strong><br/><span style="font-size:0.85rem;color:#6b7280;">Average Rating</span></div>
        <div style="text-align:center;"><strong style="font-size:1.5rem;color:#16a34a;">24/7</strong><br/><span style="font-size:0.85rem;color:#6b7280;">Customer Support</span></div>
      </div>`,
      content: `<h2>Best Home Services in Agra</h2>
<p>Traders connects you with the best verified home service professionals across Agra district. Whether you need a plumber in Kamla Nagar, an electrician in Shahganj, or a painter in Sikandra — we've got you covered.</p>
<h3>Why Choose Traders in Agra?</h3>
<p>Every professional on our platform goes through a strict verification process. We check identity, work history, and customer reviews before approving any vendor. This means you get only the best service providers in your area.</p>
<p>Our transparent pricing ensures no hidden charges. You see the exact cost before booking, and our satisfaction guarantee means your money is protected.</p>`,
      reviewsContent: `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:1rem;">
        <div style="background:white;padding:1.25rem;border-radius:0.75rem;border:1px solid #e5e7eb;"><strong>Rajesh K.</strong> <span style="color:#f59e0b;">⭐⭐⭐⭐⭐</span><p style="color:#6b7280;margin-top:0.5rem;">"Found an excellent plumber through Traders. Fixed my kitchen sink in 30 minutes. Very professional!"</p></div>
        <div style="background:white;padding:1.25rem;border-radius:0.75rem;border:1px solid #e5e7eb;"><strong>Priya S.</strong> <span style="color:#f59e0b;">⭐⭐⭐⭐⭐</span><p style="color:#6b7280;margin-top:0.5rem;">"The electrician was on time, polite, and fixed all the wiring issues in our new flat. Highly recommended!"</p></div>
        <div style="background:white;padding:1.25rem;border-radius:0.75rem;border:1px solid #e5e7eb;"><strong>Amit V.</strong> <span style="color:#f59e0b;">⭐⭐⭐⭐</span><p style="color:#6b7280;margin-top:0.5rem;">"Great painting service for my bedroom. Fair pricing and clean work. Will use again."</p></div>
      </div>`,
      faqJson: JSON.stringify([
        { q: "How do I book a service in Agra?", a: "Simply browse our services page, select the service you need, choose a professional, and book your preferred date. You'll get instant confirmation." },
        { q: "Are professionals in Agra verified?", a: "Yes — every professional undergoes identity verification, background checks, and skill assessment before being approved on our platform." },
        { q: "What areas in Agra do you cover?", a: "We cover all major areas including Kamla Nagar, Shahganj, Sikandra, Bodla, Dayal Bagh, Tajganj, Khandari, Lohamandi, and more." },
        { q: "What if I'm not satisfied with the service?", a: "We have a satisfaction guarantee. Contact our support team within 24 hours and we'll resolve the issue or provide a full refund." },
      ]),
      metaTitle: "Best Home Services in Agra – Plumbers, Electricians, Carpenters | Traders",
      metaDescription: "Find trusted, verified home service professionals in Agra. Book plumbers, electricians, carpenters, painters, and more with transparent pricing and 4.8★ ratings.",
      keywords: "home services agra, plumber agra, electrician agra, carpenter agra, home repair agra",
      isPublished: true,
    },
  });
  console.log("  ✅ LocationPage: Agra");

  // --- Create sample LocationPage for Kamla Nagar ---
  const kamlaNagar = await prisma.location.findUnique({ where: { slug: "kamla-nagar" } });
  if (kamlaNagar) {
    await prisma.locationPage.upsert({
      where: { locationId: kamlaNagar.id },
      update: {},
      create: {
        locationId: kamlaNagar.id,
        headline: "Home Services in Kamla Nagar, Agra",
        eeatContent: `<div style="display:flex;gap:2rem;justify-content:center;flex-wrap:wrap;padding:1rem 0;">
          <span style="font-size:0.9rem;color:#6b7280;">✅ Verified Pros</span>
          <span style="font-size:0.9rem;color:#6b7280;">⭐ 4.9 Rating</span>
          <span style="font-size:0.9rem;color:#6b7280;">💰 Fair Pricing</span>
          <span style="font-size:0.9rem;color:#6b7280;">🕐 Same Day</span>
        </div>`,
        content: `<h2>Trusted Professionals in Kamla Nagar</h2>
<p>Looking for reliable home service professionals in Kamla Nagar, Agra? Traders connects you with background-verified plumbers, electricians, carpenters, and more — right in your neighborhood.</p>
<p>Kamla Nagar residents trust us for quick, affordable, and professional service. Whether it's a leaking pipe, faulty wiring, or a complete home renovation — we've got the right professionals for every job.</p>`,
        faqJson: JSON.stringify([
          { q: "Which services are available in Kamla Nagar?", a: "We offer plumbing, electrical work, carpentry, painting, AC repair, house cleaning, and more in Kamla Nagar." },
          { q: "How fast can I get service in Kamla Nagar?", a: "Most professionals can reach you within 30-60 minutes for urgent requests. Regular bookings can be scheduled for any date." },
        ]),
        metaTitle: "Home Services in Kamla Nagar, Agra – Plumber, Electrician | Traders",
        metaDescription: "Find verified plumbers, electricians, and carpenters in Kamla Nagar, Agra. Same-day service with transparent pricing.",
        keywords: "services kamla nagar, plumber kamla nagar agra, electrician kamla nagar",
        isPublished: true,
      },
    });
    console.log("  ✅ LocationPage: Kamla Nagar");
  }

  console.log("\n✅ Location seeding complete!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
