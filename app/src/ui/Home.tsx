// S01 — Tập.
import * as A from '../app.ts';
import { date } from '../fmt.ts';
import { figure } from '../library.ts';
import { allSets, dayOf, doneSets, percent } from '../rules.ts';
import { Bar, Thumb, Top } from './parts.tsx';

export function Home({ s, desk }: { s: A.State; desk: boolean }) {
  const plans = A.plansOf(s), past = A.pastOf(s), a = s.live, today = dayOf(Date.now());
  return <main className="pg">
    <Top left={<h1>Hôm nay tập gì?</h1>} right={desk ? null : <button className="txt" onClick={A.openSettings}>Cài đặt</button>} />
    {A.SAMPLE ? <p className="q note">Bản chạy thử. Upper 1 là dữ liệu mẫu, mọi thứ chỉ nằm trên máy này.</p> : null}
    {s.newer ? <section className="card"><b className="nm">Cần cập nhật ứng dụng</b><span>Buổi đang tập dở được ghi bằng bản mới hơn. Dữ liệu vẫn còn nguyên.</span></section> : null}
    {a ? <section className="card">
      <div><b className="nm">Đang tập dở {a.s.name}</b><span>{doneSets(a.s)}/{allSets(a.s)} hiệp, {percent(a.s)}%</span><Bar v={percent(a.s)} /></div>
      <button className="btn pri" onClick={A.resume}>Tập tiếp</button>
    </section> : null}
    <div className="plans">{plans.map(({ id, data: p }) => {
      const last = past.find((h) => h.s.plan === id), sets = p.items.reduce((n, i) => n + i.sets, 0), pic = figure(p);
      const count = `${p.items.length} bài, ${sets} hiệp`, when = last ? `Lần gần nhất ${date(last.s.day, today)}` : 'Chưa tập lần nào', off = s.ready === false ? 'Chưa tải xong để tập khi mất mạng' : '';
      return <button key={id} className="plan" aria-label={[p.name, count, when.toLowerCase(), off.toLowerCase()].filter(Boolean).join(', ')} onClick={() => A.openPlan(id)}>
        <span className="fig">{pic ? <img alt="" src={pic} /> : p.items[0] ? <Thumb ex={p.items[0].ex} /> : null}</span>
        <span className="tx"><span className="h num">{p.name}</span><span>{count}</span><span className="q">{when}</span>{off ? <span className="q">{off}</span> : null}</span>
      </button>;
    })}</div>
    {plans.length ? null : <p className="empty">Chưa có buổi tập nào.</p>}
  </main>;
}
