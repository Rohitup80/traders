import Link from "next/link";
import styles from "./Footer.module.css";
import { prisma } from "@/lib/prisma";

export default async function Footer() {
  const [services, locations] = await Promise.all([
    prisma.service.findMany({ select: { name: true, slug: true }, orderBy: { name: "asc" }, take: 6 }),
    prisma.location.findMany({
      where: { type: "STATE", isActive: true },
      include: { children: { where: { isActive: true }, select: { name: true, slug: true }, orderBy: { name: "asc" }, take: 4 } },
      orderBy: { name: "asc" }, take: 3,
    }),
  ]);

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo}>Traders</Link>
            <p className={styles.brandDesc}>
              Connecting you with trusted local service professionals.
              Plumbers, electricians, carpenters and more — all verified,
              rated, and ready to help.
            </p>
          </div>

          <div className={styles.column}>
            <h4 className={styles.columnTitle}>Services</h4>
            {services.map((s) => (
              <Link key={s.slug} href={`/services/${s.slug}`} className={styles.columnLink}>{s.name}</Link>
            ))}
            <Link href="/services" className={styles.columnLink} style={{ fontWeight: 600, marginTop: "0.25rem" }}>All Services →</Link>
          </div>

          {locations.map((state) => (
            <div key={state.id} className={styles.column}>
              <h4 className={styles.columnTitle}>{state.name}</h4>
              {state.children.map((d) => (
                <Link key={d.slug} href={`/${state.slug}/${d.slug}`} className={styles.columnLink}>{d.name}</Link>
              ))}
              <Link href={`/${state.slug}`} className={styles.columnLink} style={{ fontWeight: 600, marginTop: "0.25rem" }}>All Districts →</Link>
            </div>
          ))}

          <div className={styles.column}>
            <h4 className={styles.columnTitle}>Company</h4>
            <Link href="/about" className={styles.columnLink}>About Us</Link>
            <Link href="/blog" className={styles.columnLink}>Blog</Link>
            <Link href="/auth/signup" className={styles.columnLink}>Become a Pro</Link>
            <Link href="/contact" className={styles.columnLink}>Contact Us</Link>
            <Link href="/privacy" className={styles.columnLink}>Privacy Policy</Link>
            <Link href="/terms" className={styles.columnLink}>Terms of Service</Link>
          </div>
        </div>

        <div className={styles.divider} />

        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Traders. All rights reserved.</span>
          <div className={styles.bottomLinks}>
            <Link href="/privacy" className={styles.bottomLink}>Privacy</Link>
            <Link href="/terms" className={styles.bottomLink}>Terms</Link>
            <Link href="/sitemap.xml" className={styles.bottomLink}>Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
