// S06 — Soạn buổi. Máy tính: thư viện bên trái, bảng gõ được bên phải. iPhone: chạm một bài để mở các ô.
import { tr } from '../i18n.ts';
import { useEffect, useRef, useState } from 'react';
import * as A from '../app.ts';
import { num, section, spec, unit, unitName, word } from '../fmt.ts';
import { everyone, names } from '../library.ts';
import { GROUP, groupAt, NAME, type Box } from '../plan.ts';
import * as P from '../plans.ts';
import { hueOf } from '../hue.ts';
import { finds } from '../rules.ts';
import type { PlanItem } from '../types.ts';
import { BoxStep, Grab, nextBox, NumBox, Thumb, Top, useDrag } from './parts.tsx';

/** Tên nhóm nằm trên bài đầu của nhóm. Đang gõ thì giữ đúng các bài lúc bắt đầu, để gõ ngang qua tên nhóm bên trên không làm hai nhóm nhập làm một. */
function Group({ items, k, hold }: { items: PlanItem[]; k: number; hold: (id: string | null) => void }) {
  const ids = useRef<string[]>([]), i = items[k]!, [text, setText] = useState<string | null>(null); // đang gõ thì hiện đúng chữ đang gõ
  return <input className="grpin" aria-label={tr`Tên nhóm ${section(i.sec)}`} maxLength={GROUP} autoComplete="off" placeholder={tr('Bài tập')} value={text ?? section(i.sec)}
    onFocus={() => { setText(section(i.sec)); ids.current = groupAt(items, k); hold(i.id); }} onChange={(e) => { setText(e.target.value); P.setGroup(ids.current, e.target.value); }} onBlur={(e) => { setText(null); if (!e.target.value.trim()) P.setGroup(ids.current, 'Bài tập'); hold(null); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); nextBox(e.currentTarget); } }} />;
}

function Rows({ s, e, desk }: { s: A.State; e: A.Edit; desk: boolean }) {
  const { items } = e.p, { bands, kgs } = A.gear(s), [held, hold] = useState<string | null>(null), { box, grab, style } = useDrag(P.moveRow);
  useEffect(() => { if (e.open) box.current?.querySelector(`[data-row="${CSS.escape(e.open)}"]`)?.scrollIntoView({ block: 'nearest' }); }, [e.open]);
  return <div ref={box} className="rows">
    {desk && items.length ? <div className="hd q" aria-hidden="true"><span>{tr('Bài tập')}</span><span>{tr('Hiệp')}</span><span>{tr('Mục tiêu')}</span><span>{tr('Tạ hoặc dây')}</span><span>{tr('Nghỉ')}</span></div> : null}
    {items.map((i, k) => {
      const x = A.look(i.ex), n = x?.name ?? tr('Bài đã xóa'), c = x?.calc ?? (['rep', false, 'không'] as const), on = e.open === i.id, by = unitName(c[0]), some = c[2] === 'đeo' || c[2] === 'mỗi tay';
      const b = (f: Box, l: string) => <NumBox item={i} f={f} put={P.putItem} label={`${l}, ${n}`} />, st = (f: Box, l: string) => <div className="fld"><span>{l}</span><BoxStep item={i} f={f} put={P.putItem} label={`${l}, ${n}`} /></div>;
      const band = <select className="inp" aria-label={tr`Dây trợ lực, ${n}`} value={i.band} onChange={(v) => P.putItem({ ...i, band: +v.target.value })}>{[...new Set([0, ...bands, i.band])].sort((p, q) => p - q).map((v) => <option key={v} value={v}>{v ? tr`Dây ${num(v)} kg` : tr('Không dây')}</option>)}</select>;
      // S12: các mức đang có dùng để chọn nhanh.
      const quick = some ? <div className="chips" role="group" aria-label={tr`Mức tạ đang có, ${n}`}>{[0, ...kgs].map((v) => <button key={v} className={`chip ${i.kg === v ? 'on' : ''}`} aria-pressed={i.kg === v} onClick={() => P.putItem({ ...i, kg: v })}>{v ? `${num(v)} kg` : tr('Không tạ')}</button>)}</div> : null;
      const acts = <div className="acts"><button className="txt" disabled={!k} onClick={() => P.moveRow(k, k - 1)}>{tr('Lên')}</button><button className="txt" disabled={k === items.length - 1} onClick={() => P.moveRow(k, k + 1)}>{tr('Xuống')}</button><button className="txt" onClick={() => P.splitAt(k)}>{tr('Tách nhóm từ đây')}</button><button className="txt" onClick={() => P.dropRow(i.id)}>{tr('Bỏ khỏi buổi')}</button></div>;
      const name = <button className="er1" aria-expanded={on} onClick={() => P.openRow(on ? null : i.id)}><Thumb ex={i.ex} /><span className="tx"><b>{n}</b>{desk ? null : <span className="q">{spec([...c] as Parameters<typeof spec>[0], i)}{i.r2 ? tr`, nghỉ ${i.r1 === i.r2 ? i.r1 : `${i.r1}–${i.r2}`} giây` : ''}</span>}</span></button>;
      return <div key={i.id}>
        {!k || items[k - 1]!.sec !== i.sec || held === i.id ? <Group items={items} k={k} hold={hold} /> : null}
        <div data-row={i.id} className={`ei ${desk ? 'tr' : ''} ${on ? 'op' : ''}`} style={style(k)}>
          <div className="eh"><Grab {...grab(k)} />{name}{desk ? <>
            <span className="c1">{b('sets', tr('Số hiệp'))}</span><span className="c2">{b('lo', tr`${by} từ`)}<i>–</i>{b('hi', tr`${by} đến`)}<small className="u">{unit(c[0])}{c[1] ? <><br />{tr('mỗi bên')}</> : null}</small></span>
            <span className="c3">{some ? <>{b('kg', tr('Tạ, kg'))}<small>kg{c[2] === 'đeo' ? tr(' đeo') : <><br />{tr('mỗi tay')}</>}</small></> : c[2] === 'dây' ? band : null}</span><span className="c4">{b('r1', tr('Nghỉ từ'))}<i>–</i>{b('r2', tr('Nghỉ đến'))}<small className="u">{tr('giây')}</small></span></> : null}</div>
          {on ? desk ? <>{quick}{acts}</> : <div className="flds"><p className="q">{tr('Chạm vào số để gõ.')}</p>{st('sets', tr('Số hiệp'))}{st('lo', tr`${by} từ`)}{st('hi', tr`${by} đến`)}{some ? st('kg', c[2] === 'đeo' ? tr('Tạ đeo, kg') : tr('Tạ mỗi tay, kg')) : null}{quick}{c[2] === 'dây' ? <div className="fld"><span>{tr('Dây trợ lực')}</span>{band}</div> : null}{st('r1', tr('Nghỉ từ, giây'))}{st('r2', tr('Nghỉ đến, giây'))}{acts}</div> : null}
        </div>
      </div>;
    })}
  </div>;
}

