// Cột kết quả tốt nhất của từng lần tập, cũ bên trái, mới bên phải. Chỉ so rep hoặc giây, không nhân với tạ.
import { brief, date, load } from '../fmt.ts';
import type { timesOf } from '../rules.ts';

export function Trend({ times, today }: { times: ReturnType<typeof timesOf>; today: string }) {
  const l = times.slice(0, 8).reverse().map((t) => { const all = (d: (typeof t.sets)[number]) => d.r + (d.l ?? 0), top = t.sets.reduce((a, b) => (all(b) > all(a) ? b : a)); return { id: t.id, day: t.day, v: all(top), show: brief(t.calc, top), kg: load(t.calc, top).replace(' mỗi tay', '') }; });
  if (l.length < 2) return null;
  const max = Math.max(...l.map((x) => x.v)), c = times[0]!.calc;
  return <figure className="trend"><figcaption>{c[0] === 'giây' ? 'Giây' : 'Rep'} cao nhất mỗi lần</figcaption>
    <div>{l.map((x, n) => <span key={x.id} className={n === l.length - 1 ? 'new' : ''}><b>{x.show}</b><i style={{ height: `${Math.max(6, Math.round(92 * x.v / max))}px` }} /><small>{date(x.day, today) === 'hôm nay' ? 'nay' : date(x.day, today)}</small></span>)}</div>
  </figure>;
}
