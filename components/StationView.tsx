"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "./GameProvider";
import { byId, links, zoneOf, DIRS, type Dir } from "@/lib/graph";
import { stations } from "@/data/stations";

const OPPOSITE: Record<Dir, string> = { up: "down", down: "up", left: "right", right: "left" };
const LABEL: Record<Dir, string> = { up: "بالا", down: "پایین", left: "چپ", right: "راست" };
const ROT: Record<Dir, number> = { up: -90, right: 0, down: 90, left: 180 };

export default function StationView({ id }: { id: string }) {
  const s = byId[id];
  const z = zoneOf(s);
  const l = links[id];
  const router = useRouter();
  const { visit, state } = useGame();
  const [sheet, setSheet] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number; scroll: boolean } | null>(null);

  useEffect(() => { visit(id); }, [id, visit]);
  useEffect(() => { setSheet(false); }, [id]);

  // انیمیشن ورود از سمتی که آمده‌ایم
  useLayoutEffect(() => {
    try {
      const d = sessionStorage.getItem("dir");
      sessionStorage.removeItem("dir");
      if (d && card.current) card.current.classList.add("enter-" + d);
    } catch {}
  }, [id]);

  const go = (dir: Dir) => {
    const t = l[dir];
    if (!t) return;
    try { sessionStorage.setItem("dir", OPPOSITE[dir]); } catch {}
    router.push(`/s/${t}`);
  };

  useEffect(() => {
    const map: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
    const onKey = (e: KeyboardEvent) => {
      if (document.body.dataset.modal) return;
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || e.ctrlKey || e.metaKey) return;
      if (e.key === "Escape") { setSheet(false); return; }
      const dir = map[e.key];
      if (dir) { e.preventDefault(); go(dir); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    const el = e.target as HTMLElement;
    touch.current = { x: t.clientX, y: t.clientY, scroll: !!el.closest(".card") && (card.current?.scrollHeight ?? 0) > (card.current?.clientHeight ?? 0) + 2 };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const st = touch.current; touch.current = null;
    if (!st || sheet) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - st.x, dy = t.clientY - st.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? "right" : "left");
    else if (!st.scroll && Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.5) go(dy < 0 ? "down" : "up");
  };

  const arrow = (dir: Dir) => {
    const t = l[dir] ? byId[l[dir]!] : null;
    if (!t) return <div className={`slot slot-${dir}`} />;
    const tz = zoneOf(t);
    return (
      <div className={`slot slot-${dir}`}>
        <button className="arrow" style={{ ["--c" as string]: tz.color }} onClick={() => go(dir)} aria-label={`${LABEL[dir]}: ${t.title}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" style={{ transform: `rotate(${ROT[dir]}deg)` }} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          <span className="a-emoji">{t.emoji}</span>
          <span className="a-title">{t.title}</span>
        </button>
      </div>
    );
  };

  return (
    <div className="station" style={{ ["--c" as string]: z.color }} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {DIRS.map((d) => <span key={d} style={{ display: "contents" }}>{arrow(d)}</span>)}

      <div className="slot slot-c">
        <div className="card" ref={card} key={id}>
          <div className="path-row" dir="ltr">
            <i className="sq" />
            <span>~/{s.zone}/{s.id}</span>
            <em>{String(stations.findIndex((x) => x.id === id) + 1).padStart(2, "0")}/{stations.length}</em>
          </div>

          <div className="card-head">
            <div className="big-emoji">{s.emoji}</div>
            <div>
              <div className="zone-chip">{z.name}{state.visited.includes(id) && " ✓"}</div>
              <h1>{s.title}</h1>
            </div>
          </div>
          <p className="summary">{s.summary}</p>

          <div className="card-grid">
            <ul className="points">{s.points.map((p, i) => <li key={i}>{p}</li>)}</ul>
            <div className="callouts">
              <div className="callout warn"><b>اشتباه رایج</b><p>{s.mistake}</p></div>
              <div className="callout tip"><b>نکته سینیور</b><p>{s.tip}</p></div>
            </div>
          </div>

          <div className="actions">
            {s.cta && <a className="btn primary" href={s.cta.href} target="_blank" rel="noopener noreferrer">{s.cta.label}</a>}
            <button className="btn" onClick={() => setSheet(true)}>جزئیات بیشتر</button>
          </div>
        </div>
      </div>

      {sheet && (
        <div className="overlay sheet-wrap" onClick={() => setSheet(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="جزئیات بیشتر">
            <div className="bag-head"><h2>{s.emoji} {s.title}، جزئیات</h2><button className="x" onClick={() => setSheet(false)} aria-label="بستن">✕</button></div>
            <ul className="points">{s.details.map((d, i) => <li key={i}>{d}</li>)}</ul>
            <p className="fine">این اطلاعات ممکن است هر ترم تغییر کند؛ برای مطمئن شدن با آموزش یا انجمن تماس بگیر.</p>
          </div>
        </div>
      )}
    </div>
  );
}
