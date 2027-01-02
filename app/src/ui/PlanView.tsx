// S02 — Xem buổi.
import * as A from '../app.ts';
import { spec } from '../fmt.ts';
import { openEdit } from '../plans.ts';
import { hueOf } from '../hue.ts';
import { doneSets, minutes } from '../rules.ts';
import { Body, hasBody } from './Body.tsx';
import { Icon } from './Icon.tsx';
import { Thumb, Top } from './parts.tsx';

export function PlanView({ s, id, desk }: { s: A.State; id: string; desk: boolean }) {
  const p = A.planOf(s, id); if (!p) return null;
  const last = A.pastOf(s).find((h) => h.s.plan === id && doneSets(h.s) > 0);
  return <main className="pg withgo">
    <div className={`hero wall h${hueOf(s.docs, id)}`}>
      <Top left={<button className="txt ico" onClick={A.back}><Icon k="back" />Buổi khác</button>} right={<button className="txt ico" onClick={() => openEdit(id)}><Icon k="edit" />Sửa</button>} />
      {hasBody(p) ? <div className="heroFig"><Body p={p} /></div> : null}
      <h1 className="num huge">{p.name}</h1>
    {p.items.length ? <p className="facts"><span>{p.items.length} bài, {p.items.reduce((n, i) => n + i.sets, 0)} hiệp</span>{last ? <span>Lần trước {minutes(last.s)} phút</span> : null}</p> : null}
    </div>
    {p.items.length ? null : <><p>Buổi này chưa có bài.</p><button className="btn wide" onClick={() => openEdit(id)}>Sửa</button></>}
    {p.items.map((i, n) => { const e = A.look(i.ex); return <div key={i.id}>
      {i.sec !== p.items[n - 1]?.sec ? <h2 className="grp">{i.sec}</h2> : null}
      {e ? <button className="exr" onClick={() => A.openGuide(i.ex)}><Thumb ex={i.ex} /><span className="tx"><b>{e.name}</b><span className="q">{spec(e.calc, i)}</span></span></button> : <div className="exr"><Thumb ex={i.ex} /><b>Bài chưa tải về máy</b></div>}
    </div>; })}
    {p.items.length ? <div className="dock">{desk ? <p className="q">Mở ứng dụng trên iPhone để tập buổi này.</p> : <button className="go" onClick={() => A.start(id)}>Bắt đầu tập</button>}</div> : null}
  </main>;
}
