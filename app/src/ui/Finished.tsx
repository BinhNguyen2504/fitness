// S08 — Kết thúc buổi. Phần 1 chưa có tiến bộ (phần 4) và chưa đổi bài được (phần 3), nên không hỏi lưu plan.
import { useEffect, useRef } from 'react';
import * as A from '../app.ts';
import { allSets, doneOf, doneSets, lastTime, minutes, percent } from '../rules.ts';
import type { Live, Session } from '../types.ts';
import { Top } from './parts.tsx';

export function Finished({ s, e }: { s: A.State; e: { a: Live; s: Session } }) {
  const x = e.s, h = useRef<HTMLHeadingElement>(null), past = A.pastOf(s).filter((p) => p.id !== e.a.id);
  const first = x.items.every((i) => !doneOf(i).length || !lastTime(past, i.ex, x.plan));
  useEffect(() => { h.current?.focus({ preventScroll: true }); }, []);
  return <main className="pg withgo">
    <Top right={<button className="txt" onClick={A.again}>Quay lại tập tiếp</button>} />
    <h1 className="num huge" ref={h} tabIndex={-1} aria-label={`${x.name}, ${percent(x)} phần trăm, ${minutes(x)} phút`}>{x.name}</h1>
    <div className="fin"><div><b className="num">{percent(x)}%</b><span>{doneSets(x)}/{allSets(x)} hiệp</span></div><div><b className="num">{minutes(x)}</b><span>phút</span></div></div>
    {s.unsaved ? null : <p>Đã lưu vào lịch sử.</p>}
    {first ? <p className="q">Lần đầu tập các bài này, chưa có gì để so.</p> : null}
    <div className="dock"><button className="go" onClick={A.close}>Xong</button></div>
  </main>;
}
