// Chúc mừng ở S08: mỗi bài một đoạn của vòng tròn, đoạn xanh là phần đã xong. Giấy màu chỉ có khi trọn buổi.
import type { ReactNode } from 'react';
import { doneOf, inOrder } from '../rules.ts';
import type { Session } from '../types.ts';

const R = 132, LONG = 2 * Math.PI * R, GAP = 7;
/** Vị trí cố định, rải quanh vòng tròn, để ảnh và máy tắt chuyển động vẫn đẹp. */
const BITS = Array.from({ length: 34 }, (_, n) => { const a = n * 2.39996, r = 152 + (n * 37) % 64; return { x: Math.cos(a) * r * 1.02, y: Math.min(138, Math.sin(a) * r * .86), t: (n * 53) % 180, k: n % 4 }; });
export function Party({ s, on, children }: { s: Session; on: boolean; children: ReactNode }) {
  const l = inOrder(s).map((i) => { const n = doneOf(i).length; return { id: i.id, n, all: i.closed ? n : Math.max(i.sets, n) }; }).filter((i) => i.all), sum = l.reduce((n, i) => n + i.all, 0), one = (LONG - GAP * l.length) / sum; let at = 0;
  return <div className="party" aria-hidden="true">
    {on ? BITS.map((b, n) => <i key={n} className={`bit bit${b.k}`} style={{ transform: `translate(${b.x}px, ${b.y}px) rotate(${b.t}deg)`, animationDelay: `${350 + n * 12}ms` }} />) : null}
    <div className="disc">{children}</div>
    <svg viewBox="-150 -150 300 300">{l.map((i) => { const w = i.all * one, x = at; at += w + GAP; return <g key={i.id}><circle r={R} strokeDasharray={`${w} ${LONG}`} strokeDashoffset={-x} /><circle className="ok" r={R} strokeDasharray={`${w * i.n / i.all} ${LONG}`} strokeDashoffset={-x} /></g>; })}</svg>
  </div>;
}
