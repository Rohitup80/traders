"use client";

import { useState, useRef } from "react";

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export default function ImageUploader({ value, onChange, label = "Image" }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setUploading(true); setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onChange(data.url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally { setUploading(false); }
  };

  return (
    <div style={{ marginBottom: "0.5rem" }}>
      <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#374151", marginBottom: "0.375rem" }}>
        {label}
      </label>
      <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Image URL or click Browse..."
          style={{
            flex: 1, padding: "0.5rem 0.75rem", border: "1px solid #d1d5db",
            borderRadius: "0.5rem", fontSize: "0.875rem", fontFamily: "inherit", outline: "none",
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          style={{
            padding: "0.5rem 1rem", background: "#eff6ff", color: "#2563eb",
            border: "1px solid #bfdbfe", borderRadius: "0.5rem", fontWeight: 600,
            fontSize: "0.85rem", cursor: "pointer", whiteSpace: "nowrap",
          }}
        >
          {uploading ? "⏳..." : "📁 Browse"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => { if (e.target.files?.[0]) handleUpload(e.target.files[0]); }}
        />
      </div>

      {error && <div style={{ color: "#dc2626", fontSize: "0.8rem", marginTop: "0.25rem" }}>{error}</div>}

      {value && (
        <div style={{ marginTop: "0.5rem", position: "relative", display: "inline-block" }}>
          <img
            src={value}
            alt="Preview"
            style={{ maxHeight: 120, borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          <button
            type="button"
            onClick={() => onChange("")}
            style={{
              position: "absolute", top: 4, right: 4, width: 20, height: 20,
              background: "rgba(0,0,0,0.6)", color: "white", border: "none",
              borderRadius: "50%", fontSize: "0.7rem", cursor: "pointer", lineHeight: "20px",
            }}
          >✕</button>
        </div>
      )}
    </div>
  );
}
