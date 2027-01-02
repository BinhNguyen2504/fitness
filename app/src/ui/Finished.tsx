// S08 — Kết thúc buổi.
import { tr } from '../i18n.ts';
import { useEffect, useRef, useState } from 'react';
import * as A from '../app.ts';
import { allSets, dayOf, doneOf, doneSets, minutes, percent, weekPlace } from '../rules.ts';
import { progress, visible } from '../history.ts';
import { changesOf, finishWith } from '../plans.ts';
import type { Live, Plan, Session } from '../types.ts';
import { hueOf } from '../hue.ts';
import { Body, hasBody } from './Body.tsx';
import { Icon } from './Icon.tsx';
import { Party } from './Party.tsx';
import { Seg, Top } from './parts.tsx';

export function Finished({ s, e }: { s: A.State; e: { a: Live; s: Session; gone?: boolean } }) {
  const x = visible(e.s), h = useRef<HTMLHeadingElement>(null), past = A.pastOf(s).filter((p) => p.id !== e.a.id);
  const { first, rows } = progress(x, past);
  const q = A.questions(s).find(([k]) => k === `ask:${e.a.id}`)?.[1], [save, setSave] = useState(false);
  const body = { items: x.items.filter((i) => doneOf(i).length) } as unknown as Plan; // chỉ tô cơ của những bài đã tập hôm nay
  const erased = e.gone || s.docs.some((d) => d.kind === 'session' && d.id === e.a.id && d.deleted); // máy khác xóa trong lúc máy này tập tiếp: lệnh xóa thắng (QC-10), nhưng phải nói ra
  const whole = doneSets(x) >= allSets(x), { nth, ago } = weekPlace(x, past, dayOf(Date.now()));
  useEffect(() => { h.current?.focus({ preventScroll: true }); }, []);
  return <main className="pg withgo">
    <div className={`hero wall win h${hueOf(s.docs, e.s.plan)}`}>
    <Top right={erased ? null : <button className="txt ico" onClick={A.again}><Icon k="undo" />{tr('Quay lại tập tiếp')}</button>} />
    <Party s={x} on={whole}>{hasBody(body) ? <Body p={body} /> : null}</Party>
    <p className="cheer">{whole ? tr('Trọn vẹn cả buổi!') : tr('Xong buổi tập!')}</p>
    <h1 className="num huge" ref={h} tabIndex={-1} aria-label={tr`${x.name}, ${percent(x)} phần trăm, ${minutes(x)} phút`}>{x.name}</h1>
    <div className="fin"><div><b className="num">{percent(x)}%</b><span>{tr`${doneSets(x)}/${allSets(x)} hiệp`}</span></div><div><b className="num">{minutes(x)}</b><span>{tr('phút')}</span></div><div><b className="num">{rows.length}</b><span>{tr('bài tiến bộ')}</span></div></div>
    {ago > 1 || ago < 0 ? null : <p className="nth">{ago ? tr`Buổi thứ ${nth} trong tuần trước` : tr`Buổi thứ ${nth} trong tuần này`}</p>}</div>
    {s.unsaved ? null : erased ? <p role="alert">{tr('Buổi này đã bị xóa trên thiết bị khác nên không còn trong lịch sử.')}</p> : <p>{navigator.onLine ? tr('Đã lưu vào lịch sử.') : tr('Đã lưu trên máy, sẽ gửi khi có mạng.')}</p>}
    {first ? <p className="q">{tr('Lần đầu tập các bài này, chưa có gì để so.')}</p> : rows.length ? <section>
      <h2>{tr('Tiến bộ so với lần trước')}</h2>
      {rows.map(({ item, lines }) => <div key={item.ex} className="gain up"><Icon k="up" /><span>{A.title(item)}</span><b>{lines.map(t => <span key={t}>{t}</span>)}</b></div>)}
    </section> : <p className="q">{tr('Lần này chưa có bài nào hơn lần trước.')}</p>}
    {q ? <section aria-label={tr('Hôm nay bạn đã đổi')}><h2>{tr('Hôm nay bạn đã đổi')}</h2><ul className="chg">{changesOf(q).map((t) => <li key={t}>{t}</li>)}</ul><Seg label={tr('Lưu thay đổi')} list={[[tr('Chỉ hôm nay'), false], [tr('Lưu vào plan'), true]]} on={save} set={setSave} /></section> : null}
    <div className="dock"><button className="go" onClick={() => finishWith(e.a.id, save)}>{q ? (save ? tr('Xong, lưu vào plan') : tr('Xong, chỉ hôm nay')) : tr('Xong')}</button></div>
  </main>;
}
