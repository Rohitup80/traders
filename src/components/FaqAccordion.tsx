"use client";

import { useState } from "react";

interface FaqItem { q: string; a: string }

export default function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  if (faqs.length === 0) return null;

  return (
    <section style={{ marginTop: "1.5rem" }}>
      <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#111827", marginBottom: "1rem" }}>Frequently Asked Questions</h2>
      {faqs.map((faq, i) => (
        <div key={i} style={{ border: "1px solid #e5e7eb", borderRadius: "0.75rem", marginBottom: "0.5rem", overflow: "hidden", background: "white" }}>
          <div
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            style={{ padding: "1rem 1.25rem", fontWeight: 600, color: "#111827", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
          >
            <span>{faq.q}</span>
            <span style={{ fontSize: "1.2rem", color: "#6b7280" }}>{openIndex === i ? "−" : "+"}</span>
          </div>
          {openIndex === i && (
            <div style={{ padding: "0 1.25rem 1rem", color: "#6b7280", lineHeight: 1.7 }}>{faq.a}</div>
          )}
        </div>
      ))}
    </section>
  );
}
