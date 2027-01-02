// B01 — Danh sách bài. B01b — Đổi bài hôm nay. B02 — Sửa kết quả. B03 — Chọn bài.
import { tr } from '../i18n.ts';
import { useEffect, useState } from 'react';
import * as A from '../app.ts';
import { brief, gearText, lower, num, result, unit, word } from '../fmt.ts';
import { everyone, names } from '../library.ts';
import * as P from '../plans.ts';
import * as R from '../rules.ts';
import * as Records from '../records.ts';
import type { Draft, Exercise, Live, Session } from '../types.ts';
import { Full, Grab, Sheet, Stepper, Thumb, useDrag } from './parts.tsx';

export function ListSheet({ a }: { a: Live }) {
  return <Sheet kind="list" label={tr('Danh sách bài')} onClose={A.closeSheet}>
    <div className="grip"><h2 className="nm">{a.s.name}</h2><span className="acts"><button className="txt" onClick={() => P.openSwap()}>{tr('Đổi bài')}</button><button className="txt" onClick={A.closeSheet}>{tr('Đóng')}</button></span></div>
    <p className="q">{tr`${R.doneSets(a.s)}/${R.allSets(a.s)} hiệp, ${R.doneItems(a.s)}/${R.open(a.s).length} bài, ${R.percent(a.s)}%`}</p>
    <div className="scr"><Full />{R.inOrder(a.s).map((i) => { const l = R.doneOf(i); return i.closed && !l.length ? null : i.closed
      ? <div key={i.id} className="old"><span className="q">{tr`${A.title(i)}, đã thay`}</span><div className="tiles"><div className="row">{l.map((d, k) => <button key={d.id} className="tile" aria-label={tr`Sửa hiệp ${k + 1}, đang là ${result(i.calc, d)}`} onClick={() => A.openSheet({ k: 'num', item: i.id, set: d.id })}>{brief(i.calc, d)}</button>)}</div></div></div>
      : <button key={i.id} className={`exr ${i.id === a.cur ? 'cur' : ''} ${R.full(i) ? 'ok' : ''}`} aria-current={i.id === a.cur || undefined} onClick={() => A.openItem(i.id)}>
        <Thumb ex={i.ex} /><span className="tx"><b>{A.title(i)}</b><span className="mini"><i style={{ width: `${(l.length / i.sets) * 100}%` }} /></span></span><b>{i.skip ? tr('Bỏ qua') : `${l.length}/${i.sets}`}</b>
      </button>; })}</div>
    <button className="btn wide" onClick={A.finish}>{tr('Kết thúc buổi')}</button>
  </Sheet>;
}

export function NumSheet({ s, a, item, set }: { s: A.State; a: Live | { s: Session }; item: string; set: string | null }) {
  const i = R.itemOf(a.s, item), l = R.doneOf(i), k = set ? l.findIndex((x) => x.id === set) : l.length, old = set ? l[k] : undefined;
  const [d, put] = useState<Draft>(() => (old ? { r: old.r, ...(old.l === undefined ? {} : { l: old.l }), kg: old.kg, band: old.band } : 'draft' in a ? a.draft : { r: 0, kg: 0, band: 0 }));
  const history = !('draft' in a);
  const [by, side, kind] = i.calc, p = R.before(A.pastOf(s).filter(x => !history || x.s.start < a.s.start), a.s, i, k), g = A.gear(s), some = kind === 'mỗi tay' || kind === 'đeo';
  const kgs = [0, ...g.kgs], [other, setOther] = useState(some && !kgs.includes(d.kg)), bands = [...new Set([0, ...g.bands, d.band])].sort((x, y) => x - y);
  const chip = (t: string, on: boolean, f: () => void) => <button key={t} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={f}>{t}</button>;
  return <Sheet kind="num-sheet" label={tr('Sửa kết quả')} onClose={A.closeSheet}>
    <div className="grip"><h2 className="nm">{set ? tr`Sửa hiệp ${k + 1}, ${A.title(i)}` : tr`Hiệp ${k + 1}, chưa ghi`}</h2><button className="txt" onClick={A.closeSheet}>{tr('Hủy')}</button></div>
    <div className="scr"><Full />
      <p className="q">{p ? tr`Lần trước: ${result(i.calc, p)}` : tr('Chưa có lần trước.')}</p>
      {!set && by === 'giây' ? null : side
        ? <div className="pair">{(['l', 'r'] as const).map((f) => <div key={f} className="sd"><b>{f === 'l' ? tr('Trái') : tr('Phải')}</b><Stepper big field={f} v={d[f] ?? d.r} unit={unit(by)} label={f === 'l' ? tr`${unit(by)} bên trái` : tr`${unit(by)} bên phải`} onChange={(v) => put((o) => ({ ...o, [f]: v }))} /></div>)}</div>
        : <Stepper big field="r" v={d.r} unit={unit(by)} label={unit(by)} onChange={(v) => put((o) => ({ ...o, r: v }))} />}
      {some ? <>
        <div className="chips">{kgs.map((v) => chip(v ? `${num(v)} kg` : tr('Không tạ'), !other && d.kg === v, () => { setOther(false); put((o) => ({ ...o, kg: v, band: 0 })); }))}{chip(tr('Khác'), other, () => setOther(true))}</div>
        {other ? <Stepper field="kg" v={d.kg} step={0.5} unit={kind === 'đeo' ? tr('kg đeo') : tr('kg mỗi tay')} label={tr('số kg')} onChange={(v) => put((o) => ({ ...o, kg: v, band: 0 }))} /> : null}
        <p className="q">{kind === 'đeo' ? tr('Tổng số tạ đeo.') : tr('Số kg mỗi tay.')}</p>
      </> : kind === 'dây' ? <>
        <div className="chips">{bands.map((v) => chip(v ? tr`Dây ${num(v)} kg` : tr('Không dây'), d.band === v, () => put((o) => ({ ...o, band: v, kg: 0 }))))}</div>
        <p className="q">{tr('Dây trợ lực, số kg là lực đỡ của dây.')}</p>
      </> : null}
      {history ? <button className="btn wide" onClick={Records.remove}>{tr('Xóa hiệp này')}</button> : null}
    </div>
    <button className="go" onClick={() => history ? Records.save(d) : A.saveNum(d)}>{tr('Xong')}</button>
    <div className="away" />
  </Sheet>;
}

