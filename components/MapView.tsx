"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "./GameProvider";
import { stations, edges } from "@/data/stations";
import { zones, MAP_W, MAP_H, author, type ZoneId } from "@/data/config";
//import { blobPath } from "@/lib/blob";
import { edgePath, zoneRect, zoneLabel } from "@/lib/shapes";
import { byId, links, findPath, zoneOf, type Dir } from "@/lib/graph";

const HOP_MS = 280;

export default function MapView() {
  const router = useRouter();
  const { state, ready, setHere } = useGame();
  const here = byId[state.here] ? state.here : "register";
  const [egg, setEgg] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [cam, setCam] = useState({ x: 800, y: 1000, k: 0.8 });
  const [dragging, setDragging] = useState(false);
  const [moving, setMoving] = useState(false);
  const timers = useRef<number[]>([]);
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef({ d: 0, k: 1 });
  const moved = useRef(0);
  const inited = useRef(false);

  const fitK = Math.min(size.w / MAP_W, size.h / MAP_H);
  const minK = Math.max(0.2, fitK * 0.95), maxK = 1.8;
  const clampK = (k: number) => Math.min(maxK, Math.max(minK, k));

  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  // دوربین اول روی آواتار
  useEffect(() => {
    if (!ready || inited.current || size.w < 50) return;
    inited.current = true;
    const s = byId[here];
    setCam({ x: s.x, y: s.y, k: clampK(Math.max(fitK, size.w < 640 ? 0.78 : 0.95)) });
  });
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const follow = useCallback((id: string) => setCam((c) => ({ ...c, x: byId[id].x, y: byId[id].y })), []);

  const goTo = (id: string) => {
    if (moving) return;
    if (id === here) { router.push(`/s/${id}`); return; }
    setMoving(true);
    const path = findPath(here, id).slice(1);
    path.forEach((p, i) => {
      timers.current.push(window.setTimeout(() => { setHere(p); follow(p); }, i * HOP_MS));
    });
    timers.current.push(window.setTimeout(() => router.push(`/s/${id}`), path.length * HOP_MS + 220));
  };

  // کیبورد: حرکت یک‌قدمی با فلش‌ها / WASD و ورود با Enter
  useEffect(() => {
    const m: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
    const onKey = (e: KeyboardEvent) => {
      if (document.body.dataset.modal || moving) return;
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || e.ctrlKey || e.metaKey) return;
      if (e.key === "Enter" || e.key === " ") { if (t.tagName !== "BUTTON" && !t.getAttribute("role")) { e.preventDefault(); router.push(`/s/${here}`); } return; }
      const d = m[e.key];
      const n = d && links[here][d];
      if (n) { e.preventDefault(); setHere(n); follow(n); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [here, moving, router, setHere, follow]);

  // جابه‌جایی و zoom
  const onDown = (e: React.PointerEvent) => {
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = 0;
    if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), k: cam.k };
    }
  };
  const onMove = (e: React.PointerEvent) => {
    const p = pts.current.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.current.size === 1) {
      moved.current += Math.abs(dx) + Math.abs(dy);
      if (moved.current > 8) {
        if (!dragging) setDragging(true);
        setCam((c) => ({ ...c, x: Math.min(MAP_W, Math.max(0, c.x - dx / c.k)), y: Math.min(MAP_H, Math.max(0, c.y - dy / c.k)) }));
      }
    } else if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      moved.current = 99;
      if (!dragging) setDragging(true);
      setCam((c) => ({ ...c, k: clampK(pinch.current.k * (d / (pinch.current.d || 1))) }));
    }
  };
  const onUp = (e: React.PointerEvent) => {
    pts.current.delete(e.pointerId);
    if (pts.current.size === 0) setDragging(false);
  };
  const onWheel = (e: React.WheelEvent) => setCam((c) => ({ ...c, k: clampK(c.k * (e.deltaY < 0 ? 1.1 : 0.9)) }));
  const zoom = (f: number) => setCam((c) => ({ ...c, k: clampK(c.k * f) }));
  const jump = (z: ZoneId) => setCam((c) => ({ ...c, x: zones[z].cx, y: zones[z].cy, k: clampK(Math.max(fitK * 1.3, size.w < 640 ? 0.7 : 0.85)) }));

  //  const blobs = useMemo(() => Object.values(zones).map((z) => ({
  //    z, shore: blobPath(z.cx, z.cy, z.rx, z.ry, z.seed, 1.16), land: blobPath(z.cx, z.cy, z.rx, z.ry, z.seed),
  //  })), []);
  //  const roads = useMemo(() => edges.map(([a, b]) => {
  //    const A = byId[a], B = byId[b];
  //    const mx = (A.x + B.x) / 2 + (B.y - A.y) * 0.06, my = (A.y + B.y) / 2 - (B.x - A.x) * 0.06;
  //    return { a, b, d: `M${A.x} ${A.y}Q${mx} ${my} ${B.x} ${B.y}` };
  //  }), []);

  const boxes = useMemo(() => Object.values(zones).map((z) => ({ z, r: zoneRect(z), l: zoneLabel(z) })), []);
  const roads = useMemo(() => edges.map(([a, b]) => ({ a, b, d: edgePath(a, b) })), []);

  const seen = state.visited.length;
  const A = byId[here];
  const tf = `translate(${size.w / 2 - cam.x * cam.k}px, ${size.h / 2 - cam.y * cam.k}px) scale(${cam.k})`;

  return (
    <div className="mapwrap">
      <div ref={box} className={"map" + (dragging ? " drag" : "")} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onWheel={onWheel}>
        <svg width={size.w} height={size.h} role="img" aria-label="نقشه شهر ورودی‌ها">
          <defs>
            <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M48 0H0V48" fill="none" stroke="#fff" strokeOpacity=".045" />
            </pattern>
          </defs>
          <g className="cam" style={{ transform: tf, transitionDuration: dragging ? "0s" : undefined }}>
            <rect x={-400} y={-400} width={MAP_W + 800} height={MAP_H + 800} fill="url(#grid)" />

            {boxes.map(({ z, r, l }) => (
              <g key={z.id} style={{ ["--c" as string]: z.color }}>
                <rect className="zone-box" x={r.x} y={r.y} width={r.w} height={r.h} rx="22" />
                <text className="zone-label" x={l.x} y={l.y}>{z.name}</text>
                <text className="zone-id" x={l.x} y={l.y + 22}>{z.id}/</text>
              </g>
            ))}

            {roads.map((r) => {
              const lit = state.visited.includes(r.a) || state.visited.includes(r.b);
              return <path key={r.a + r.b} className={"road" + (lit ? " lit" : "")} d={r.d} />;
            })}

            {stations.map((s, i) => {
              const z = zoneOf(s), seenIt = state.visited.includes(s.id), cur = s.id === here;
              return (
                <g key={s.id} className={"node" + (seenIt ? " seen" : "") + (cur ? " cur" : "")}
                  transform={`translate(${s.x} ${s.y})`} style={{ ["--c" as string]: z.color }}
                  role="button" tabIndex={0} aria-label={s.title}
                  onClick={() => { if (moved.current < 8) goTo(s.id); }}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); goTo(s.id); } }}>
                  <rect x="-52" y="-52" width="104" height="104" fill="transparent" />
                  <rect className="plate" x="-32" y="-32" width="64" height="64" rx="14" />
                  <text className="emoji" y="10" textAnchor="middle">{s.emoji}</text>
                  <text className="idx" y="-42" textAnchor="middle">{String(i + 1).padStart(2, "0")}</text>
                  <text className="label" y="62" textAnchor="middle">{s.title}</text>
                  {seenIt && (
                    <g transform="translate(32 -32)">
                      <circle r="10" className="tick" />
                      <path d="M-5 0l3.5 3.5L5 -3.5" className="tickp" />
                    </g>
                  )}
                </g>
              );
            })}

            <g className="egg" transform="translate(1500 1175)" role="button" tabIndex={0} aria-label="درباره‌ی سازنده"
              onClick={() => { if (moved.current < 8) setEgg((v) => !v); }}
              onKeyDown={(e) => { if (e.key === "Enter") setEgg((v) => !v); }}>
              <rect x="-34" y="-34" width="68" height="68" fill="transparent" />
              <text className="egg-t" textAnchor="middle" y="8">{"</>"}</text>
            </g>
            
            <g className="avatar" style={{ transform: `translate(${A.x + 26}px, ${A.y - 32}px)` }}>
              <path className="cur-arrow" d="M0 0 L0 24 L6.5 18.5 L11 28 L15.5 26 L11 16.5 L19.5 16.5 Z" />
              <g transform="translate(14 26)">
                <rect className="cur-tag" width="36" height="22" rx="6" />
                <text className="cur-txt" x="18" y="16" textAnchor="middle">تو</text>
              </g>
            </g>
          </g>
        </svg>

        <div className="hud-top">
          <b>{A.emoji} {A.title}</b>
          <span>برای ورود روی ایستگاه بزن؛ با کشیدن نقشه را بچرخان</span>
        </div>
        <div className="zoom">
          <button onClick={() => zoom(1.25)} aria-label="بزرگ‌نمایی">＋</button>
          <button onClick={() => zoom(0.8)} aria-label="کوچک‌نمایی">－</button>
          <button onClick={() => setCam((c) => ({ ...c, x: A.x, y: A.y }))} aria-label="مرکز روی من">◎</button>
          <button onClick={() => setCam({ x: MAP_W / 2, y: MAP_H / 2, k: minK })} aria-label="نمای کلی">⤢</button>
        </div>
        <div className="hud-bottom">
          <g className="egg" transform="translate(1500 1175)" role="button" tabIndex={0} aria-label="درباره‌ی سازنده"
            onClick={() => { if (moved.current < 8) setEgg((v) => !v); }}
            onKeyDown={(e) => { if (e.key === "Enter") setEgg((v) => !v); }}>
            <rect x="-34" y="-34" width="68" height="68" fill="transparent" />
            <text className="egg-t" textAnchor="middle" y="8">{"</>"}</text>
          </g>
          <div className="chips">
            {Object.values(zones).map((z) => (
              <button key={z.id} className="chip" style={{ ["--c" as string]: z.color }} onClick={() => jump(z.id)}>{z.name}</button>
            ))}
          </div>
          <div className="count">{seen} از {stations.length} مکان کشف شد</div>
        </div>
      </div>
    </div>
  );
}
