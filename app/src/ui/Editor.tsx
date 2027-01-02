// S06 — Soạn buổi. Máy tính: thư viện bên trái, bảng gõ được bên phải. iPhone: chạm một bài để mở các ô.
import { useEffect, useRef, useState } from 'react';
import * as A from '../app.ts';
import { num, spec } from '../fmt.ts';
import { everyone } from '../library.ts';
import { GROUP, groupAt, NAME, type Box } from '../plan.ts';
import * as P from '../plans.ts';
import { hueOf } from '../hue.ts';
import { finds } from '../rules.ts';
import type { PlanItem } from '../types.ts';
import { BoxStep, Grab, nextBox, NumBox, Thumb, Top, useDrag } from './parts.tsx';

/** Tên nhóm nằm trên bài đầu của nhóm. Đang gõ thì giữ đúng các bài lúc bắt đầu, để gõ ngang qua tên nhóm bên trên không làm hai nhóm nhập làm một. */
function Group({ items, k, hold }: { items: PlanItem[]; k: number; hold: (id: string | null) => void }) {
  const ids = useRef<string[]>([]), i = items[k]!;
  return <input className="grpin" aria-label={`Tên nhóm ${i.sec}`} maxLength={GROUP} autoComplete="off" placeholder="Bài tập" value={i.sec}
    onFocus={() => { ids.current = groupAt(items, k); hold(i.id); }} onChange={(e) => P.setGroup(ids.current, e.target.value)} onBlur={(e) => { if (!e.target.value.trim()) P.setGroup(ids.current, 'Bài tập'); hold(null); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); nextBox(e.currentTarget); } }} />;
}

function Rows({ s, e, desk }: { s: A.State; e: A.Edit; desk: boolean }) {
  const { items } = e.p, { bands, kgs } = A.gear(s), [held, hold] = useState<string | null>(null), { box, grab, style } = useDrag(P.moveRow);
  useEffect(() => { if (e.open) box.current?.querySelector(`[data-row="${CSS.escape(e.open)}"]`)?.scrollIntoView({ block: 'nearest' }); }, [e.open]);
  return <div ref={box} className="rows">
    {desk && items.length ? <div className="hd q" aria-hidden="true"><span>Bài tập</span><span>Hiệp</span><span>Mục tiêu</span><span>Tạ hoặc dây</span><span>Nghỉ</span></div> : null}
    {items.map((i, k) => {
      const x = A.look(i.ex), n = x?.name ?? 'Bài đã xóa', c = x?.calc ?? (['rep', false, 'không'] as const), on = e.open === i.id, by = c[0] === 'giây' ? 'Giây' : 'Rep', some = c[2] === 'đeo' || c[2] === 'mỗi tay';
      const b = (f: Box, l: string) => <NumBox item={i} f={f} put={P.putItem} label={`${l}, ${n}`} />, st = (f: Box, l: string) => <div className="fld"><span>{l}</span><BoxStep item={i} f={f} put={P.putItem} label={`${l}, ${n}`} /></div>;
      const band = <select className="inp" aria-label={`Dây trợ lực, ${n}`} value={i.band} onChange={(v) => P.putItem({ ...i, band: +v.target.value })}>{[...new Set([0, ...bands, i.band])].sort((p, q) => p - q).map((v) => <option key={v} value={v}>{v ? `Dây ${num(v)} kg` : 'Không dây'}</option>)}</select>;
      // S12: các mức đang có dùng để chọn nhanh.
      const quick = some ? <div className="chips" role="group" aria-label={`Mức tạ đang có, ${n}`}>{[0, ...kgs].map((v) => <button key={v} className={`chip ${i.kg === v ? 'on' : ''}`} aria-pressed={i.kg === v} onClick={() => P.putItem({ ...i, kg: v })}>{v ? `${num(v)} kg` : 'Không tạ'}</button>)}</div> : null;
      const acts = <div className="acts"><button className="txt" disabled={!k} onClick={() => P.moveRow(k, k - 1)}>Lên</button><button className="txt" disabled={k === items.length - 1} onClick={() => P.moveRow(k, k + 1)}>Xuống</button><button className="txt" onClick={() => P.splitAt(k)}>Tách nhóm từ đây</button><button className="txt" onClick={() => P.dropRow(i.id)}>Bỏ khỏi buổi</button></div>;
      const name = <button className="er1" aria-expanded={on} onClick={() => P.openRow(on ? null : i.id)}><Thumb ex={i.ex} /><span className="tx"><b>{n}</b>{desk ? null : <span className="q">{spec([...c] as Parameters<typeof spec>[0], i)}{i.r2 ? `, nghỉ ${i.r1 === i.r2 ? i.r1 : `${i.r1}–${i.r2}`} giây` : ''}</span>}</span></button>;
      return <div key={i.id}>
        {!k || items[k - 1]!.sec !== i.sec || held === i.id ? <Group items={items} k={k} hold={hold} /> : null}
        <div data-row={i.id} className={`ei ${desk ? 'tr' : ''} ${on ? 'op' : ''}`} style={style(k)}>
          <div className="eh"><Grab {...grab(k)} />{name}{desk ? <>
            <span className="c1">{b('sets', 'Số hiệp')}</span><span className="c2">{b('lo', `${by} từ`)}<i>–</i>{b('hi', `${by} đến`)}<small className="u">{c[0]}{c[1] ? <><br />mỗi bên</> : null}</small></span>
            <span className="c3">{some ? <>{b('kg', 'Tạ, kg')}<small>kg{c[2] === 'đeo' ? ' đeo' : <><br />mỗi tay</>}</small></> : c[2] === 'dây' ? band : null}</span><span className="c4">{b('r1', 'Nghỉ từ')}<i>–</i>{b('r2', 'Nghỉ đến')}<small className="u">giây</small></span></> : null}</div>
          {on ? desk ? <>{quick}{acts}</> : <div className="flds"><p className="q">Chạm vào số để gõ.</p>{st('sets', 'Số hiệp')}{st('lo', `${by} từ`)}{st('hi', `${by} đến`)}{some ? st('kg', c[2] === 'đeo' ? 'Tạ đeo, kg' : 'Tạ mỗi tay, kg') : null}{quick}{c[2] === 'dây' ? <div className="fld"><span>Dây trợ lực</span>{band}</div> : null}{st('r1', 'Nghỉ từ, giây')}{st('r2', 'Nghỉ đến, giây')}{acts}</div> : null}
        </div>
      </div>;
    })}
  </div>;
}