/** B01b. Xong về thẳng S03. */
export function SwapSheet({ a, open }: { a: Live; open: string | null }) {
  const l = R.open(a.s), { box, grab, style } = useDrag((from, to) => P.moveToday(l[from]!.id, to));
  useEffect(() => { if (open) box.current?.querySelector(`[data-row="${CSS.escape(open)}"]`)?.scrollIntoView({ block: 'nearest' }); }, [open]);
  return <Sheet kind="list" label={tr('Đổi bài hôm nay')} onClose={A.closeSheet}>
    <div className="grip"><h2 className="nm">{tr('Đổi bài hôm nay')}</h2><button className="txt" onClick={A.closeSheet}>{tr('Xong')}</button></div>
    <p className="q">{tr('Chạm một bài để thay, bỏ qua hoặc đổi số hiệp. Cuối buổi mới hỏi có lưu vào plan không.')}</p>
    <div className="scr"><Full /><div ref={box}>{l.map((i, k) => { const n = R.doneOf(i).length, on = open === i.id, full = R.full(i); return <div key={i.id} data-row={i.id} className={`ei ${on ? 'op' : ''}`} style={style(k)}>
      <div className="eh"><Grab {...grab(k)} /><button className="er1" aria-expanded={on} onClick={() => P.openSwap(on ? null : i.id)}><Thumb ex={i.ex} /><b className="wide1">{A.title(i)}</b><b>{i.skip ? tr('Bỏ qua') : `${n}/${i.sets}`}</b></button></div>
      {on ? <div className="flds">
        {full ? null : <div className="duo"><button className="btn" onClick={() => A.openSheet({ k: 'pick', item: i.id })}>{tr('Thay bài')}</button><button className="btn" onClick={() => P.skip(i.id, !i.skip)}>{i.skip ? tr('Không bỏ qua') : tr('Bỏ qua')}</button></div>}
        <div className="fld"><span>{tr('Số hiệp hôm nay')}</span><Stepper field="sets" v={i.sets} label={tr`số hiệp hôm nay, ${A.title(i)}`} onChange={(v) => P.setsToday(i.id, v)} /></div>
        <div className="acts"><button className="txt" disabled={!k} onClick={() => P.moveToday(i.id, k - 1)}>{tr('Lên')}</button><button className="txt" disabled={k === l.length - 1} onClick={() => P.moveToday(i.id, k + 1)}>{tr('Xuống')}</button></div>
      </div> : null}
    </div>; })}</div></div>
    <button className="btn wide" onClick={() => A.openSheet({ k: 'pick' })}>{tr('Thêm bài')}</button>
  </Sheet>;
}

/** B03, dùng cho buổi đang tập và cho S06. */
export function PickSheet({ s, title, note, group, hide, has, pick, close }: { s: A.State; title: string; note?: string; group?: string; hide?: string; has: Set<string>; pick: (ex: string) => void; close: () => void }) {
  const [q, setQ] = useState(''), l = everyone(s.docs).filter((e) => e.id !== hide && R.finds(names(e), q)), near = group ? l.filter((e) => e.group === group) : [], rest = l.filter((e) => !near.includes(e));
  const row = (e: Exercise) => <button key={e.id} className="exr" onClick={() => pick(e.id)}><Thumb ex={e.id} /><span className="tx"><b>{e.name}</b><span className="q">{[e.own ? tr('Bài của tôi') : `${gearText(e.gear)}${e.move ? tr(', có 3D') : ''}`, has.has(e.id) ? tr('Đã có trong buổi') : ''].filter(Boolean).join('. ')}</span></span></button>;
  return <Sheet kind="pick" label={title} onClose={close}>
    <div className="grip"><h2 className="nm">{title}</h2><button className="txt" onClick={close}>{tr('Hủy')}</button></div>
    {note ? <p className="q">{note}</p> : null}
    <input className="inp" type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} placeholder={tr('Tìm bài tập')} aria-label={tr('Tìm bài tập')} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
    <div className="sr" role="status">{tr`${l.length} bài`}</div>
    <div className="scr">{near.length ? <><h3 className="grp">{tr`Cùng nhóm ${lower(word(group!))}`}</h3>{near.map(row)}</> : null}{near.length && rest.length ? <h3 className="grp">{tr('Bài khác')}</h3> : null}{rest.map(row)}{l.length ? null : <p className="empty">{tr('Không có bài nào khớp.')}</p>}</div>
  </Sheet>;
}
export function PickToday({ s, a, item }: { s: A.State; a: Live; item?: string }) {
  const i = item ? R.itemOf(a.s, item) : null, n = i ? R.doneOf(i).length : 0;
  return <PickSheet s={s} title={i ? tr`Thay ${A.title(i)}` : tr('Thêm bài')} note={i && n ? tr`Đã làm ${n}/${i.sets} hiệp, phần này vẫn giữ. Bài mới nhận ${i.sets - n} hiệp còn lại.` : undefined} group={i ? A.look(i.ex)?.group : undefined} hide={i?.ex} has={new Set(R.open(a.s).map((x) => x.ex))} pick={(ex) => P.pickToday(ex, item)} close={() => P.openSwap(item ?? null)} />;
}
