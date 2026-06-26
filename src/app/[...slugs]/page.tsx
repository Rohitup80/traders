import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import type { Metadata } from "next";
import pageStyles from "./dynamic-page.module.css";
import locStyles from "./location-page.module.css";
import FaqAccordion from "./FaqAccordion";
import PageSidebar from "./PageSidebar";

// ─── Helper: resolve slugs to either CMS page or location ───
async function resolveRoute(slugs: string[]) {
  // 1 slug → STATE location OR flat CMS page
  if (slugs.length === 1) {
    const loc = await prisma.location.findUnique({
      where: { slug: slugs[0] },
      include: {
        locationPage: true,
        children: { where: { isActive: true }, include: { _count: { select: { children: true } } }, orderBy: { name: "asc" } },
      },
    });
    if (loc && loc.type === "STATE") return { type: "STATE" as const, location: loc };

    const page = await prisma.page.findUnique({
      where: { slug: slugs[0] },
      include: {
        service: { include: { vendors: { where: { vendor: { isApproved: true } }, include: { vendor: { include: { user: { select: { name: true } } } } }, take: 6 } } },
        location: true,
      },
    });
    if (page && page.isPublished) return { type: "PAGE" as const, page };
    return null;
  }

  // 2 slugs → DISTRICT location (/uttar-pradesh/agra) OR district-scoped CMS page (/agra/plumber-in-kamla-nagar)
  if (slugs.length === 2) {
    // Try as state/district location first
    const loc = await prisma.location.findUnique({
      where: { slug: slugs[1] },
      include: {
        locationPage: true, parent: true,
        children: { where: { isActive: true }, include: { _count: { select: { vendorLocations: true } } }, orderBy: { name: "asc" } },
      },
    });
    if (loc && loc.type === "DISTRICT" && loc.parent?.slug === slugs[0]) return { type: "DISTRICT" as const, location: loc, stateSlug: slugs[0] };

    // Try as district-scoped CMS page: /agra/plumber-in-kamla-nagar
    // slugs[0] = district slug, slugs[1] = page slug
    const district = await prisma.location.findUnique({ where: { slug: slugs[0] } });
    if (district && district.type === "DISTRICT") {
      const page = await prisma.page.findFirst({
        where: { slug: slugs[1], locationId: district.id, isPublished: true },
        include: {
          service: { include: { vendors: { where: { vendor: { isApproved: true } }, include: { vendor: { include: { user: { select: { name: true } } } } }, take: 6 } } },
          location: true,
        },
      });
      if (page) return { type: "PAGE" as const, page };
    }
    return null;
  }

  // 3 slugs → AREA location (/state/district/area) OR state/district-scoped CMS page (/uttar-pradesh/agra/plumber-in-kamla-nagar)
  if (slugs.length === 3) {
    // Try as state/district/area location first
    const loc = await prisma.location.findUnique({
      where: { slug: slugs[2] },
      include: {
        locationPage: true, parent: { include: { parent: true } },
        vendorLocations: { include: { vendor: { include: { user: { select: { name: true, email: true } }, services: { include: { service: true } } } } } },
      },
    });
    if (loc && loc.type === "AREA" && loc.parent?.slug === slugs[1] && loc.parent?.parent?.slug === slugs[0])
      return { type: "AREA" as const, location: loc, districtSlug: slugs[1], stateSlug: slugs[0] };

    // Try as state/district-scoped CMS page: /uttar-pradesh/agra/plumber-in-kamla-nagar
    const district = await prisma.location.findUnique({
      where: { slug: slugs[1] },
      include: { parent: true },
    });
    if (district && district.type === "DISTRICT" && district.parent?.slug === slugs[0]) {
      const page = await prisma.page.findFirst({
        where: { slug: slugs[2], locationId: district.id, isPublished: true },
        include: {
          service: { include: { vendors: { where: { vendor: { isApproved: true } }, include: { vendor: { include: { user: { select: { name: true } } } } }, take: 6 } } },
          location: true,
        },
      });
      if (page) return { type: "PAGE" as const, page };
    }
    return null;
  }

  return null;
}


