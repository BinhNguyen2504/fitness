// S05 — Thư viện.
import * as A from '../app.ts';
import { GEAR, GROUPS, everyone, uses } from '../library.ts';
import { openForm } from '../plans.ts';
import { finds } from '../rules.ts';
import { Thumb, Top } from './parts.tsx';

export function Library({ s }: { s: A.State }) {
  const f = s.lib, list = everyone(s.docs).filter((e) => (!f.group || e.group === f.group) && (!f.d3 || e.move) && (!f.gear || uses(e, f.gear)) && finds(e.name, f.q));
  const chip = (t: string, on: boolean, tap: () => void) => <button key={t} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={tap}>{t}</button>;
  return <main className="pg">
    <Top left={<h1>Thư viện</h1>} right={<button className="txt" onClick={() => openForm(null)}>Thêm bài</button>} />
    <input className="inp" type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} placeholder="Tìm bài tập" aria-label="Tìm bài tập" value={f.q} onChange={(e) => A.setFilter({ q: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
    <div className="chips">
      {GROUPS.map((g) => chip(g, f.group === g, () => A.setFilter({ group: f.group === g ? '' : g })))}
      {chip('Có 3D', f.d3, () => A.setFilter({ d3: !f.d3 }))}
      <select className={`chip ${f.gear ? 'on' : ''}`} aria-label="Lọc theo dụng cụ" value={f.gear} onChange={(e) => A.setFilter({ gear: e.target.value })}><option value="">Mọi dụng cụ</option>{GEAR.map((g) => <option key={g}>{g}</option>)}</select>
    </div>
    <div className="sr" role="status">{list.length} bài</div>
    <div className="cols">{list.map((e) => <button key={e.id} className="exr" onClick={() => A.openGuide(e.id)}><Thumb ex={e.id} /><span className="tx"><b>{e.name}</b><span className="q">{e.own ? 'Bài của tôi' : `${e.group}, ${e.gear.toLowerCase()}${e.move ? ', có 3D' : ''}`}</span></span></button>)}</div>
    {list.length ? null : <div className="empty"><p>Không có bài nào khớp.</p><button className="btn wide" onClick={() => A.setFilter(A.NO_FILTER)}>Xóa bộ lọc</button></div>}
  </main>;
}
