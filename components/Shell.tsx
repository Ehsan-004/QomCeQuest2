"use client";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useGame } from "./GameProvider";
import SearchPalette from "./SearchPalette";
import Backpack from "./Backpack";
import AboutDialog from "./AboutDialog";
import { site } from "@/data/config";

export default function Shell({ children }: { children: ReactNode }) {
  const { state, setSearchOpen, setBagOpen, searchOpen, bagOpen } = useGame();
  const [about, setAbout] = useState(false);

  useEffect(() => {
    document.body.dataset.modal = searchOpen || bagOpen || about ? "1" : "";
  }, [searchOpen, bagOpen, about]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen(true); }
      else if (e.key === "/" && !typing) { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  return (
    <>
      <header className="bar">
        <Link href="/" className="brand" aria-label="صفحه اصلی">
          <span className="caret" aria-hidden="true" />
          <span className="brand-name">{site.name}</span>
        </Link>
        <button className="searchbtn" onClick={() => setSearchOpen(true)} aria-label="جستجو">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <span className="searchbtn-text">دنبال چی می‌گردی؟ غذا، انتخاب واحد…</span>
          <kbd>/</kbd>
        </button>
        <Link href="/map" className="iconbtn" aria-label="نقشه"><span>🗺️</span><b>نقشه</b></Link>
        <button className="iconbtn" onClick={() => setBagOpen(true)} aria-label="کوله‌پشتی">
          <span>🎒</span><b>کوله</b>
          {state.visited.length > 0 && <i className="dot">{state.visited.length}</i>}
        </button>
        <button className="about-btn" onClick={() => setAbout(true)} aria-label="درباره‌ی سایت" title="درباره‌ی سایت">؟</button>
      </header>
      <main className="stage">{children}</main>
      <SearchPalette />
      <Backpack />
      <AboutDialog open={about} onClose={() => setAbout(false)} />
    </>
  );
}
