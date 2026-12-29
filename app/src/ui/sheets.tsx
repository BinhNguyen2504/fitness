// B01 — Danh sách bài. B02 — Sửa kết quả. B01b (đổi bài) và B03 (chọn bài) làm ở phần 3.
import { useState } from 'react';
import * as A from '../app.ts';
import { brief, num, result } from '../fmt.ts';
import * as R from '../rules.ts';
import type { Draft, Live } from '../types.ts';
import { Full, Sheet, Stepper, Thumb } from './parts.tsx';

export function ListSheet({ a }: { a: Live }) {
  return <Sheet kind="list" label="Danh sách bài" onClose={A.closeSheet}>
    <div className="grip"><h2 className="nm">{a.s.name}</h2><button className="txt" onClick={A.closeSheet}>Đóng</button></div>
    <p className="q">{R.doneSets(a.s)}/{R.allSets(a.s)} hiệp, {R.doneItems(a.s)}/{R.open(a.s).length} bài, {R.percent(a.s)}%</p>
    <div className="scr"><Full />{R.inOrder(a.s).map((i) => { const l = R.doneOf(i); return i.closed
      ? <div key={i.id} className="old"><span className="q">{i.name}, đã thay</span><div className="tiles"><div className="row">{l.map((d, k) => <button key={d.id} className="tile" aria-label={`Sửa hiệp ${k + 1}, đang là ${result(i.calc, d)}`} onClick={() => A.openSheet({ k: 'num', item: i.id, set: d.id })}>{brief(i.calc, d)}</button>)}</div></div></div>
      : <button key={i.id} className={`exr ${i.id === a.cur ? 'cur' : ''} ${R.full(i) ? 'ok' : ''}`} aria-current={i.id === a.cur || undefined} onClick={() => A.openItem(i.id)}>
        <Thumb ex={i.ex} /><span className="tx"><b>{i.name}</b><span className="mini"><i style={{ width: `${(l.length / i.sets) * 100}%` }} /></span></span><b>{i.skip ? 'Bỏ qua' : `${l.length}/${i.sets}`}</b>
      </button>; })}</div>
    <button className="btn wide" onClick={A.finish}>Kết thúc buổi</button>
  </Sheet>;
}

export function NumSheet({ s, a, item, set }: { s: A.State; a: Live; item: string; set: string | null }) {
  const i = R.itemOf(a.s, item), l = R.doneOf(i), k = set ? l.findIndex((x) => x.id === set) : l.length, old = set ? l[k] : undefined;
  const [d, put] = useState<Draft>(() => (old ? { r: old.r, ...(old.l === undefined ? {} : { l: old.l }), kg: old.kg, band: old.band } : a.draft));
  const [by, side, kind] = i.calc, p = R.before(A.pastOf(s), a.s, i, k), g = A.gear(s), some = kind === 'mỗi tay' || kind === 'đeo';
  const kgs = [0, ...g.kgs], [other, setOther] = useState(some && !kgs.includes(d.kg)), bands = [...new Set([0, ...g.bands, d.band])].sort((x, y) => x - y);
  const chip = (t: string, on: boolean, f: () => void) => <button key={t} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={f}>{t}</button>;
  return <Sheet kind="num-sheet" label="Sửa kết quả" onClose={A.closeSheet}>
    <div className="grip"><h2 className="nm">{set ? `Sửa hiệp ${k + 1}, ${i.name}` : `Hiệp ${k + 1}, chưa ghi`}</h2><button className="txt" onClick={A.closeSheet}>Hủy</button></div>
    <div className="scr"><Full />
      <p className="q">{p ? `Lần trước: ${result(i.calc, p)}` : 'Chưa có lần trước.'}</p>
      {!set && by === 'giây' ? null : side
        ? <div className="pair">{(['l', 'r'] as const).map((f) => <div key={f} className="sd"><b>{f === 'l' ? 'Trái' : 'Phải'}</b><Stepper big field={f} v={d[f] ?? d.r} unit={by} label={`${by} bên ${f === 'l' ? 'trái' : 'phải'}`} onChange={(v) => put((o) => ({ ...o, [f]: v }))} /></div>)}</div>
        : <Stepper big field="r" v={d.r} unit={by} label={by} onChange={(v) => put((o) => ({ ...o, r: v }))} />}
      {some ? <>
        <div className="chips">{kgs.map((v) => chip(v ? `${num(v)} kg` : 'Không tạ', !other && d.kg === v, () => { setOther(false); put((o) => ({ ...o, kg: v, band: 0 })); }))}{chip('Khác', other, () => setOther(true))}</div>
        {other ? <Stepper field="kg" v={d.kg} step={0.5} unit={kind === 'đeo' ? 'kg đeo' : 'kg mỗi tay'} label="số kg" onChange={(v) => put((o) => ({ ...o, kg: v, band: 0 }))} /> : null}
        <p className="q">{kind === 'đeo' ? 'Tổng số tạ đeo.' : 'Số kg mỗi tay.'}</p>
      </> : kind === 'dây' ? <>
        <div className="chips">{bands.map((v) => chip(v ? `Dây ${num(v)} kg` : 'Không dây', d.band === v, () => put((o) => ({ ...o, band: v, kg: 0 }))))}</div>
        <p className="q">Dây trợ lực, số kg là lực đỡ của dây.</p>
      </> : null}
    </div>
    <button className="go" onClick={() => A.saveNum(d)}>Xong</button>
    <div className="away" />
  </Sheet>;
}
