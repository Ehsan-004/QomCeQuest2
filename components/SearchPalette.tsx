"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "./GameProvider";
import { search } from "@/lib/search";
import { zoneOf } from "@/lib/graph";

export default function SearchPalette() {
  const { searchOpen, setSearchOpen } = useGame();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => search(q), [q]);

  useEffect(() => {
    if (searchOpen) { setQ(""); setI(0); setTimeout(() => inputRef.current?.focus(), 30); }
  }, [searchOpen]);
  useEffect(() => setI(0), [q]);
  useEffect(() => {
    document.querySelector(`[data-ri="${i}"]`)?.scrollIntoView({ block: "nearest" });
  }, [i]);

  if (!searchOpen) return null;
  const go = (id: string) => { setSearchOpen(false); router.push(`/s/${id}`); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setSearchOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(v + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(v - 1, 0)); }
    else if (e.key === "Enter" && results[i]) go(results[i].id);
  };

  return (
    <div className="overlay" onClick={() => setSearchOpen(false)} role="dialog" aria-modal="true" aria-label="جستجو">
      <div className="palette" onClick={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثلاً: غذا، حذف اضافه، خوابگاه، مشروطی…" />
        <ul>
          {results.length === 0 && <li className="empty">چیزی پیدا نشد. کلمه‌ی دیگری امتحان کن، یا از «کلبه کمک» شروع کن.</li>}
          {results.map((s, idx) => {
            const z = zoneOf(s);
            return (
              <li key={s.id} data-ri={idx} className={idx === i ? "on" : ""} onMouseEnter={() => setI(idx)} onClick={() => go(s.id)}
                  style={{ ["--c" as string]: z.color }}>
                <span className="r-emoji">{s.emoji}</span>
                <span className="r-main"><b>{s.title}</b><small>{s.summary}</small></span>
                <span className="r-zone">{z.name}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
