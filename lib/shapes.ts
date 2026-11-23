import { byId } from "./graph";
import type { Zone } from "@/data/config";

type P = [number, number];
type XY = { x: number; y: number };

// مسیر «مترویی»: افقی/عمودی + یک خم ۴۵ درجه
export function orthPts(a: XY, b: XY): P[] {
  const dx = b.x - a.x, dy = b.y - a.y;
  const ax = Math.abs(dx), ay = Math.abs(dy), sx = Math.sign(dx), sy = Math.sign(dy);
  if (ax >= ay) {
    const h = (ax - ay) / 2;
    return [[a.x, a.y], [a.x + sx * h, a.y], [b.x - sx * h, b.y], [b.x, b.y]];
  }
  const v = (ay - ax) / 2;
  return [[a.x, a.y], [a.x, a.y + sy * v], [b.x, b.y - sy * v], [b.x, b.y]];
}
export const pathOf = (pts: P[]) => "M" + pts.map((p) => `${Math.round(p[0])} ${Math.round(p[1])}`).join("L");
export const edgePath = (a: string, b: string) => pathOf(orthPts(byId[a], byId[b]));

export function chainPath(ids: string[]) {
  let pts: P[] = [];
  for (let i = 0; i < ids.length - 1; i++) {
    const seg = orthPts(byId[ids[i]], byId[ids[i + 1]]);
    pts = pts.concat(i ? seg.slice(1) : seg);
  }
  return pathOf(pts);
}

export function zoneRect(z: Zone) {
  const w = z.rx * 2 * 0.86, h = z.ry * 2 * 0.92;
  return { x: z.cx - w / 2, y: z.cy - h / 2, w, h };
}
// جای برچسب ناحیه (ناحیه‌ی میدان زندگی بالایش شلوغ است، پس پایین می‌رود)
export function zoneLabel(z: Zone) {
  const r = zoneRect(z);
  return z.id === "square" ? { x: z.cx + 60, y: r.y + r.h - 50 } : { x: z.cx, y: r.y + 44 };
}
