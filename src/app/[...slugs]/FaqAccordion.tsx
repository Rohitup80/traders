"use client";

import { useState } from "react";
import styles from "./location-page.module.css";

interface FaqItem { q: string; a: string }

export default function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  if (faqs.length === 0) return null;

  return (
    <section className={styles.faqSection}>
      <h2 className={styles.faqTitle}>Frequently Asked Questions</h2>
      {faqs.map((faq, i) => (
        <div key={i} className={styles.faqItem}>
          <div className={styles.faqQuestion} onClick={() => setOpenIndex(openIndex === i ? null : i)}>
            <span>{faq.q}</span>
            <span>{openIndex === i ? "−" : "+"}</span>
          </div>
          {openIndex === i && <div className={styles.faqAnswer}>{faq.a}</div>}
        </div>
      ))}
    </section>
  );
}
