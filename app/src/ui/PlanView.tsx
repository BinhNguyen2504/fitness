// S02 — Xem buổi.
import * as A from '../app.ts';
import { spec } from '../fmt.ts';
import { openEdit } from '../plans.ts';
import { Thumb, Top } from './parts.tsx';

export function PlanView({ s, id, desk }: { s: A.State; id: string; desk: boolean }) {
  const p = A.planOf(s, id); if (!p) return null;
  return <main className="pg withgo">
    <Top left={<button className="txt" onClick={A.back}>Buổi khác</button>} right={<button className="txt" onClick={() => openEdit(id)}>Sửa</button>} />
    <h1 className="num huge">{p.name}</h1>
    {p.items.length ? <p className="q">{p.items.length} bài, {p.items.reduce((n, i) => n + i.sets, 0)} hiệp</p> : <><p>Buổi này chưa có bài.</p><button className="btn wide" onClick={() => openEdit(id)}>Sửa</button></>}
    {p.items.map((i, n) => { const e = A.look(i.ex); return <div key={i.id}>
      {i.sec !== p.items[n - 1]?.sec ? <h2 className="grp">{i.sec}</h2> : null}
      {e ? <button className="exr" onClick={() => A.openGuide(i.ex)}><Thumb ex={i.ex} /><span className="tx"><b>{e.name}</b><span className="q">{spec(e.calc, i)}</span></span></button> : <div className="exr"><Thumb ex={i.ex} /><b>Bài chưa tải về máy</b></div>}
    </div>; })}
    {p.items.length ? <div className="dock">{desk ? <p className="q">Mở ứng dụng trên iPhone để tập buổi này.</p> : <button className="go" onClick={() => A.start(id)}>Bắt đầu tập</button>}</div> : null}
  </main>;
}
