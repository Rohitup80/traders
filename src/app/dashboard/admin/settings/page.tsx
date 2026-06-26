"use client";

import { useState, useEffect } from "react";
import styles from "../admin.module.css";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        const map: Record<string, string> = {};
        data.forEach((s: any) => { map[s.key] = s.value; });
        setSettings(map);
      });
  }, []);

  const updateSetting = (key: string, value: string) => {
    setSettings((s) => ({ ...s, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error("Failed to save");
      setMessage({ type: "success", text: "Settings saved!" });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Settings</h1>
      </div>

      {message && <div className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}>{message.text}</div>}

      {/* AI Configuration */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>🤖 AI Content Generation</h3>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>AI Provider</label>
            <select
              className={styles.formSelect}
              value={settings.AI_PROVIDER || ""}
              onChange={(e) => updateSetting("AI_PROVIDER", e.target.value)}
            >
              <option value="">Select a provider...</option>
              <option value="openai">OpenAI (GPT-4o)</option>
              <option value="gemini">Google Gemini</option>
              <option value="claude">Anthropic Claude</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Model Override (optional)</label>
            <input
              className={styles.formInput}
              value={settings.AI_MODEL || ""}
              onChange={(e) => updateSetting("AI_MODEL", e.target.value)}
              placeholder="e.g. gpt-4o, gemini-2.0-flash, claude-sonnet-4-20250514"
            />
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>API Key</label>
            <input
              className={styles.formInput}
              type="password"
              value={settings.AI_API_KEY || ""}
              onChange={(e) => updateSetting("AI_API_KEY", e.target.value)}
              placeholder="sk-... or AIza..."
            />
          </div>
        </div>
      </div>

      {/* Script Injection */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>📜 Script Injection</h3>
        <div className={styles.formGrid}>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Google Analytics / GTM</label>
            <textarea
              className={styles.formTextarea}
              value={settings.GOOGLE_ANALYTICS || ""}
              onChange={(e) => updateSetting("GOOGLE_ANALYTICS", e.target.value)}
              rows={4}
              placeholder="Paste your Google Analytics script here..."
            />
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Facebook Pixel</label>
            <textarea
              className={styles.formTextarea}
              value={settings.FB_PIXEL || ""}
              onChange={(e) => updateSetting("FB_PIXEL", e.target.value)}
              rows={4}
              placeholder="Paste your Facebook Pixel script here..."
            />
          </div>
          <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
            <label className={styles.formLabel}>Custom Header Script</label>
            <textarea
              className={styles.formTextarea}
              value={settings.GLOBAL_HEAD_SCRIPT || ""}
              onChange={(e) => updateSetting("GLOBAL_HEAD_SCRIPT", e.target.value)}
              rows={4}
              placeholder="Any custom script for the header..."
            />
          </div>
        </div>
      </div>

      {/* General Settings */}
      <div className={styles.panel}>
        <h3 className={styles.panelTitle}>🌐 General</h3>
        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Site Name</label>
            <input
              className={styles.formInput}
              value={settings.SITE_NAME || ""}
              onChange={(e) => updateSetting("SITE_NAME", e.target.value)}
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Razorpay Key ID</label>
            <input
              className={styles.formInput}
              type="password"
              value={settings.RAZORPAY_KEY_ID || ""}
              onChange={(e) => updateSetting("RAZORPAY_KEY_ID", e.target.value)}
              placeholder="rzp_test_..."
            />
          </div>
        </div>
      </div>

      <div className={styles.formActions}>
        <button className={styles.btnSave} onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save All Settings"}
        </button>
      </div>
    </>
  );
}
