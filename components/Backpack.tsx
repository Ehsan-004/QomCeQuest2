"use client";
import Link from "next/link";
import { useGame } from "./GameProvider";
import { stations } from "@/data/stations";
import { missions, zones, type ZoneId } from "@/data/config";
import { author } from "@/data/config";

export default function Backpack() {
  const { bagOpen, setBagOpen, state, toggleMission, reset } = useGame();
  if (!bagOpen) return null;
  const total = stations.length;
  const seen = state.visited.length;
  const pct = Math.round((seen / total) * 100);

  const zoneDone = (z: ZoneId) => stations.filter((s) => s.zone === z).every((s) => state.visited.includes(s.id));
  const badges = [
    { e: "👣", t: "اولین قدم", d: "اولین ایستگاه را دیدی", ok: seen >= 1 },
    ...(Object.keys(zones) as ZoneId[]).map((z) => ({ e: "🏅", t: `فاتح ${zones[z].name}`, d: "همه‌ی ایستگاه‌های این ناحیه", ok: zoneDone(z) })),
    { e: "✅", t: "ماموریت کامل", d: "هر ۵ کار هفته اول", ok: state.missions.length === missions.length },
    { e: "🌟", t: "کاشف کامل", d: "همه‌ی ایستگاه‌ها", ok: seen === total },
  ];

  return (
    <div className="overlay side" onClick={() => setBagOpen(false)} role="dialog" aria-modal="true" aria-label="کوله‌پشتی">
      <aside className="bag" onClick={(e) => e.stopPropagation()}>
        <div className="bag-head">
          <h2>🎒 کوله‌پشتی</h2>
          <button className="x" onClick={() => setBagOpen(false)} aria-label="بستن">✕</button>
        </div>

        <div className="prog">
          <div className="prog-top"><b>{seen} از {total} مکان کشف شد</b><span>{pct}٪</span></div>
          <div className="prog-bar"><i style={{ width: `${pct}%` }} /></div>
        </div>

        <h3>ماموریت هفته اول</h3>
        <ul className="missions">
          {missions.map((m) => (
            <li key={m.id}>
              <label>
                <input type="checkbox" checked={state.missions.includes(m.id)} onChange={() => toggleMission(m.id)} />
                <span>{m.text}</span>
              </label>
              <Link href={`/s/${m.to}`} onClick={() => setBagOpen(false)}>برو</Link>
            </li>
          ))}
        </ul>

        <h3>نشان‌ها</h3>
        <div className="badges">
          {badges.map((b) => (
            <div key={b.t} className={"badge " + (b.ok ? "ok" : "")} title={b.d}>
              <span>{b.ok ? b.e : "🔒"}</span><b>{b.t}</b>
            </div>
          ))}
        </div>

        <button className="reset" onClick={() => { if (confirm("همه‌ی پیشرفتت پاک می‌شود. مطمئنی؟")) reset(); }}>پاک کردن پیشرفت</button>
      </aside>
    </div>
  );
}
