// S07 — Thêm bài, sửa bài tự thêm, sửa hướng dẫn của bài có sẵn.
import { tr } from '../i18n.ts';
import { useEffect, useRef } from 'react';
import * as A from '../app.ts';
import { GROUPS, everyone, names, type Word } from '../library.ts';
import { showPhoto, usePhoto } from '../photo.ts';
import * as P from '../plans.ts';
import { fold } from '../rules.ts';
import type { Load } from '../types.ts';
import { Seg, Top } from './parts.tsx';

const loads = (): [string, Load][] => [[tr('Không'), 'không'], [tr('Tạ tay'), 'mỗi tay'], [tr('Tạ đeo'), 'đeo'], [tr('Dây'), 'dây']];
const long = (): [Word, string, number][] => [['errors', tr('Lỗi cần tránh'), 1000], ['care', tr('Vùng cần cẩn thận'), 1000], ['prime', tr('Nhóm cơ chính'), 200], ['setup', tr('Chuẩn bị'), 1000], ['motion', tr('Chuyển động và nhịp thở'), 1000], ['feel', tr('Cảm nhận cơ'), 1000]];
function Pic({ id, n }: { id: string; n: number }) { const saved = usePhoto(id), mine = P.unsavedPhoto(id), src = mine ? showPhoto(mine) : saved; return <div className="pv">{src ? <img alt={tr`Ảnh ${n}`} src={src} /> : null}<button className="btn" aria-label={tr`Bỏ ảnh ${n}`} onClick={() => P.dropPhoto(id)}>{tr('Bỏ ảnh')}</button></div>; }

export function ExForm({ s, f }: { s: A.State; f: A.Form }) {
  const { d, own, ex, err } = f, name = useRef<HTMLInputElement>(null), file = useRef<HTMLInputElement>(null), lock = !!ex, e = ex ? A.look(ex) : null;
  const twin = own && !!d.name.trim() && everyone(s.docs).some((x) => x.id !== ex && names(x).split('\n').some((n) => fold(n) === fold(d.name)));
  useEffect(() => { if (err.name) name.current?.focus(); }, [err]);
  const calc = <T,>(label: string, list: [string, T][], on: T, set: (v: T) => void) => <div className="lb"><span>{label}</span>{lock ? <b className="fixed">{list.find((x) => x[1] === on)?.[0]}</b> : <Seg label={label} list={list} on={on} set={set} />}</div>;
  return <main className="pg ed form">
    <Top left={<button className="txt" onClick={P.cancel}>{tr('Hủy')}</button>} mid={ex ? e?.name : tr('Thêm bài')} right={<button className="btn pri" onClick={P.saveForm}>{tr('Lưu')}</button>} />
    {!own && e?.edited ? <section className="card"><div><b>{tr('Bạn đã sửa hướng dẫn này')}</b><span className="q">{tr('Bản gốc vẫn còn.')}</span></div><button className="btn" onClick={() => P.askRestore(ex!)}>{tr('Khôi phục bản gốc')}</button></section> : null}
    {own ? <>
      <label className="lb">{tr('Tên bài')}<input ref={name} className="inp" maxLength={60} autoComplete="off" placeholder={tr('Bắt buộc')} value={d.name} aria-invalid={!!err.name || undefined} aria-describedby={err.name ? 'err-ex' : undefined} onChange={(x) => P.fill({ name: x.target.value })} /></label>
      {err.name ? <p className="bad" id="err-ex" role="alert">{err.name}</p> : null}{twin ? <p className="q" role="status">{tr('Đã có bài tên này.')}</p> : null}
      {calc<A.FormData['by']>(tr('Tính theo'), [[tr('Rep'), 'rep'], [tr('Giây'), 'giây']], d.by, (by) => P.fill({ by }))}
      {calc(tr('Tập từng bên'), [[tr('Không'), false], [tr('Có'), true]], d.side, (side) => P.fill({ side }))}
      {calc(tr('Tạ hoặc dây'), loads(), d.load, (load) => P.fill({ load }))}
      <p className="q">{lock ? tr('Không đổi được cách tính của bài đã lưu, để số đã ghi không sai nghĩa. Cần cách tính khác thì thêm bài mới.') : tr('Ba mục này không đổi được sau khi lưu.')}</p>
      <label className="lb">{tr('Nhóm')}<select className="inp" value={d.group} onChange={(x) => P.fill({ group: x.target.value })}>{GROUPS.map((g) => <option key={g} value={g}>{tr(g)}</option>)}</select></label>
    </> : <p className="q">{tr('Sửa được phần chữ. Tên, cách tính và 3D giữ nguyên để lịch sử không lẫn.')}</p>}
    {(['cue1', 'cue2'] as const).map((k, n) => <label key={k} className="lb"><span className="lbr">{tr`Lưu ý khi tập, dòng ${n + 1}`}<span className="q" id={`left-${k}`}>{tr`Còn ${32 - d.words[k].length} ký tự`}</span></span><input className="inp" maxLength={32} autoComplete="off" aria-label={tr`Lưu ý khi tập, dòng ${n + 1}`} aria-describedby={`left-${k}`} value={d.words[k]} onChange={(x) => P.word(k, x.target.value)} /></label>)}
    {own ? <div className="lb"><span>{tr('Ảnh')}</span>
      {d.pics.length ? <div className="pvs">{d.pics.map((id, n) => <Pic key={id} id={id} n={n + 1} />)}</div> : null}
      {d.pics.length < P.MAX_PICS ? <button className="btn" onClick={() => file.current?.click()}>{d.pics.length ? tr('Thêm ảnh') : tr('Chọn ảnh')}</button> : <p className="q">{tr`Tối đa ${P.MAX_PICS} ảnh.`}</p>}
      <input ref={file} type="file" accept="image/*" multiple hidden aria-label={tr('Chọn ảnh')} onChange={(x) => { const l = [...(x.target.files ?? [])]; x.target.value = ''; void P.addPhotos(l); }} />
      {err.pics ? <p className="bad" role="alert">{err.pics}</p> : null}</div> : null}
    {long().map(([k, t, max]) => <div key={k}><label className="lb">{t}<textarea className="inp" rows={k === 'prime' ? 1 : 3} maxLength={max} aria-describedby={k === 'errors' ? 'how-err' : undefined} value={d.words[k]} onChange={(x) => P.word(k, x.target.value)} /></label>{k === 'errors' ? <p className="q" id="how-err">{tr('Mỗi dòng một lỗi, cách sửa viết sau dấu hai chấm.')}</p> : null}</div>)}
    {own ? <p className="q">{tr('Bài tự thêm không có 3D.')}</p> : null}
    {own && ex ? <button className="btn wide" onClick={() => P.askDeleteEx(ex)}>{tr('Xóa bài')}</button> : null}
  </main>;
}