export function Editor({ s, e, desk }: { s: A.State; e: A.Edit; desk: boolean }) {
  const [q, setQ] = useState(''), name = useRef<HTMLInputElement>(null), noItem = e.err === 'items' ? 'Thêm ít nhất một bài trước khi lưu.' : '', noName = e.err === 'name' ? 'Đặt tên cho buổi trước khi lưu.' : '';
  useEffect(() => { if (e.err === 'name') name.current?.focus(); }, [e]);
  const body = <>
    <label className="lb">Tên buổi<input ref={name} className="inp nmin" maxLength={NAME} autoComplete="off" enterKeyHint="next" placeholder="Ví dụ: Buổi tập xô" value={e.p.name} aria-invalid={!!noName || undefined} aria-describedby={noName ? 'err-name' : undefined} onChange={(x) => P.setName(x.target.value)} onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); nextBox(x.currentTarget); } }} /></label>
    {noName ? <p className="bad" id="err-name" role="alert">{noName}</p> : null}
    <Rows s={s} e={e} desk={desk} />
    {e.p.items.length ? null : <p className="empty">Buổi này chưa có bài. Thêm bài đầu tiên từ thư viện.</p>}
    {noItem ? <p className="bad" role="alert">{noItem}</p> : null}
  </>;
  return <main className={`pg ed edp h${e.base ? hueOf(s.docs, e.id) : 4} ${desk ? 'edk' : ''}`}>
    <Top left={<button className="txt" onClick={P.cancel}>Hủy</button>} mid={A.dirty(s) ? 'Chưa lưu' : e.base ? 'Sửa buổi' : 'Buổi mới'} right={<button className="btn pri" onClick={P.saveEdit}>Lưu</button>} />
    <h1 className="sr">Soạn buổi</h1>
    {desk ? <div className="cols2"><aside><h2>Thư viện</h2><input className="inp" type="search" autoComplete="off" spellCheck={false} placeholder="Tìm bài tập" aria-label="Tìm bài tập" value={q} onChange={(x) => setQ(x.target.value)} />
      <div className="pickl">{everyone(s.docs).filter((x) => finds(x.name, q)).map((x) => <button key={x.id} className="exr" aria-label={`Thêm ${x.name}`} onClick={() => P.addTo(x.id)}><Thumb ex={x.id} /><span className="tx"><b>{x.name}</b><span className="q">{x.own ? 'Bài của tôi' : x.group}</span></span><b>Thêm</b></button>)}</div></aside><section>{body}</section></div>
      : <>{body}<button className="btn wide" onClick={() => A.openSheet({ k: 'pick', into: 'plan' })}>Thêm bài</button>{e.base ? <><button className="btn wide" onClick={() => P.duplicate(e.id)}>Nhân bản</button><button className="btn wide" onClick={() => P.askDelete(e.id)}>Xóa buổi</button></> : null}</>}
  </main>;
}
