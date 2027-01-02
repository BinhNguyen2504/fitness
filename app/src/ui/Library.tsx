// S05 — Thư viện.
import { tr } from '../i18n.ts';
import * as A from '../app.ts';
import { gearText } from '../fmt.ts';
import { GEAR, GROUPS, everyone, names, uses } from '../library.ts';
import { openForm } from '../plans.ts';
import { finds } from '../rules.ts';
import type { Plan } from '../types.ts';
import { Body } from './Body.tsx';
import { Icon } from './Icon.tsx';
import { Thumb, Top } from './parts.tsx';

/** Bài tiêu biểu của từng nhóm, để hình cơ thể tô đúng vùng. */
const OF: Record<string, string> = { Lưng: 'pull-up', Vai: 'day-vai', Ngực: 'push-up', Tay: 'tricep-ring', Bụng: 'leg-raise' };
const zone = (g: string) => ({ items: [{ ex: OF[g] }] }) as unknown as Plan;

export function Library({ s }: { s: A.State }) {
  const f = s.lib, list = everyone(s.docs).filter((e) => (!f.group || e.group === f.group) && (!f.d3 || e.move) && (!f.gear || uses(e, f.gear)) && finds(names(e), f.q));
  const chip = (t: string, on: boolean, tap: () => void) => <button key={t} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={tap}>{t}</button>;
  const plain = !f.q && !f.group && !f.gear && !f.d3;
  const card = (e: (typeof list)[number]) => <button key={e.id} className="exc" onClick={() => A.openGuide(e.id)}><Thumb ex={e.id} /><span className="tx"><b>{e.name}</b> <span className="q">{e.own ? tr('Bài của tôi') : gearText(e.gear)}</span></span>{e.move ? <> <i className="d3">3D</i></> : null}</button>;
  return <main className="pg lib">
    <Top left={<h1>{tr('Thư viện')}</h1>} right={<button className="txt ico" onClick={() => openForm(null)}><Icon k="add" />{tr('Thêm bài')}</button>} />
    <input className="inp" type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} placeholder={tr('Tìm bài tập')} aria-label={tr('Tìm bài tập')} value={f.q} onChange={(e) => A.setFilter({ q: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
    <div className="parts">{GROUPS.map((g) => <button key={g} className={f.group === g ? 'on' : ''} aria-pressed={f.group === g} onClick={() => A.setFilter({ group: f.group === g ? '' : g })}><span><Body p={zone(g)} /></span>{tr(g)}</button>)}</div>
    <div className="chips">
      {chip(tr('Có 3D'), f.d3, () => A.setFilter({ d3: !f.d3 }))}
      <select className={`chip ${f.gear ? 'on' : ''}`} aria-label={tr('Lọc theo dụng cụ')} value={f.gear} onChange={(e) => A.setFilter({ gear: e.target.value })}><option value="">{tr('Mọi dụng cụ')}</option>{GEAR.map((g) => <option key={g} value={g}>{tr(g)}</option>)}</select>
    </div>
    <div className="sr" role="status">{tr`${list.length} bài`}</div>
    {plain ? [...GROUPS, ''].map((g) => { const l = list.filter((e) => (e.own ? '' : e.group) === g); return l.length ? <section key={g} className="shelf"><h2>{g ? tr(g) : tr('Bài của tôi')}<span className="q">{tr`${l.length} bài`}</span></h2><div className="row">{l.map(card)}</div></section> : null; }) : <div className="tilesx">{list.map(card)}</div>}
    {list.length ? null : <div className="empty"><p>{tr('Không có bài nào khớp.')}</p><button className="btn wide" onClick={() => A.setFilter(A.NO_FILTER)}>{tr('Xóa bộ lọc')}</button></div>}
  </main>;
}