export function Editor({ s, e, desk }: { s: A.State; e: A.Edit; desk: boolean }) {
  const [q, setQ] = useState(''), name = useRef<HTMLInputElement>(null), noItem = e.err === 'items' ? tr('Thêm ít nhất một bài trước khi lưu.') : '', noName = e.err === 'name' ? tr('Đặt tên cho buổi trước khi lưu.') : '';
  useEffect(() => { if (e.err === 'name') name.current?.focus(); }, [e]);
  const body = <>
    <label className="lb">{tr('Tên buổi')}<input ref={name} className="inp nmin" maxLength={NAME} autoComplete="off" enterKeyHint="next" placeholder={tr('Ví dụ: Buổi tập xô')} value={e.p.name} aria-invalid={!!noName || undefined} aria-describedby={noName ? 'err-name' : undefined} onChange={(x) => P.setName(x.target.value)} onKeyDown={(x) => { if (x.key === 'Enter') { x.preventDefault(); nextBox(x.currentTarget); } }} /></label>
    {noName ? <p className="bad" id="err-name" role="alert">{noName}</p> : null}
    <Rows s={s} e={e} desk={desk} />
    {e.p.items.length ? null : <p className="empty">{tr('Buổi này chưa có bài. Thêm bài đầu tiên từ thư viện.')}</p>}
    {noItem ? <p className="bad" role="alert">{noItem}</p> : null}
  </>;
  return <main className={`pg ed edp h${e.base ? hueOf(s.docs, e.id) : 4} ${desk ? 'edk' : ''}`}>
    <Top left={<button className="txt" onClick={P.cancel}>{tr('Hủy')}</button>} mid={A.dirty(s) ? tr('Chưa lưu') : e.base ? tr('Sửa buổi') : tr('Buổi mới')} right={<button className="btn pri" onClick={P.saveEdit}>{tr('Lưu')}</button>} />
    <h1 className="sr">{tr('Soạn buổi')}</h1>
    {desk ? <div className="cols2"><aside><h2>{tr('Thư viện')}</h2><input className="inp" type="search" autoComplete="off" spellCheck={false} placeholder={tr('Tìm bài tập')} aria-label={tr('Tìm bài tập')} value={q} onChange={(x) => setQ(x.target.value)} />
      <div className="pickl">{everyone(s.docs).filter((x) => finds(names(x), q)).map((x) => <button key={x.id} className="exr" aria-label={tr`Thêm ${x.name}`} onClick={() => P.addTo(x.id)}><Thumb ex={x.id} /><span className="tx"><b>{x.name}</b><span className="q">{x.own ? tr('Bài của tôi') : word(x.group)}</span></span><b>{tr('Thêm')}</b></button>)}</div></aside><section>{body}</section></div>
      : <>{body}<button className="btn wide" onClick={() => A.openSheet({ k: 'pick', into: 'plan' })}>{tr('Thêm bài')}</button>{e.base ? <><button className="btn wide" onClick={() => P.duplicate(e.id)}>{tr('Nhân bản')}</button><button className="btn wide" onClick={() => P.askDelete(e.id)}>{tr('Xóa buổi')}</button></> : null}</>}
  </main>;
}
