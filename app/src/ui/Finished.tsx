// S08 — Kết thúc buổi. Phần tiến bộ làm ở phần 4.
import { useEffect, useRef, useState } from 'react';
import * as A from '../app.ts';
import { allSets, doneOf, doneSets, lastTime, minutes, percent } from '../rules.ts';
import { changesOf, finishWith } from '../plans.ts';
import type { Live, Session } from '../types.ts';
import { Seg, Top } from './parts.tsx';

export function Finished({ s, e }: { s: A.State; e: { a: Live; s: Session } }) {
  const x = e.s, h = useRef<HTMLHeadingElement>(null), past = A.pastOf(s).filter((p) => p.id !== e.a.id);
  const first = x.items.every((i) => !doneOf(i).length || !lastTime(past, i.ex, x.plan));
  const q = A.questions(s).find(([k]) => k === `ask:${e.a.id}`)?.[1], [save, setSave] = useState(false);
  useEffect(() => { h.current?.focus({ preventScroll: true }); }, []);
  return <main className="pg withgo">
    <Top right={<button className="txt" onClick={A.again}>Quay lại tập tiếp</button>} />
    <h1 className="num huge" ref={h} tabIndex={-1} aria-label={`${x.name}, ${percent(x)} phần trăm, ${minutes(x)} phút`}>{x.name}</h1>
    <div className="fin"><div><b className="num">{percent(x)}%</b><span>{doneSets(x)}/{allSets(x)} hiệp</span></div><div><b className="num">{minutes(x)}</b><span>phút</span></div></div>
    {s.unsaved ? null : <p>Đã lưu vào lịch sử.</p>}
    {first ? <p className="q">Lần đầu tập các bài này, chưa có gì để so.</p> : null}
    {q ? <section aria-label="Hôm nay bạn đã đổi"><h2>Hôm nay bạn đã đổi</h2><ul className="chg">{changesOf(q).map((t) => <li key={t}>{t}</li>)}</ul><Seg label="Lưu thay đổi" list={[['Chỉ hôm nay', false], ['Lưu vào plan', true]]} on={save} set={setSave} /></section> : null}
    <div className="dock"><button className="go" onClick={() => finishWith(e.a.id, save)}>{q ? (save ? 'Xong, lưu vào plan' : 'Xong, chỉ hôm nay') : 'Xong'}</button></div>
  </main>;
}
