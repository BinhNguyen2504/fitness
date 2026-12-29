import { useEffect, useState } from 'react';
import * as A from '../app.ts';
import { doneSets, allSets, percent } from '../rules.ts';
import { Home } from './Home.tsx';
import { PlanView } from './PlanView.tsx';
import { Workout } from './Workout.tsx';
import { Finished } from './Finished.tsx';
import { Settings } from './Settings.tsx';
import { ListSheet, NumSheet } from './sheets.tsx';
import { Dialog, Top } from './parts.tsx';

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
  const live = s.live, covered = !!(s.sheet || s.ask || s.clash), nav = desk && (r.s === 'home' || r.s === 'set');
  return <div className={`${desk ? 'desk' : 'phone'} ${xl ? 'xl' : ''} ${s.unsaved ? 'short' : ''}`}>
    <div inert={covered}>
      {nav ? <nav className="rail">{([['home', 'Tập', A.goHome], ['set', 'Cài đặt', A.openSettings]] as const).map(([k, t, f]) => <button key={k} className={r.s === k ? 'on' : ''} aria-current={r.s === k ? 'page' : undefined} onClick={f}>{t}</button>)}</nav> : null}
      {r.s === 'home' ? <Home s={s} desk={desk} /> : r.s === 'plan' ? <PlanView s={s} id={r.id} desk={desk} /> : r.s === 'tap' ? (live ? <Workout s={s} a={live} /> : null) : r.s === 'done' ? (s.ended ? <Finished s={s} e={s.ended} /> : null) : <Settings s={s} desk={desk} />}
    </div>
    {live && s.sheet?.k === 'list' ? <ListSheet a={live} /> : null}
    {live && s.sheet?.k === 'num' ? <NumSheet s={s} a={live} item={s.sheet.item} set={s.sheet.set} /> : null}
    {live && s.ask && !s.clash ? (() => {
      const n = live.s.name, some = doneSets(live.s) > 0, text = `${doneSets(live.s)}/${allSets(live.s)} hiệp.`;
      if (s.ask.k === 'old') return <Dialog key="old" title="Buổi này bắt đầu đã lâu" text={`${n} đã xong ${text}`} choices={[['Tập tiếp', A.calmOld], [some ? `Kết thúc, lưu ở ${percent(live.s)}%` : 'Bỏ buổi', A.finishOld]]} />;
      const busy = `Bạn đang tập dở ${n}`, on: [string, () => void] = [`Tiếp tục ${n}`, A.resume];
      if (s.ask.k === 'again') { const to = s.ended?.s.name ?? ''; return <Dialog key="again" title={busy} text={`Đã xong ${text}`} choices={[on, [some ? `Lưu ${n} ở ${percent(live.s)}%, tập tiếp ${to}` : `Bỏ ${n}, tập tiếp ${to}`, A.againOver], ['Hủy', A.closeAsk]]} />; }
      const id = s.ask.plan, to = A.planOf(s, id)?.name ?? '';
      return <Dialog key="busy" title={busy} text={`Đã xong ${text}`} choices={[on, [some ? `Lưu ${n} ở ${percent(live.s)}%, bắt đầu ${to}` : `Bỏ ${n}, bắt đầu ${to}`, () => A.startOver(id)], ['Hủy', A.closeAsk]]} />;
    })() : null}
    {s.clash ? <Dialog key="clash" title="Buổi tập vừa đổi ở cửa sổ khác" text={`Thao tác vừa rồi ở đây chưa được ghi. Bản mới nhất vẫn còn trên máy.${s.clash.length ? ` Chưa lưu: ${s.clash.join('; ')}.` : ''}`} choices={[['Tải bản mới nhất', A.reload]]} /> : null}
    {s.unsaved ? <div className="full" role="alert"><b>Máy không còn chỗ lưu. Giải phóng bộ nhớ rồi thử lại.</b><span>Đóng ứng dụng lúc này sẽ mất phần chưa lưu.</span><button className="btn" onClick={A.retry}>Thử lại</button></div> : null}
    <div role="status">{s.toast ? <div className="toast">{s.toast}</div> : null}</div>
    <div className="sr" aria-live="polite">{s.say}</div>
  </div>;
}
