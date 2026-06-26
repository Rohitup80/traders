"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState, useEffect, useRef } from "react";
import styles from "./Navbar.module.css";

interface NavService { id: string; name: string; slug: string }
interface NavCategory { id: string; name: string; slug: string; services: NavService[] }
interface NavLocation { id: string; name: string; slug: string; type: string; children?: NavLocation[] }

export default function Navbar() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [svcOpen, setSvcOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [categories, setCategories] = useState<NavCategory[]>([]);
  const [locations, setLocations] = useState<NavLocation[]>([]);
  const svcRef = useRef<HTMLLIElement>(null);
  const locRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    fetch("/api/nav-data").then((r) => r.json()).then((d) => {
      setCategories(d.categories || []);
      setLocations(d.locations || []);
    }).catch(() => {});
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (svcRef.current && !svcRef.current.contains(e.target as Node)) setSvcOpen(false);
      if (locRef.current && !locRef.current.contains(e.target as Node)) setLocOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <nav className={styles.nav}>
      <div className={styles.container}>
        <Link href="/" className={styles.logo}>Traders</Link>

        {/* Desktop Links */}
        <ul className={styles.links}>
          <li ref={svcRef} className={styles.dropdownParent}>
            <button className={styles.link} onClick={() => { setSvcOpen(!svcOpen); setLocOpen(false); }}>
              Services <span className={styles.chevron}>▾</span>
            </button>
            {svcOpen && (
              <div className={styles.megaMenu}>
                <div className={styles.megaMenuInner}>
                  {categories.map((cat) => (
                    <div key={cat.id} className={styles.megaMenuColumn}>
                      <div className={styles.megaMenuCatTitle}>{cat.name}</div>
                      {cat.services.map((svc) => (
                        <Link key={svc.id} href={`/services/${svc.slug}`} className={styles.megaMenuItem} onClick={() => setSvcOpen(false)}>
                          {svc.name}
                        </Link>
                      ))}
                    </div>
                  ))}
                  <div className={styles.megaMenuColumn} style={{ borderLeft: "1px solid #e5e7eb", paddingLeft: "1.5rem" }}>
                    <div className={styles.megaMenuCatTitle}>Browse All</div>
                    <Link href="/services" className={styles.megaMenuCta} onClick={() => setSvcOpen(false)}>
                      View All Services →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </li>

          <li ref={locRef} className={styles.dropdownParent}>
            <button className={styles.link} onClick={() => { setLocOpen(!locOpen); setSvcOpen(false); }}>
              Locations <span className={styles.chevron}>▾</span>
            </button>
            {locOpen && locations.length > 0 && (
              <div className={styles.megaMenu}>
                <div className={styles.megaMenuInner}>
                  {locations.map((state) => (
                    <div key={state.id} className={styles.megaMenuColumn}>
                      <Link href={`/${state.slug}`} className={styles.megaMenuCatTitle} onClick={() => setLocOpen(false)}>{state.name}</Link>
                      {(state.children || []).slice(0, 6).map((dist) => (
                        <Link key={dist.id} href={`/${state.slug}/${dist.slug}`} className={styles.megaMenuItem} onClick={() => setLocOpen(false)}>
                          {dist.name}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </li>

          <li><Link href="/blog" className={styles.link}>Blog</Link></li>
          <li><Link href="/about" className={styles.link}>About</Link></li>
        </ul>

        {/* Desktop Actions */}
        <div className={styles.actions}>
          {session ? (
            <>
              <Link href="/dashboard" className={styles.btnDashboard}>Dashboard</Link>
              <button onClick={() => signOut()} className={styles.btnLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className={styles.btnLogin}>Log In</Link>
              <Link href="/auth/signup" className={styles.btnSignup}>Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className={styles.mobileToggle} onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className={styles.mobileMenu}>
          <Link href="/services" className={styles.mobileLink} onClick={() => setMobileOpen(false)}>Services</Link>
          {categories.map((cat) => (
            cat.services.map((svc) => (
              <Link key={svc.id} href={`/services/${svc.slug}`} className={styles.mobileSubLink} onClick={() => setMobileOpen(false)}>
                {svc.name}
              </Link>
            ))
          ))}
          <Link href="/blog" className={styles.mobileLink} onClick={() => setMobileOpen(false)}>Blog</Link>
          <Link href="/about" className={styles.mobileLink} onClick={() => setMobileOpen(false)}>About</Link>
          <div className={styles.mobileActions}>
            {session ? (
              <>
                <Link href="/dashboard" className={styles.btnDashboard} onClick={() => setMobileOpen(false)}>Dashboard</Link>
                <button onClick={() => { signOut(); setMobileOpen(false); }} className={styles.btnLogout}>Logout</button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className={styles.btnLogin} onClick={() => setMobileOpen(false)}>Log In</Link>
                <Link href="/auth/signup" className={styles.btnSignup} onClick={() => setMobileOpen(false)}>Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
