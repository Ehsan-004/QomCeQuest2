import { stations, type Station } from "@/data/stations";
import { getContent } from "@/data/content";
import { zones } from "@/data/config";
import { stripTags } from "./rich";

const DIGITS = "۰۱۲۳۴۵۶۷۸۹";
export function norm(s: string) {
  return s
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[ۀة]/g, "ه")
    .replace(/[\u064B-\u065F\u0670]/g, "").replace(/[\u200c\u200f]/g, " ")
    .replace(/[۰-۹]/g, (d) => String(DIGITS.indexOf(d)))
    .toLowerCase().replace(/\s+/g, " ").trim();
}

const index = stations.map((s) => {
  const c = getContent(s);
  return {
    s,
    title: norm(s.title),
    keys: norm(s.keywords.join(" ")),
    zone: norm(zones[s.zone].name),
    summary: norm(s.summary),
    body: norm(stripTags(c.body + " " + (c.more ?? ""))),
  };
});

export function search(q: string): Station[] {
  const tokens = norm(q).split(" ").filter(Boolean);
  if (!tokens.length) return stations;
  const out: { s: Station; score: number }[] = [];
  for (const r of index) {
    let total = 0, ok = true;
    for (const t of tokens) {
      let sc = 0;
      if (r.title.includes(t)) sc = r.title.startsWith(t) ? 10 : 8;
      else if (r.keys.includes(t)) sc = 6;
      else if (r.zone.includes(t)) sc = 3;
      else if (r.summary.includes(t)) sc = 2;
      else if (r.body.includes(t)) sc = 1;
      if (!sc) { ok = false; break; }
      total += sc;
    }
    if (ok) out.push({ s: r.s, score: total });
  }
  return out.sort((a, b) => b.score - a.score).map((x) => x.s);
}