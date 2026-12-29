// Cách viết số, tạ và ngày (QC-03, QC-04).
import type { Calc, Draft, PlanItem } from './types.ts';

export const num = (v: number) => String(v).replace('.', ',');
export const range = (a: number, b: number) => (a === b ? num(a) : `${num(a)}–${num(b)}`);
export const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
export const unit = (c: Calc) => c[0];

type Loaded = { kg?: number; band?: number };
/** Rỗng khi không tạ, không dây. */
export const load = (c: Calc, d: Loaded) => (d.kg ? `${num(d.kg)} kg${c[2] === 'mỗi tay' ? ' mỗi tay' : ''}` : d.band ? `dây ${num(d.band)} kg` : '');
const plus = (t: string) => (t ? `, ${t}` : '');
/** “7 rep, 8 kg”, “Trái 5, phải 4”. */
export const result = (c: Calc, d: Draft) => (c[1] ? `Trái ${d.l ?? d.r}, phải ${d.r}${c[0] === 'giây' ? ' giây' : ''}` : `${d.r} ${c[0]}`) + plus(load(c, d));
/** Như trên, nhưng luôn nói rõ mức, dùng khi các hiệp trong một lần tập khác mức nhau: “9 rep, không tạ”. */
export const exact = (c: Calc, d: Draft) => result(c, d) + (load(c, d) ? '' : c[2] === 'dây' ? ', không dây' : ', không tạ');
/** “7”, bài đổi bên “5/4”, trái trước. */
export const brief = (c: Calc, d: { r: number; l?: number }) => (c[1] ? `${d.l ?? d.r}/${d.r}` : `${d.r}`);
export const spec = (c: Calc, i: PlanItem) => `${i.sets} hiệp, ${range(i.lo, i.hi)} ${c[0]}${c[1] ? ' mỗi bên' : ''}${plus(load(c, i))}`;

export const date = (day: string, today: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return day === today ? 'hôm nay' : `${d}/${m}${day.slice(0, 4) === today.slice(0, 4) ? '' : `/${y}`}`;
};
export const first = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
