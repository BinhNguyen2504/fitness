import { useEffect, useState } from 'react';
import * as A from '../app.ts';
import { doneSets, allSets, percent } from '../rules.ts';
import { Home } from './Home.tsx';
import { PlanView } from './PlanView.tsx';
import { Workout } from './Workout.tsx';
import { Finished } from './Finished.tsx';
import { Guide } from './Guide.tsx';
import { Library } from './Library.tsx';
import { Settings } from './Settings.tsx';
import { ListSheet, NumSheet } from './sheets.tsx';
import { Dialog, Full, Top } from './parts.tsx';

/** Máy tính từ 960 px. Điện thoại nằm ngang rộng tới 956 px nhưng thấp, nên xét thêm chiều cao (QC-15). */
const DESK = matchMedia('(min-width: 960px) and (min-height: 501px)');
function useLayout() {
  const read = () => ({ desk: DESK.matches, xl: parseFloat(getComputedStyle(document.documentElement).fontSize) > 20 }), [v, set] = useState(read);
  useEffect(() => { const f = () => set((o) => { const n = read(); return n.desk === o.desk && n.xl === o.xl ? o : n; }); addEventListener('resize', f); document.addEventListener('visibilitychange', f); return () => { removeEventListener('resize', f); document.removeEventListener('visibilitychange', f); }; }, []);
  return v;
}

export function App() {
  const s = A.useApp(), { desk, xl } = useLayout(), r = s.route;
  if (s.boot === 'loading') return <main className="pg"><Top left={<h1>Hôm nay tập gì?</h1>} /></main>;
  if (s.boot === 'fail') return <main className="pg"><Top left={<h1>Không mở được dữ liệu trên máy</h1>} /><p className="q">Đóng hẳn ứng dụng rồi mở lại. Các buổi đã ghi không bị đổi.</p><button className="btn wide" onClick={() => void A.boot()}>Thử lại</button></main>;
  // Chỉ khóa nội dung khi thật sự có lớp phủ: tính từ đúng thứ sẽ vẽ ra
  const live = s.live, ask = live && s.ask?.id === live.id && !s.clash ? s.ask : null, sheet = live ? s.sheet : null, covered = !!(sheet || ask || s.clash),
    main = r.s === 'home' || r.s === 'lib', tabs: [string, string, () => void][] = [['home', 'Tập', A.goHome], ['lib', 'Thư viện', A.openLibrary], ...(desk ? [['set', 'Cài đặt', A.openSettings] as [string, string, () => void]] : [])];
  const nav = main || (desk && r.s === 'set') ? <nav className={desk ? 'rail' : 'tabs'} aria-label="Màn hình chính">{tabs.map(([k, t, f]) => <button key={k} className={r.s === k ? 'on' : ''} aria-current={r.s === k ? 'page' : undefined} onClick={f}>{t}</button>)}</nav> : null;
  return <div className={`${desk ? 'desk' : 'phone'} ${!desk && main ? 'tabbed' : ''} ${xl ? 'xl' : ''} ${s.unsaved ? 'short' : ''}`}>
    <div inert={covered}>
      {desk ? nav : null}
      {r.s === 'home' ? <Home s={s} desk={desk} /> : r.s === 'plan' ? <PlanView s={s} id={r.id} desk={desk} /> : r.s === 'tap' ? (live ? <Workout s={s} a={live} /> : null) : r.s === 'done' ? (s.ended ? <Finished s={s} e={s.ended} /> : null) : r.s === 'lib' ? <Library s={s} /> : r.s === 'guide' ? <Guide key={r.ex} s={s} ex={r.ex} tap={!!r.tap} /> : <Settings s={s} desk={desk} />}
      {desk ? null : nav}
    </div>
    {live && sheet?.k === 'list' ? <ListSheet a={live} /> : null}
    {live && sheet?.k === 'num' ? <NumSheet s={s} a={live} item={sheet.item} set={sheet.set} /> : null}
    {live && ask ? (() => {
      const id = live.id, n = live.s.name, some = doneSets(live.s) > 0, text = `${doneSets(live.s)}/${allSets(live.s)} hiệp.`;
      if (ask.k === 'old') return <Dialog key={`old ${id}`} title="Buổi này bắt đầu đã lâu" text={`${n} đã xong ${text}`} choices={[['Tập tiếp', () => A.calmOld(id)], [some ? `Kết thúc, lưu ở ${percent(live.s)}%` : 'Bỏ buổi', () => A.finishOld(id)]]} />;
      const busy = `Bạn đang tập dở ${n}`, on: [string, () => void] = [`Tiếp tục ${n}`, A.resume];
      if (ask.k === 'again') { const to = s.ended?.s.name ?? ''; return <Dialog key="again" title={busy} text={`Đã xong ${text}`} choices={[on, [some ? `Lưu ${n} ở ${percent(live.s)}%, tập tiếp ${to}` : `Bỏ ${n}, tập tiếp ${to}`, () => A.againOver(id)], ['Hủy', A.closeAsk]]} />; }
      const { plan } = ask, to = A.planOf(s, plan)?.name ?? '';
      return <Dialog key="busy" title={busy} text={`Đã xong ${text}`} choices={[on, [some ? `Lưu ${n} ở ${percent(live.s)}%, bắt đầu ${to}` : `Bỏ ${n}, bắt đầu ${to}`, () => A.startOver(plan, id)], ['Hủy', A.closeAsk]]} />;
    })() : null}
    {s.clash ? <Dialog key="clash" title="Buổi tập vừa đổi ở cửa sổ khác" text={`Thao tác vừa rồi ở đây chưa được ghi. Bản mới nhất vẫn còn trên máy.${s.clash.length ? ` Chưa lưu: ${s.clash.join('; ')}.` : ''}`} choices={[['Tải bản mới nhất', A.reload]]} /> : null}
    {/* Có lớp phủ thì thanh báo nằm trong lớp đó, để không che chữ và nút */}
    {covered ? null : <Full />}
    <div role="status">{s.toast ? <div className="toast">{s.toast}</div> : null}</div>
    <div className="sr" aria-live="polite">{s.say}</div>
  </div>;
}
