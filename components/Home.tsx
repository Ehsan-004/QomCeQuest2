"use client";
import Link from "next/link";
import { useGame } from "./GameProvider";
import { site, zones, MAP_W, MAP_H } from "@/data/config";
import { stations, edges } from "@/data/stations";
import { blobPath } from "@/lib/blob";
import { byId, zoneOf } from "@/lib/graph";

const route = ["register", "systems", "faq", "who", "club", "research", "intern"];
const routeD = "M" + route.map((id) => `${byId[id].x} ${byId[id].y}`).join("L");

export default function Home() {
  const { setSearchOpen, state, ready } = useGame();
  const cont = ready && state.visited.length > 0 && byId[state.here];

  return (
    <div className="home">
      <section className="home-text">
        <h1 className="hero-title">{site.name}</h1>
        <p className="hero-sub">{site.tagline}.</p>
        <ul className="how">
          <li><span>🗺️</span>هر بخش دانشگاه یک ایستگاه روی نقشه است؛ بگرد و کشفش کن.</li>
          <li><span>⌨️</span>با فلش‌های کیبورد یا کشیدن انگشت از ایستگاهی به ایستگاه بعدی برو.</li>
          <li><span>🔍</span>اگر می‌دانی دنبال چه می‌گردی، هر لحظه کلید «/» را بزن.</li>
        </ul>
        <div className="hero-actions">
          <Link href="/map" className="btn primary big">شروع ماجراجویی</Link>
          <button className="btn big" onClick={() => setSearchOpen(true)}>می‌دونم دنبال چی‌ام</button>
        </div>
        {cont && (
          <Link href={`/s/${state.here}`} className="resume">ادامه از «{byId[state.here].title}»، {state.visited.length} مکان را دیده‌ای</Link>
        )}
        <p className="by">ساخته‌شده توسط {site.association}</p>
      </section>

      <section className="home-art" aria-hidden="true">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid meet">
          {Object.values(zones).map((z) => (
            <path key={z.id} d={blobPath(z.cx, z.cy, z.rx, z.ry, z.seed)} fill={z.color} fillOpacity=".16" stroke={z.color} strokeOpacity=".55" strokeWidth="4" strokeDasharray="4 16" strokeLinecap="round" />
          ))}
          {edges.map(([a, b]) => (
            <line key={a + b} x1={byId[a].x} y1={byId[a].y} x2={byId[b].x} y2={byId[b].y} stroke="#FFE9A8" strokeOpacity=".3" strokeWidth="5" strokeDasharray="2 16" strokeLinecap="round" />
          ))}
          <path className="draw" d={routeD} pathLength={1} fill="none" stroke="#FFC857" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          {stations.map((s) => <circle key={s.id} cx={s.x} cy={s.y} r="20" fill={zoneOf(s).color} />)}
          <circle className="pulse" cx={byId["intern"].x} cy={byId["intern"].y} r="20" fill="none" stroke="#FFC857" strokeWidth="6" />
        </svg>
      </section>
    </div>
  );
}
