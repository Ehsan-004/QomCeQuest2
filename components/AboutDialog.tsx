"use client";
import { useEffect } from "react";
import { site, author, credit } from "@/data/config";

export default function AboutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="overlay center" onClick={onClose} role="dialog" aria-modal="true" aria-label="درباره‌ی سایت">
      <div className="about" onClick={(e) => e.stopPropagation()}>
        <button className="x about-x" onClick={onClose} aria-label="بستن">✕</button>
        <h2>{site.name}</h2>
        <p className="about-credit">{credit}</p>
        <hr />
        <div className="about-author">
          <span className="about-label">طراحی و توسعه</span>
          <b>{author.name}</b>
          <span className="muted">{author.role}</span>
          <div className="about-links">
            {author.links.map((l) => (
      <a key={l.href} className="btn" href={l.href} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>
    ))}
          </div>
        </div>
      </div>
    </div>
  );
}
