// S07 — Thêm bài, sửa bài tự thêm, sửa hướng dẫn của bài có sẵn.
import { useEffect, useRef } from 'react';
import * as A from '../app.ts';
import { GROUPS, everyone, type Word } from '../library.ts';
import { showPhoto, usePhoto } from '../photo.ts';
import * as P from '../plans.ts';
import { fold } from '../rules.ts';
import type { Load } from '../types.ts';
import { Seg, Top } from './parts.tsx';

const LOADS: [string, Load][] = [['Không', 'không'], ['Tạ tay', 'mỗi tay'], ['Tạ đeo', 'đeo'], ['Dây', 'dây']];
const LONG: [Word, string, number][] = [['errors', 'Lỗi cần tránh', 1000], ['care', 'Vùng cần cẩn thận', 1000], ['prime', 'Nhóm cơ chính', 200], ['setup', 'Chuẩn bị', 1000], ['motion', 'Chuyển động và nhịp thở', 1000], ['feel', 'Cảm nhận cơ', 1000]];
function Pic({ id, n }: { id: string; n: number }) { const saved = usePhoto(id), mine = P.unsavedPhoto(id), src = mine ? showPhoto(mine) : saved; return <div className="pv">{src ? <img alt={`Ảnh ${n}`} src={src} /> : null}<button className="btn" aria-label={`Bỏ ảnh ${n}`} onClick={() => P.dropPhoto(id)}>Bỏ ảnh</button></div>; }

export function ExForm({ s, f }: { s: A.State; f: A.Form }) {
  const { d, own, ex, err } = f, name = useRef<HTMLInputElement>(null), file = useRef<HTMLInputElement>(null), lock = !!ex, e = ex ? A.look(ex) : null;
  const twin = own && !!d.name.trim() && everyone(s.docs).some((x) => x.id !== ex && fold(x.name) === fold(d.name));
  useEffect(() => { if (err.name) name.current?.focus(); }, [err]);
  const calc = <T,>(label: string, list: [string, T][], on: T, set: (v: T) => void) => <div className="lb"><span>{label}</span>{lock ? <b className="fixed">{list.find((x) => x[1] === on)?.[0]}</b> : <Seg label={label} list={list} on={on} set={set} />}</div>;
  return <main className="pg ed form">
    <Top left={<button className="txt" onClick={P.cancel}>Hủy</button>} mid={ex ? e?.name : 'Thêm bài'} right={<button className="btn pri" onClick={P.saveForm}>Lưu</button>} />
    {!own && e?.edited ? <section className="card"><div><b>Bạn đã sửa hướng dẫn này</b><span className="q">Bản gốc vẫn còn.</span></div><button className="btn" onClick={() => P.askRestore(ex!)}>Khôi phục bản gốc</button></section> : null}
    {own ? <>
      <label className="lb">Tên bài<input ref={name} className="inp" maxLength={60} autoComplete="off" placeholder="Bắt buộc" value={d.name} aria-invalid={!!err.name || undefined} aria-describedby={err.name ? 'err-ex' : undefined} onChange={(x) => P.fill({ name: x.target.value })} /></label>
      {err.name ? <p className="bad" id="err-ex" role="alert">{err.name}</p> : null}{twin ? <p className="q" role="status">Đã có bài tên này.</p> : null}
      {calc<A.FormData['by']>('Tính theo', [['Rep', 'rep'], ['Giây', 'giây']], d.by, (by) => P.fill({ by }))}
      {calc('Tập từng bên', [['Không', false], ['Có', true]], d.side, (side) => P.fill({ side }))}
      {calc('Tạ hoặc dây', LOADS, d.load, (load) => P.fill({ load }))}
      <p className="q">{lock ? 'Không đổi được cách tính của bài đã lưu, để số đã ghi không sai nghĩa. Cần cách tính khác thì thêm bài mới.' : 'Ba mục này không đổi được sau khi lưu.'}</p>
      <label className="lb">Nhóm<select className="inp" value={d.group} onChange={(x) => P.fill({ group: x.target.value })}>{GROUPS.map((g) => <option key={g}>{g}</option>)}</select></label>
    </> : <p className="q">Sửa được phần chữ. Tên, cách tính và 3D giữ nguyên để lịch sử không lẫn.</p>}
    {(['cue1', 'cue2'] as const).map((k, n) => <label key={k} className="lb"><span className="lbr">Lưu ý khi tập, dòng {n + 1}<span className="q" id={`left-${k}`}>Còn {32 - d.words[k].length} ký tự</span></span><input className="inp" maxLength={32} autoComplete="off" aria-label={`Lưu ý khi tập, dòng ${n + 1}`} aria-describedby={`left-${k}`} value={d.words[k]} onChange={(x) => P.word(k, x.target.value)} /></label>)}
    {own ? <div className="lb"><span>Ảnh</span>
      {d.pics.length ? <div className="pvs">{d.pics.map((id, n) => <Pic key={id} id={id} n={n + 1} />)}</div> : null}
      {d.pics.length < P.MAX_PICS ? <button className="btn" onClick={() => file.current?.click()}>{d.pics.length ? 'Thêm ảnh' : 'Chọn ảnh'}</button> : <p className="q">Tối đa {P.MAX_PICS} ảnh.</p>}
      <input ref={file} type="file" accept="image/*" multiple hidden aria-label="Chọn ảnh" onChange={(x) => { const l = [...(x.target.files ?? [])]; x.target.value = ''; void P.addPhotos(l); }} />
      {err.pics ? <p className="bad" role="alert">{err.pics}</p> : null}</div> : null}
    {LONG.map(([k, t, max]) => <div key={k}><label className="lb">{t}<textarea className="inp" rows={k === 'prime' ? 1 : 3} maxLength={max} aria-describedby={k === 'errors' ? 'how-err' : undefined} value={d.words[k]} onChange={(x) => P.word(k, x.target.value)} /></label>{k === 'errors' ? <p className="q" id="how-err">Mỗi dòng một lỗi, cách sửa viết sau dấu hai chấm.</p> : null}</div>)}
    {own ? <p className="q">Bài tự thêm không có 3D.</p> : null}
    {own && ex ? <button className="btn wide" onClick={() => P.askDeleteEx(ex)}>Xóa bài</button> : null}
  </main>;
}
