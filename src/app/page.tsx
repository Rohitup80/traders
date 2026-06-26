import Link from "next/link";
import styles from "./page.module.css";
import { prisma } from "@/lib/prisma";

interface HeroData {
  badge: string; title: string; titleHighlight: string; subtitle: string; heroImage: string;
  stat1: string; stat1Label: string; stat2: string; stat2Label: string; stat3: string; stat3Label: string;
}
interface Step { icon: string; title: string; desc: string }
interface Testimonial { text: string; author: string; role: string }
interface CtaData { title: string; desc: string; btnText: string }

export default async function Home() {
  const services = await prisma.service.findMany({
    include: { _count: { select: { vendors: true } } },
    take: 6,
  });

  // Load CMS settings
  const settingsRaw = await prisma.setting.findMany({
    where: { key: { startsWith: "homepage_" } },
  });
  const settings: Record<string, string> = {};
  settingsRaw.forEach((s) => { settings[s.key] = s.value; });

  const parse = <T,>(key: string, fallback: T): T => {
    try { return JSON.parse(settings[key] || "") as T; } catch { return fallback; }
  };

  const hero: HeroData = parse("homepage_hero", {
    badge: "✨ Trusted by 10,000+ homeowners",
    title: "Find the Best {highlight} for Any Job",
    titleHighlight: "Local Pros",
    subtitle: "From plumbers to electricians, we connect you with verified, top-rated service professionals in your area. Quick, reliable, and transparent pricing.",
    heroImage: "",
    stat1: "500+", stat1Label: "Verified Pros",
    stat2: "10K+", stat2Label: "Jobs Completed",
    stat3: "4.8★", stat3Label: "Average Rating",
  });

  const steps: Step[] = parse("homepage_steps", [
    { icon: "🔍", title: "Choose a Service", desc: "Browse from plumbing, electrical, carpentry and more. Find exactly what you need." },
    { icon: "📅", title: "Book a Professional", desc: "Pick a top-rated professional, choose your date, and confirm your booking instantly." },
    { icon: "✅", title: "Get It Done", desc: "Your pro arrives on time. Pay securely online. Leave a review." },
  ]);

  const testimonials: Testimonial[] = parse("homepage_testimonials", [
    { text: "The plumber arrived within an hour and fixed our leaking kitchen tap perfectly. Transparent pricing with no surprises!", author: "Priyanka M.", role: "Homeowner, Gurgaon" },
    { text: "I've been using Traders for all my electrical work. Professional, punctual, and reasonably priced. Highly recommend!", author: "Arvind K.", role: "Business Owner, Delhi" },
    { text: "Booked a deep cleaning for my apartment before a party. The team did an amazing job and the booking process was seamless.", author: "Meera S.", role: "Homeowner, Noida" },
  ]);

  const cta: CtaData = parse("homepage_cta", {
    title: "Ready to Start Earning?",
    desc: "Join 500+ professionals already growing their business on Traders. It's free to register.",
    btnText: "Become a Pro — It's Free →",
  });

  const icons: Record<string, string> = {
    plumbing: "🔧", electrician: "⚡", carpenter: "🔨",
    "ac-repair": "❄️", "house-cleaning": "🧹", "wall-painting": "🎨",
  };

  // Render title with highlight
  const titleParts = hero.title.split("{highlight}");

  return (
    <>
      {/* ── Hero ── */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.badge}>{hero.badge}</div>
          <h1 className={styles.title}>
            {titleParts[0]}
            <span className={styles.titleHighlight}>{hero.titleHighlight}</span>
            {titleParts[1] || ""}
          </h1>
          <p className={styles.subtitle}>{hero.subtitle}</p>
          <div className={styles.ctaContainer}>
            <Link href="/services" className={styles.btnPrimary}>Browse Services →</Link>
            <Link href="/auth/signup" className={styles.btnSecondary}>Become a Pro</Link>
          </div>
          <div className={styles.stats}>
            <div className={styles.stat}><div className={styles.statNumber}>{hero.stat1}</div><div className={styles.statLabel}>{hero.stat1Label}</div></div>
            <div className={styles.stat}><div className={styles.statNumber}>{hero.stat2}</div><div className={styles.statLabel}>{hero.stat2Label}</div></div>
            <div className={styles.stat}><div className={styles.statNumber}>{hero.stat3}</div><div className={styles.statLabel}>{hero.stat3Label}</div></div>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className={styles.howItWorks}>
        <h2 className={styles.sectionTitle}>How It Works</h2>
        <p className={styles.sectionSubtitle}>Getting help has never been easier. Three simple steps.</p>
        <div className={styles.stepsGrid}>
          {steps.map((step, i) => (
            <div key={i} className={styles.step}>
              <div className={styles.stepIcon}>{step.icon}</div>
              <div className={styles.stepNumber}>Step {i + 1}</div>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepDesc}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Services ── */}
      <section className={styles.servicesSection}>
        <h2 className={styles.sectionTitle}>Popular Services</h2>
        <p className={styles.sectionSubtitle}>Top-rated professionals at your fingertips.</p>
        <div className={styles.grid}>
          {services.map((svc) => (
            <Link href={`/services/${svc.slug}`} key={svc.id} className={styles.card}>
              <div className={styles.cardIcon}>{icons[svc.slug] || "🛠️"}</div>
              <h3 className={styles.cardTitle}>{svc.name}</h3>
              <p className={styles.cardDesc}>{svc.description || "Expert service by verified professionals."}</p>
              <div className={styles.cardArrow}>{svc._count.vendors} Pro{svc._count.vendors !== 1 ? "s" : ""} available <span>→</span></div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className={styles.testimonials}>
        <h2 className={styles.sectionTitle}>What Our Customers Say</h2>
        <p className={styles.sectionSubtitle}>Real reviews from real people.</p>
        <div className={styles.testimonialGrid}>
          {testimonials.map((t, i) => (
            <div key={i} className={styles.testimonialCard}>
              <div className={styles.testimonialStars}>★★★★★</div>
              <p className={styles.testimonialText}>&quot;{t.text}&quot;</p>
              <div className={styles.testimonialAuthor}>{t.author}</div>
              <div className={styles.testimonialRole}>{t.role}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className={styles.ctaBanner}>
        <div className={styles.ctaBannerContent}>
          <h2 className={styles.ctaBannerTitle}>{cta.title}</h2>
          <p className={styles.ctaBannerDesc}>{cta.desc}</p>
          <Link href="/auth/signup" className={styles.ctaBannerBtn}>{cta.btnText}</Link>
        </div>
      </section>
    </>
  );
}