export async function generateMetadata({ params }: { params: Promise<{ slugs: string[] }> }): Promise<Metadata> {
  const { slugs } = await params;
  const resolved = await resolveRoute(slugs);
  if (!resolved) return { title: "Page Not Found" };

  if (resolved.type === "PAGE") {
    const p = resolved.page;
    return { title: p.metaTitle || p.title, description: p.metaDescription, keywords: p.keywords || undefined, alternates: { canonical: p.canonicalUrl || `/${p.slug}` } };
  }

  const loc = resolved.location;
  const lp = loc.locationPage;
  return {
    title: lp?.metaTitle || `Home Services in ${loc.name} | Traders`,
    description: lp?.metaDescription || `Find trusted professionals in ${loc.name}.`,
    keywords: lp?.keywords || undefined,
    alternates: { canonical: lp?.canonicalUrl || `/${slugs.join("/")}` },
  };
}

export default async function CatchAllPage({ params }: { params: Promise<{ slugs: string[] }> }) {
  const { slugs } = await params;
  const resolved = await resolveRoute(slugs);
  if (!resolved) notFound();

  // ─── CMS Page ───
  if (resolved.type === "PAGE") return renderCmsPage(resolved.page);

  // ─── Location Pages ───
  const loc = resolved.location;
  const lp = loc.locationPage;
  const faqs: { q: string; a: string }[] = (() => { try { return JSON.parse(lp?.faqJson || "[]"); } catch { return []; } })();

  if (resolved.type === "STATE") return renderStatePage(loc, lp, faqs, slugs);
  if (resolved.type === "DISTRICT") return renderDistrictPage(loc, lp, faqs, slugs, resolved.stateSlug);
  if (resolved.type === "AREA") return renderAreaPage(loc, lp, faqs, slugs, resolved.stateSlug, resolved.districtSlug);

  notFound();
}

// ═══════════════════════════════════════════
// CMS Page Renderer
// ═══════════════════════════════════════════
function renderCmsPage(page: NonNullable<Awaited<ReturnType<typeof resolveRoute>> & { type: "PAGE" }>["page"]) {
  const faqs: { q: string; a: string }[] = (() => { try { return JSON.parse(page.faqJson || "[]"); } catch { return []; } })();
  const hasSidebar = !!(page.sidebarCta || page.service);

  return (
    <main className={pageStyles.main}>
      {page.schemaJson && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: page.schemaJson }} />}
      {page.featuredImage && (
        <div className={pageStyles.heroImage}>
          <img src={page.featuredImage} alt={page.title} className={pageStyles.heroImg} />
          <div className={pageStyles.heroOverlay}><h1 className={pageStyles.heroTitle}>{page.title}</h1></div>
        </div>
      )}
      <div className={hasSidebar ? pageStyles.sidebarLayout : ""}>
        <article className={hasSidebar ? pageStyles.sidebarMain : pageStyles.article}>
          {!page.featuredImage && <h1 className={pageStyles.title}>{page.title}</h1>}
          <div className={pageStyles.content} dangerouslySetInnerHTML={{ __html: page.content }} />
          {faqs.length > 0 && (
            <div className={pageStyles.faqSection}>
              <h2 className={pageStyles.faqTitle}>Frequently Asked Questions</h2>
              {faqs.map((faq, i) => (
                <details key={i} className={pageStyles.faqItem}>
                  <summary className={pageStyles.faqQuestion}>{faq.q}</summary>
                  <div className={pageStyles.faqAnswer}>{faq.a}</div>
                </details>
              ))}
            </div>
          )}
        </article>
        {hasSidebar && (
          <PageSidebar
            sidebarCta={page.sidebarCta}
            serviceName={page.service?.name}
            vendors={page.service?.vendors.map((vs) => ({
              id: vs.id,
              vendor: { user: { name: vs.vendor.user.name }, rating: vs.vendor.rating },
              price: vs.price,
            }))}
          />
        )}
      </div>
      {faqs.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />}
    </main>
  );
}

