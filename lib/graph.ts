import { stations, edges, type Station } from "@/data/stations";
import { zones, type Zone } from "@/data/config";

export type Dir = "up" | "down" | "left" | "right";
export const DIRS: Dir[] = ["up", "right", "down", "left"];
const VEC: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export const byId: Record<string, Station> = Object.fromEntries(stations.map((s) => [s.id, s]));
export const zoneOf = (s: Station): Zone => zones[s.zone];

const adj: Record<string, string[]> = {};
for (const s of stations) adj[s.id] = [];
for (const [a, b] of edges) {
  adj[a].push(b);
  adj[b].push(a);
}

// هر همسایه را به نزدیک‌ترین جهت (بالا/پایین/چپ/راست) نسبت می‌دهیم
export const links: Record<string, Partial<Record<Dir, string>>> = {};
for (const s of stations) {
  const pairs: { id: string; dir: Dir; score: number }[] = [];
  for (const nid of adj[s.id]) {
    const n = byId[nid];
    const dx = n.x - s.x, dy = n.y - s.y, len = Math.hypot(dx, dy) || 1;
    for (const dir of DIRS) pairs.push({ id: nid, dir, score: (dx * VEC[dir][0] + dy * VEC[dir][1]) / len });
  }
  pairs.sort((a, b) => b.score - a.score);
  const out: Partial<Record<Dir, string>> = {};
  const used = new Set<string>();
  for (const p of pairs) {
    if (out[p.dir] || used.has(p.id)) continue;
    out[p.dir] = p.id;
    used.add(p.id);
  }
  links[s.id] = out;
}

export function findPath(from: string, to: string): string[] {
  if (from === to) return [from];
  const prev: Record<string, string | null> = { [from]: null };
  const q = [from];
  while (q.length) {
    const c = q.shift()!;
    if (c === to) break;
    for (const n of adj[c]) if (!(n in prev)) { prev[n] = c; q.push(n); }
  }
  if (!(to in prev)) return [from, to];
  const path: string[] = [];
  for (let c: string | null = to; c; c = prev[c]) path.unshift(c);
  return path;
}
