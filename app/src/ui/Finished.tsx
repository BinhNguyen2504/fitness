// S08 — Kết thúc buổi.
import { useEffect, useRef, useState } from 'react';
import * as A from '../app.ts';
import { allSets, dayOf, doneOf, doneSets, minutes, percent } from '../rules.ts';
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
  const whole = doneSets(x) >= allSets(x), week = past.filter((p) => p.s.day > dayOf(Date.now() - ((new Date().getDay() + 6) % 7 + 1) * 864e5)).length + 1;
  useEffect(() => { h.current?.focus({ preventScroll: true }); }, []);
  return <main className="pg withgo">
    <div className={`hero wall win h${hueOf(s.docs, e.s.plan)}`}>
    <Top right={erased ? null : <button className="txt ico" onClick={A.again}><Icon k="undo" />Quay lại tập tiếp</button>} />
    <Party s={x} on={whole}>{hasBody(body) ? <Body p={body} /> : null}</Party>
    <p className="cheer">{whole ? 'Trọn vẹn cả buổi!' : 'Xong buổi tập!'}</p>
    <h1 className="num huge" ref={h} tabIndex={-1} aria-label={`${x.name}, ${percent(x)} phần trăm, ${minutes(x)} phút`}>{x.name}</h1>
    <div className="fin"><div><b className="num">{percent(x)}%</b><span>{doneSets(x)}/{allSets(x)} hiệp</span></div><div><b className="num">{minutes(x)}</b><span>phút</span></div><div><b className="num">{rows.length}</b><span>bài tiến bộ</span></div></div>
    <p className="nth">Buổi thứ {week} trong tuần này</p></div>
    {s.unsaved ? null : erased ? <p role="alert">Buổi này đã bị xóa trên thiết bị khác nên không còn trong lịch sử.</p> : <p>{navigator.onLine ? 'Đã lưu vào lịch sử.' : 'Đã lưu trên máy, sẽ gửi khi có mạng.'}</p>}
    {first ? <p className="q">Lần đầu tập các bài này, chưa có gì để so.</p> : rows.length ? <section>
      <h2>Tiến bộ so với lần trước</h2>
      {rows.map(({ item, lines }) => <div key={item.ex} className="gain up"><Icon k="up" /><span>{A.title(item)}</span><b>{lines.map(t => <span key={t}>{t}</span>)}</b></div>)}
    </section> : <p className="q">Lần này chưa có bài nào hơn lần trước.</p>}
    {q ? <section aria-label="Hôm nay bạn đã đổi"><h2>Hôm nay bạn đã đổi</h2><ul className="chg">{changesOf(q).map((t) => <li key={t}>{t}</li>)}</ul><Seg label="Lưu thay đổi" list={[['Chỉ hôm nay', false], ['Lưu vào plan', true]]} on={save} set={setSave} /></section> : null}
    <div className="dock"><button className="go" onClick={() => finishWith(e.a.id, save)}>{q ? (save ? 'Xong, lưu vào plan' : 'Xong, chỉ hôm nay') : 'Xong'}</button></div>
  </main>;
}
