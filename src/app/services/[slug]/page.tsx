import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FaqAccordion from "@/components/FaqAccordion";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service) return { title: "Service Not Found" };

  return {
    title: service.metaTitle || `${service.name} Professionals — Verified & Rated | Traders`,
    description: service.metaDescription || service.description || `Hire the best ${service.name} professionals in your area.`,
    keywords: service.keywords || undefined,
    alternates: { canonical: service.canonicalUrl || `/services/${service.slug}` },
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const service = await prisma.service.findUnique({
    where: { slug },
    include: {
      category: true,
      vendors: {
        where: { vendor: { isApproved: true } },
        include: { vendor: { include: { user: { select: { name: true } } } } },
        orderBy: { price: "asc" },
      },
    },
  });

  if (!service) notFound();

  const faqs: { q: string; a: string }[] = (() => { try { return JSON.parse(service.faqJson || "[]"); } catch { return []; } })();
  const hasContent = !!(service.content || service.reviewsContent || faqs.length > 0);

  // JSON-LD Schema
  const schemaJson = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: service.name,
    description: service.description,
    provider: service.vendors.map((v) => ({
      "@type": "LocalBusiness",
      name: v.vendor.user.name || v.vendor.businessName || "Pro",
      priceRange: `₹${v.price}`,
    })),
  };

  return (
    <main style={{ minHeight: "100vh", background: "#f9fafb" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJson) }} />

      {/* Hero */}
      <section
        style={{
          position: "relative", padding: "4rem 2rem 3rem", textAlign: "center",
          background: service.heroImage
            ? `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.4)), url(${service.heroImage}) center/cover`
            : "linear-gradient(160deg, #f0fdf4, #dcfce7, #e0f2fe)",
          color: service.heroImage ? "white" : "inherit",
        }}
      >
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          {/* Breadcrumbs */}
          <div style={{ marginBottom: "1rem", fontSize: "0.85rem", opacity: 0.8 }}>
            <Link href="/" style={{ color: "inherit", textDecoration: "none" }}>Home</Link>
            <span> › </span>
            <Link href="/services" style={{ color: "inherit", textDecoration: "none" }}>Services</Link>
            <span> › </span>
            <Link href={`/services/${service.category.slug}`} style={{ color: "inherit", textDecoration: "none" }}>{service.category.name}</Link>
            <span> › </span>
            <span>{service.name}</span>
          </div>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 900, marginBottom: "0.75rem", letterSpacing: "-0.02em" }}>
            {service.name} Professionals
          </h1>
          <p style={{ fontSize: "1.15rem", lineHeight: 1.7, maxWidth: 600, margin: "0 auto 1.5rem", opacity: 0.9 }}>
            {service.description || `Find verified ${service.name} professionals near you. Transparent pricing, 4.8★ average rating.`}
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <a href="#vendors" style={{ padding: "0.75rem 1.75rem", background: "#16a34a", color: "white", borderRadius: "9999px", fontWeight: 700, fontSize: "0.95rem", boxShadow: "0 4px 14px rgba(22,163,74,0.3)", textDecoration: "none" }}>
              View {service.vendors.length} Pro{service.vendors.length !== 1 ? "s" : ""} ↓
            </a>
            <Link href="/auth/signup" style={{ padding: "0.75rem 1.75rem", background: "rgba(255,255,255,0.15)", color: service.heroImage ? "white" : "#374151", borderRadius: "9999px", fontWeight: 700, fontSize: "0.95rem", border: "1px solid rgba(255,255,255,0.3)", backdropFilter: "blur(4px)" }}>
              Join as a Professional
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section style={{ background: "white", padding: "1.25rem 2rem", borderBottom: "1px solid #f3f4f6" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "flex", justifyContent: "center", gap: "3rem", flexWrap: "wrap", fontSize: "0.9rem", color: "#6b7280" }}>
          <span>✅ Background Verified</span><span>⭐ 4.8 Average Rating</span>
          <span>💰 Transparent Pricing</span><span>🕐 Same-Day Service</span>
        </div>
      </section>

      {/* Vendors */}
      <section id="vendors" style={{ padding: "3rem 2rem", maxWidth: 1200, margin: "0 auto" }}>
        <h2 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "1.5rem", color: "#111827" }}>
          {service.name} Professionals ({service.vendors.length})
        </h2>
        {service.vendors.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", background: "white", borderRadius: "1rem", border: "1px solid #f3f4f6" }}>
            <p style={{ color: "#6b7280", fontSize: "1.1rem" }}>No professionals available yet.</p>
            <Link href="/auth/signup" style={{ display: "inline-block", marginTop: "1rem", padding: "0.75rem 1.5rem", background: "#16a34a", color: "white", borderRadius: "9999px", fontWeight: 700 }}>
              Register as a {service.name} Pro →
            </Link>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.25rem" }}>
            {service.vendors.map((vs) => (
              <div key={vs.id} style={{ background: "white", padding: "1.5rem", borderRadius: "1rem", border: "1px solid #f3f4f6", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "0.75rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#111827" }}>{vs.vendor.businessName || vs.vendor.user.name || "Pro"}</h3>
                    {vs.vendor.city && <p style={{ fontSize: "0.85rem", color: "#6b7280" }}>📍 {vs.vendor.city}{vs.vendor.state ? `, ${vs.vendor.state}` : ""}</p>}
                  </div>
                  <span style={{ fontSize: "0.9rem", color: "#f59e0b", fontWeight: 600 }}>⭐ {vs.vendor.rating.toFixed(1)}</span>
                </div>
                {vs.vendor.experience && <p style={{ fontSize: "0.85rem", color: "#6b7280", marginBottom: "0.5rem" }}>{vs.vendor.experience} years experience</p>}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem" }}>
                  <span style={{ fontSize: "1.1rem", fontWeight: 700, color: "#16a34a" }}>₹{vs.price}</span>
                  <Link href={`/book/${vs.id}`} style={{ padding: "0.5rem 1.25rem", background: "#16a34a", color: "white", borderRadius: "9999px", fontWeight: 600, fontSize: "0.9rem", textDecoration: "none" }}>
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CMS Content */}
      {hasContent && (
        <section style={{ padding: "0 2rem 3rem", maxWidth: 900, margin: "0 auto" }}>
          {service.content && (
            <div style={{ background: "white", padding: "2.5rem", borderRadius: "1rem", border: "1px solid #f3f4f6", marginBottom: "2rem" }}>
              <div dangerouslySetInnerHTML={{ __html: service.content }} style={{ fontSize: "1.05rem", lineHeight: 1.8, color: "#374151" }} />
            </div>
          )}

          {service.reviewsContent && (
            <div style={{ background: "white", padding: "2.5rem", borderRadius: "1rem", border: "1px solid #f3f4f6", marginBottom: "2rem" }}>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "1rem", color: "#111827" }}>⭐ What Customers Say</h2>
              <div dangerouslySetInnerHTML={{ __html: service.reviewsContent }} />
            </div>
          )}

          <FaqAccordion faqs={faqs} />
        </section>
      )}

      {/* CTA */}
      <section style={{ padding: "3rem 2rem", background: "#111827", textAlign: "center" }}>
        <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "white", marginBottom: "0.75rem" }}>Are You a {service.name} Professional?</h2>
        <p style={{ color: "#9ca3af", marginBottom: "1.5rem", fontSize: "1.05rem" }}>Join verified professionals earning on Traders. Free registration.</p>
        <Link href="/auth/signup" style={{ display: "inline-block", padding: "0.875rem 2rem", background: "white", color: "#111827", borderRadius: "9999px", fontWeight: 700, fontSize: "1rem" }}>
          Register as a Pro — Free →
        </Link>
      </section>

      {/* FAQ Schema */}
      {faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }) }} />
      )}
    </main>
  );
}
