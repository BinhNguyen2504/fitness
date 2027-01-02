// Cột kết quả tốt nhất của từng lần tập, cũ bên trái, mới bên phải. Chỉ so rep hoặc giây, không nhân với tạ.
import { Fragment } from 'react';
import { tr } from '../i18n.ts';
import { brief, date, load, unitName } from '../fmt.ts';
import { bars, type timesOf } from '../rules.ts';

export function Trend({ times, today }: { times: ReturnType<typeof timesOf>; today: string }) {
  const l = times.slice(0, 8).reverse().map((t) => { const all = (d: (typeof t.sets)[number]) => d.r + (d.l ?? 0), top = t.sets.reduce((a, b) => (all(b) > all(a) ? b : a)); return { id: t.id, day: t.day, v: all(top), show: brief(t.calc, top), kg: load(t.calc, top) }; });
  if (l.length < 2) return null;
  const high = bars(l.map((x) => x.v), 92), c = times[0]!.calc;
  return <figure className="trend"><figcaption>{tr`${unitName(c[0])} cao nhất mỗi lần`}</figcaption>
    <div>{l.map((x, n) => <span key={x.id} className={`${n === l.length - 1 ? 'new' : ''} ${l.length > 4 && (l.length - 1 - n) % 2 ? 'skip' : ''}`}><b>{x.show.split('/').map((v, k) => <Fragment key={k}>{k ? <>/<wbr /></> : null}{v}</Fragment>)}</b><i style={{ height: `${high[n]}px` }} /><small>{x.day === today ? tr('nay') : date(x.day, today)}</small></span>)}</div>
  </figure>;
}