// ═══════════════════════════════════════════
// Location Page Renderers
// ═══════════════════════════════════════════
/* eslint-disable @typescript-eslint/no-explicit-any */
function renderLocationHero(lp: any, headline: string, breadcrumbs: { label: string; href?: string }[]) {
  return (
    <>
      <section className={locStyles.hero} style={lp?.heroImage ? { backgroundImage: `url(${lp.heroImage})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
        {lp?.heroImage && <div className={locStyles.heroOverlay} />}
        <div className={locStyles.heroContent}>
          <div className={locStyles.breadcrumb}>
            {breadcrumbs.map((b, i) => (
              <span key={i}>
                {b.href ? <Link href={b.href} className={locStyles.breadcrumbLink}>{b.label}</Link> : <span>{b.label}</span>}
                {i < breadcrumbs.length - 1 && <span className={locStyles.breadcrumbSep}> › </span>}
              </span>
            ))}
          </div>
          <h1 className={`${locStyles.headline} ${lp?.heroImage ? locStyles.headlineLight : locStyles.headlineDark}`}>
            {lp?.headline || headline}
          </h1>
        </div>
      </section>
      <section className={locStyles.trustBar}>
        <div className={locStyles.trustBarInner}>
          <span>✅ Background Verified</span><span>⭐ 4.8 Average Rating</span>
          <span>💰 Transparent Pricing</span><span>🕐 Same-Day Service</span>
        </div>
      </section>
    </>
  );
}

function renderLocationSections(lp: any, faqs: any[], locationName: string) {
  return (
    <>
      {lp?.eeatContent && <section className={locStyles.eeat}><div className={locStyles.eeatInner} dangerouslySetInnerHTML={{ __html: lp.eeatContent }} /></section>}
      {lp?.content && <section className={locStyles.contentSection} dangerouslySetInnerHTML={{ __html: lp.content }} />}
      {lp?.reviewsContent && <section className={locStyles.reviewsSection}><div className={locStyles.reviewsInner}><h2 className={locStyles.reviewsTitle}>⭐ What Customers Say</h2><div dangerouslySetInnerHTML={{ __html: lp.reviewsContent }} /></div></section>}
      <FaqAccordion faqs={faqs} />
      <section className={locStyles.cta}>
        <h2 className={locStyles.ctaTitle}>Need a Service in {locationName}?</h2>
        <p className={locStyles.ctaText}>Connect with verified professionals near you.</p>
        <Link href="/services" className={locStyles.ctaBtn}>Browse All Services →</Link>
      </section>
      {faqs.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f: any) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />}
    </>
  );
}

async function renderStatePage(loc: any, lp: any, faqs: any[], slugs: string[]) {
  return (
    <main>
      {renderLocationHero(lp, `Home Services in ${loc.name}`, [
        { label: "Home", href: "/" }, { label: loc.name },
      ])}
      {loc.children.length > 0 && (
        <section style={{ padding: "2rem 2rem 0" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, textAlign: "center", marginBottom: "1.5rem", color: "var(--color-gray-900)" }}>Districts in {loc.name}</h2>
          <div className={locStyles.childrenGrid}>
            {loc.children.map((d: any) => (
              <Link key={d.id} href={`/${slugs[0]}/${d.slug}`} className={locStyles.childCard}>
                <div className={locStyles.childCardName}>{d.name}</div>
                <div className={locStyles.childCardType}>{d._count.children} areas</div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {renderLocationSections(lp, faqs, loc.name)}
    </main>
  );
}

async function renderDistrictPage(loc: any, lp: any, faqs: any[], slugs: string[], stateSlug: string) {
  const services = await prisma.service.findMany({ include: { category: true, _count: { select: { vendors: true } } }, orderBy: { name: "asc" } });
  const parentName = loc.parent?.name || "";

  return (
    <main>
      {renderLocationHero(lp, `Home Services in ${loc.name}, ${parentName}`, [
        { label: "Home", href: "/" }, { label: parentName, href: `/${stateSlug}` }, { label: loc.name },
      ])}
      {loc.children.length > 0 && (
        <section style={{ padding: "2rem 2rem 0" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, textAlign: "center", marginBottom: "1.5rem", color: "var(--color-gray-900)" }}>Service Areas in {loc.name}</h2>
          <div className={locStyles.childrenGrid}>
            {loc.children.map((a: any) => (
              <Link key={a.id} href={`/${stateSlug}/${slugs[1]}/${a.slug}`} className={locStyles.childCard}>
                <div className={locStyles.childCardName}>{a.name}</div>
                <div className={locStyles.childCardType}>{a._count.vendorLocations} pros</div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {services.length > 0 && (
        <section style={{ padding: "2rem 2rem 0" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, textAlign: "center", marginBottom: "1.5rem", color: "var(--color-gray-900)" }}>Services in {loc.name}</h2>
          <div className={locStyles.servicesGrid}>
            {services.map((s: any) => (
              <Link key={s.id} href={`/services/${s.slug}`} className={locStyles.serviceCard}>
                <div className={locStyles.serviceCardName}>{s.name}</div>
                <div className={locStyles.serviceCardCategory}>{s.category.name}</div>
                <div className={locStyles.serviceCardVendors}>{s._count.vendors} Pro{s._count.vendors !== 1 ? "s" : ""}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {renderLocationSections(lp, faqs, loc.name)}
    </main>
  );
}

async function renderAreaPage(loc: any, lp: any, faqs: any[], slugs: string[], stateSlug: string, districtSlug: string) {
  const services = await prisma.service.findMany({ include: { category: true, _count: { select: { vendors: true } } }, orderBy: { name: "asc" } });
  const districtName = loc.parent?.name || "";
  const stateName = loc.parent?.parent?.name || "";
  const vendors = (loc.vendorLocations || []).map((vl: any) => vl.vendor).filter((v: any) => v.isApproved);

  return (
    <main>
      {renderLocationHero(lp, `Home Services in ${loc.name}, ${districtName}`, [
        { label: "Home", href: "/" }, { label: stateName, href: `/${stateSlug}` },
        { label: districtName, href: `/${stateSlug}/${districtSlug}` }, { label: loc.name },
      ])}
      {vendors.length > 0 && (
        <section style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "1.5rem", color: "var(--color-gray-900)" }}>Verified Professionals in {loc.name}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.25rem" }}>
            {vendors.map((v: any) => (
              <div key={v.id} style={{ background: "white", padding: "1.5rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--color-gray-100)", boxShadow: "var(--shadow-sm)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                  <h3 style={{ fontWeight: 700 }}>{v.businessName || v.user.name || "Pro"}</h3>
                  <span style={{ fontSize: "0.85rem", color: "#f59e0b" }}>⭐ {v.rating.toFixed(1)}</span>
                </div>
                {v.experience && <p style={{ fontSize: "0.85rem", color: "var(--color-gray-500)", marginBottom: "0.5rem" }}>{v.experience} years experience</p>}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
                  {v.services.map((vs: any) => (
                    <span key={vs.id} style={{ padding: "0.2rem 0.5rem", fontSize: "0.75rem", background: "var(--color-gray-100)", borderRadius: "9999px", color: "var(--color-gray-600)" }}>
                      {vs.service.name} — ₹{vs.price}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {services.length > 0 && (
        <section style={{ padding: "2rem 2rem 0" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, textAlign: "center", marginBottom: "1.5rem", color: "var(--color-gray-900)" }}>Available Services</h2>
          <div className={locStyles.servicesGrid}>
            {services.map((s: any) => (
              <Link key={s.id} href={`/services/${s.slug}`} className={locStyles.serviceCard}>
                <div className={locStyles.serviceCardName}>{s.name}</div>
                <div className={locStyles.serviceCardCategory}>{s.category.name}</div>
                <div className={locStyles.serviceCardVendors}>{s._count.vendors} Pro{s._count.vendors !== 1 ? "s" : ""}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
      {renderLocationSections(lp, faqs, loc.name)}
    </main>
  );
}
