"use client";
import Link from "next/link";
import { useGame } from "./GameProvider";
import { site, zones, MAP_W, MAP_H, logos } from "@/data/config";
import { stations, edges } from "@/data/stations";
//import { blobPath } from "@/lib/blob";
import { zoneRect, edgePath, chainPath } from "@/lib/shapes";
import { zoneOf, byId } from "@/lib/graph";   // blobPath دیگر لازم نیست
const routeD = chainPath(["register", "systems", "faq", "who", "club", "research", "intern"]);

const route = ["register", "systems", "faq", "who", "club", "research", "intern"];

export default function Home() {
  const { setSearchOpen, state, ready } = useGame();
  const cont = ready && state.visited.length > 0 && byId[state.here];

  return (
    <div className="home">
      <section className="home-text">
        <div className="logos">
          <img src={logos.university.src} alt={logos.university.alt} height={64} />
          <i className="logos-sep" aria-hidden="true" />
          <img src={logos.association.src} alt={logos.association.alt} height={64} />
        </div>
        <h1 className="hero-title">{site.name}<span className="caret big" aria-hidden="true" /></h1>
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
          {Object.values(zones).map((z) => {
            const r = zoneRect(z);
            return <rect key={z.id} x={r.x} y={r.y} width={r.w} height={r.h} rx="26" fill={z.color} fillOpacity=".07" stroke={z.color} strokeOpacity=".6" strokeWidth="3" />;
          })}
          {edges.map(([a, b]) => (
            <path key={a + b} d={edgePath(a, b)} fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="6" strokeLinejoin="round" />
          ))}
          <path className="draw" d={routeD} pathLength={1} fill="none" stroke="#FF6A3D" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" />
          {stations.map((s) => (
            <rect key={s.id} x={s.x - 18} y={s.y - 18} width="36" height="36" rx="9" fill="#1B1D22" stroke={zoneOf(s).color} strokeWidth="5" />
          ))}
          <rect className="pulse" x={byId["intern"].x - 18} y={byId["intern"].y - 18} width="36" height="36" rx="9" fill="none" stroke="#FF6A3D" strokeWidth="6" />
        </svg>
      </section>
    </div>
  );
}
