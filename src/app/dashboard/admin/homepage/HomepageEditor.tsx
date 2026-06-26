"use client";

import { useState } from "react";
import styles from "../admin.module.css";
import ImageUploader from "@/components/ImageUploader";

interface Props { initialSettings: Record<string, string> }

interface Testimonial { text: string; author: string; role: string }
interface Step { icon: string; title: string; desc: string }

export default function HomepageEditor({ initialSettings }: Props) {
  const parse = (key: string, fallback: unknown) => {
    try { return JSON.parse(initialSettings[key] || ""); } catch { return fallback; }
  };

  const [hero, setHero] = useState({
    badge: parse("homepage_hero", null)?.badge || "✨ Trusted by 10,000+ homeowners",
    title: parse("homepage_hero", null)?.title || "Find the Best Local Pros for Any Job",
    titleHighlight: parse("homepage_hero", null)?.titleHighlight || "Local Pros",
    subtitle: parse("homepage_hero", null)?.subtitle || "From plumbers to electricians, we connect you with verified, top-rated service professionals in your area.",
    heroImage: parse("homepage_hero", null)?.heroImage || "",
    stat1: parse("homepage_hero", null)?.stat1 || "500+", stat1Label: parse("homepage_hero", null)?.stat1Label || "Verified Pros",
    stat2: parse("homepage_hero", null)?.stat2 || "10K+", stat2Label: parse("homepage_hero", null)?.stat2Label || "Jobs Completed",
    stat3: parse("homepage_hero", null)?.stat3 || "4.8★", stat3Label: parse("homepage_hero", null)?.stat3Label || "Average Rating",
  });

  const [steps, setSteps] = useState<Step[]>(parse("homepage_steps", [
    { icon: "🔍", title: "Choose a Service", desc: "Browse from plumbing, electrical, carpentry and more." },
    { icon: "📅", title: "Book a Professional", desc: "Pick a top-rated professional and confirm your booking." },
    { icon: "✅", title: "Get It Done", desc: "Your pro arrives on time. Pay securely online." },
  ]));

  const [testimonials, setTestimonials] = useState<Testimonial[]>(parse("homepage_testimonials", [
    { text: "The plumber arrived within an hour and fixed our leaking tap!", author: "Priyanka M.", role: "Homeowner, Gurgaon" },
    { text: "Professional, punctual, and reasonably priced. Highly recommend!", author: "Arvind K.", role: "Business Owner, Delhi" },
    { text: "Amazing cleaning service. The booking process was seamless.", author: "Meera S.", role: "Homeowner, Noida" },
  ]));

  const [cta, setCta] = useState({
    title: parse("homepage_cta", null)?.title || "Ready to Start Earning?",
    desc: parse("homepage_cta", null)?.desc || "Join 500+ professionals already growing their business.",
    btnText: parse("homepage_cta", null)?.btnText || "Become a Pro — It's Free →",
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const saveAll = async () => {
    setSaving(true); setMessage(null);
    try {
      const data = {
        homepage_hero: JSON.stringify(hero),
        homepage_steps: JSON.stringify(steps),
        homepage_testimonials: JSON.stringify(testimonials),
        homepage_cta: JSON.stringify(cta),
      };
      const res = await fetch("/api/admin/settings", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error((await res.json()).message);
      setMessage({ type: "success", text: "Homepage saved!" });
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Error" });
    } finally { setSaving(false); }
  };

  const updateStep = (i: number, field: keyof Step, val: string) => {
    const u = [...steps]; u[i] = { ...u[i], [field]: val }; setSteps(u);
  };

  const updateTestimonial = (i: number, field: keyof Testimonial, val: string) => {
    const u = [...testimonials]; u[i] = { ...u[i], [field]: val }; setTestimonials(u);
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>🏠 Homepage Editor</h1>
        <button className={styles.headerBtn} onClick={saveAll} disabled={saving}>{saving ? "Saving..." : "💾 Save All"}</button>
      </div>

      {message && <div className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}>{message.text}</div>}

      {/* Hero Section */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>🎯 Hero Section</h3>
        <div className={styles.formGrid}>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Badge Text</label>
            <input className={styles.formInput} value={hero.badge} onChange={(e) => setHero({ ...hero, badge: e.target.value })} />
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Title (use {"{highlight}"} for green text)</label>
            <input className={styles.formInput} value={hero.title} onChange={(e) => setHero({ ...hero, title: e.target.value })} />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Highlight Text</label>
            <input className={styles.formInput} value={hero.titleHighlight} onChange={(e) => setHero({ ...hero, titleHighlight: e.target.value })} />
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Subtitle</label>
            <textarea className={styles.formTextarea} value={hero.subtitle} onChange={(e) => setHero({ ...hero, subtitle: e.target.value })} rows={2} />
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <ImageUploader label="Hero Background Image" value={hero.heroImage} onChange={(url) => setHero({ ...hero, heroImage: url })} />
          </div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Stat 1 Number</label><input className={styles.formInput} value={hero.stat1} onChange={(e) => setHero({ ...hero, stat1: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Stat 1 Label</label><input className={styles.formInput} value={hero.stat1Label} onChange={(e) => setHero({ ...hero, stat1Label: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Stat 2 Number</label><input className={styles.formInput} value={hero.stat2} onChange={(e) => setHero({ ...hero, stat2: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Stat 2 Label</label><input className={styles.formInput} value={hero.stat2Label} onChange={(e) => setHero({ ...hero, stat2Label: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Stat 3 Number</label><input className={styles.formInput} value={hero.stat3} onChange={(e) => setHero({ ...hero, stat3: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Stat 3 Label</label><input className={styles.formInput} value={hero.stat3Label} onChange={(e) => setHero({ ...hero, stat3Label: e.target.value })} /></div>
        </div>
      </div>

      {/* How It Works */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>📋 How It Works Steps</h3>
        {steps.map((step, i) => (
          <div key={i} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem", alignItems: "start" }}>
            <input className={styles.formInput} style={{ width: 50 }} value={step.icon} onChange={(e) => updateStep(i, "icon", e.target.value)} />
            <input className={styles.formInput} style={{ flex: 1 }} value={step.title} onChange={(e) => updateStep(i, "title", e.target.value)} placeholder="Title" />
            <input className={styles.formInput} style={{ flex: 2 }} value={step.desc} onChange={(e) => updateStep(i, "desc", e.target.value)} placeholder="Description" />
          </div>
        ))}
      </div>

      {/* Testimonials */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>⭐ Testimonials</h3>
        {testimonials.map((t, i) => (
          <div key={i} style={{ padding: "1rem", background: "var(--color-gray-50)", borderRadius: "var(--radius-md)", marginBottom: "0.75rem" }}>
            <div className={styles.formGrid}>
              <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                <label className={styles.formLabel}>Quote</label>
                <textarea className={styles.formTextarea} value={t.text} onChange={(e) => updateTestimonial(i, "text", e.target.value)} rows={2} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Author</label>
                <input className={styles.formInput} value={t.author} onChange={(e) => updateTestimonial(i, "author", e.target.value)} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Role</label>
                <input className={styles.formInput} value={t.role} onChange={(e) => updateTestimonial(i, "role", e.target.value)} />
              </div>
            </div>
            <button className={styles.btnDanger} style={{ marginTop: "0.5rem", fontSize: "0.75rem" }} onClick={() => setTestimonials(testimonials.filter((_, idx) => idx !== i))}>Remove</button>
          </div>
        ))}
        <button className={styles.btnSmall} style={{ background: "#eff6ff", color: "#2563eb" }} onClick={() => setTestimonials([...testimonials, { text: "", author: "", role: "" }])}>+ Add Testimonial</button>
      </div>

      {/* CTA Banner */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>🚀 CTA Banner</h3>
        <div className={styles.formGrid}>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}><label className={styles.formLabel}>Title</label><input className={styles.formInput} value={cta.title} onChange={(e) => setCta({ ...cta, title: e.target.value })} /></div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}><label className={styles.formLabel}>Description</label><input className={styles.formInput} value={cta.desc} onChange={(e) => setCta({ ...cta, desc: e.target.value })} /></div>
          <div className={styles.formGroup}><label className={styles.formLabel}>Button Text</label><input className={styles.formInput} value={cta.btnText} onChange={(e) => setCta({ ...cta, btnText: e.target.value })} /></div>
        </div>
      </div>

      {/* Save */}
      <div className={styles.formActions} style={{ marginBottom: "2rem" }}>
        <button className={styles.btnSave} onClick={saveAll} disabled={saving}>{saving ? "Saving..." : "💾 Save All Sections"}</button>
      </div>
    </>
  );
}
