import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Professional Home Services — Plumbers, Electricians, Carpenters & More",
  description:
    "Find trusted, verified local professionals for plumbing, electrical work, carpentry, AC repair, cleaning, painting and more. Transparent pricing, 4.8★ rated. Book online today!",
  keywords: "home services, plumber, electrician, carpenter, AC repair, house cleaning, painting, local services, book online",
};

export default async function ServicesPage() {
  const categories = await prisma.category.findMany({
    include: {
      services: {
        include: {
          _count: { select: { vendors: true } },
          vendors: { take: 3, include: { vendor: { include: { user: true } } } },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  const totalVendors = await prisma.vendorProfile.count({ where: { isApproved: true } });
  const totalBookings = await prisma.booking.count({ where: { status: "COMPLETED" } });

  const icons: Record<string, string> = {
    plumbing: "🔧", electrician: "⚡", carpenter: "🔨", "ac-repair": "❄️",
    "house-cleaning": "🧹", "wall-painting": "🎨",
  };

  return (
    <>
      {/* Hero Header */}
      <section style={{ background: "linear-gradient(160deg, #f0fdf4, #dcfce7, #e0f2fe)", padding: "4rem 2rem 3rem", textAlign: "center" }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 900, letterSpacing: "-0.02em", marginBottom: "1rem", color: "var(--color-gray-900)" }}>
            Professional Home Services
          </h1>
          <p style={{ fontSize: "1.15rem", color: "var(--color-gray-600)", lineHeight: 1.7, marginBottom: "1.5rem" }}>
            From emergency plumbing to full-home painting — connect with <strong>{totalVendors}+ verified professionals</strong> who've completed <strong>{totalBookings}+ jobs</strong> with an average <strong>4.8★ rating</strong>.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="#services" style={{ padding: "0.75rem 1.75rem", background: "var(--color-primary)", color: "white", borderRadius: "9999px", fontWeight: 700, fontSize: "0.95rem", boxShadow: "0 4px 14px rgba(22,163,74,0.3)" }}>
              Browse All Services ↓
            </Link>
            <Link href="/auth/signup" style={{ padding: "0.75rem 1.75rem", background: "white", color: "var(--color-gray-800)", borderRadius: "9999px", fontWeight: 700, fontSize: "0.95rem", border: "1px solid var(--color-gray-200)" }}>
              Join as a Professional
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section style={{ background: "white", padding: "1.5rem 2rem", borderBottom: "1px solid var(--color-gray-100)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", justifyContent: "center", gap: "3rem", flexWrap: "wrap", fontSize: "0.9rem", color: "var(--color-gray-500)" }}>
          <span>✅ Background Verified</span>
          <span>⭐ 4.8 Average Rating</span>
          <span>💰 Transparent Pricing</span>
          <span>🕐 Same-Day Service</span>
        </div>
      </section>

      {/* Services by Category */}
      <section id="services" style={{ padding: "3rem 2rem", maxWidth: 1200, margin: "0 auto" }}>
        {categories.map((cat) => (
          <div key={cat.id} style={{ marginBottom: "3rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "0.5rem", color: "var(--color-gray-900)" }}>
              {cat.name}
            </h2>
            <p style={{ color: "var(--color-gray-500)", marginBottom: "1.5rem" }}>
              {cat.services.length} service{cat.services.length !== 1 ? "s" : ""} available
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1.25rem" }}>
              {cat.services.map((svc) => (
                <Link
                  key={svc.id}
                  href={`/services/${svc.slug}`}
                  style={{
                    background: "white", padding: "1.75rem", borderRadius: "1rem",
                    border: "1px solid var(--color-gray-100)", textDecoration: "none", color: "inherit",
                    boxShadow: "var(--shadow-sm)", transition: "all 0.2s", display: "flex", flexDirection: "column",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
                    <span style={{ fontSize: "2rem" }}>{icons[svc.slug] || "🛠️"}</span>
                    <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--color-gray-900)" }}>{svc.name}</h3>
                  </div>
                  <p style={{ fontSize: "0.925rem", color: "var(--color-gray-500)", lineHeight: 1.6, flex: 1, marginBottom: "1rem" }}>
                    {svc.description || "Expert service by verified professionals."}
                  </p>
                  {/* Vendor Previews */}
                  {svc.vendors.length > 0 && (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem", fontSize: "0.85rem", color: "var(--color-gray-500)" }}>
                      {svc.vendors.map((vs) => (
                        <span key={vs.id} style={{ background: "var(--color-gray-100)", padding: "0.2rem 0.5rem", borderRadius: "9999px", fontSize: "0.8rem" }}>
                          {vs.vendor.user.name?.split(" ")[0]} ⭐{vs.vendor.rating.toFixed(1)}
                        </span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.85rem", color: "var(--color-primary)", fontWeight: 600 }}>
                      {svc._count.vendors} Pro{svc._count.vendors !== 1 ? "s" : ""} available
                    </span>
                    <span style={{ fontSize: "0.9rem", color: "var(--color-primary)", fontWeight: 700 }}>Book Now →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* SEO Content Section */}
      <section style={{ padding: "3rem 2rem", background: "var(--color-gray-50)", borderTop: "1px solid var(--color-gray-100)" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "1rem" }}>Why Choose Traders for Home Services?</h2>
          <p style={{ color: "var(--color-gray-600)", lineHeight: 1.8, marginBottom: "1rem" }}>
            Traders is your one-stop marketplace for finding trusted, verified home service professionals. Whether you need an emergency plumber to fix a burst pipe, an electrician for a complete home rewiring, or a carpenter for custom furniture — we've got you covered.
          </p>
          <p style={{ color: "var(--color-gray-600)", lineHeight: 1.8, marginBottom: "1rem" }}>
            Every professional on our platform undergoes thorough background verification and is rated by real customers. Our transparent pricing means no hidden charges — you see the exact cost before you book.
          </p>

          <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.75rem", marginTop: "1.5rem" }}>Popular Services Near You</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.5rem" }}>
            {categories.flatMap((c) => c.services).map((s) => (
              <Link key={s.id} href={`/services/${s.slug}`} style={{
                padding: "0.4rem 0.875rem", background: "white", border: "1px solid var(--color-gray-200)",
                borderRadius: "9999px", fontSize: "0.85rem", color: "var(--color-gray-700)", textDecoration: "none",
                fontWeight: 500, transition: "all 0.15s",
              }}>
                {s.name}
              </Link>
            ))}
          </div>

          <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.75rem" }}>Frequently Asked Questions</h3>
          {[
            { q: "How do I book a service?", a: "Simply browse our services, select a professional, choose your date, and confirm. It's that easy!" },
            { q: "Are the professionals verified?", a: "Yes — every professional on Traders undergoes thorough background checks and identity verification before being approved." },
            { q: "What if I'm not satisfied?", a: "We have a satisfaction guarantee. If you're unhappy with the service, contact our support team for a full resolution." },
          ].map((faq, i) => (
            <div key={i} style={{ marginBottom: "1rem" }}>
              <p style={{ fontWeight: 600, color: "var(--color-gray-800)", marginBottom: "0.25rem" }}>{faq.q}</p>
              <p style={{ color: "var(--color-gray-500)", lineHeight: 1.6 }}>{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "3rem 2rem", background: "var(--color-gray-900)", textAlign: "center" }}>
        <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "white", marginBottom: "0.75rem" }}>Are You a Professional?</h2>
        <p style={{ color: "var(--color-gray-400)", marginBottom: "1.5rem", fontSize: "1.05rem" }}>Join {totalVendors}+ professionals earning on Traders. Free registration.</p>
        <Link href="/auth/signup" style={{ display: "inline-block", padding: "0.875rem 2rem", background: "white", color: "var(--color-gray-900)", borderRadius: "9999px", fontWeight: 700, fontSize: "1rem" }}>
          Register as a Pro — Free →
        </Link>
      </section>

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Home Services on Traders",
            itemListElement: categories.flatMap((c) =>
              c.services.map((s, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: s.name,
                url: `${process.env.NEXT_PUBLIC_BASE_URL}/services/${s.slug}`,
              }))
            ),
          }),
        }}
      />
    </>
  );
}
