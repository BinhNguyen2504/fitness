// S01 — Tập.
import * as A from '../app.ts';
import { date } from '../fmt.ts';
import * as P from '../plans.ts';
import { allSets, dayOf, doneSets, percent } from '../rules.ts';
import { Body, hasBody } from './Body.tsx';
import { Bar, Thumb, Top } from './parts.tsx';

export function Home({ s, desk }: { s: A.State; desk: boolean }) {
  const plans = A.plansOf(s), past = A.pastOf(s), a = s.live, today = dayOf(Date.now());
  return <main className="pg">
    <Top left={<h1>Hôm nay tập gì?</h1>} right={desk ? <button className="btn pri" onClick={() => P.openEdit(null)}>Tạo buổi mới</button> : <button className="txt" onClick={A.openSettings}>Cài đặt</button>} />
    {A.SAMPLE ? <p className="q note">Bản chạy thử. Upper 1 là dữ liệu mẫu, mọi thứ chỉ nằm trên máy này.</p> : null}
    {s.newer ? <section className="card"><b className="nm">Cần cập nhật ứng dụng</b><span>Buổi đang tập dở được ghi bằng bản mới hơn. Dữ liệu vẫn còn nguyên.</span></section> : null}
    {a ? <section className="card">
      <div><b className="nm">Đang tập dở {a.s.name}</b><span>{doneSets(a.s)}/{allSets(a.s)} hiệp, {percent(a.s)}%</span><Bar v={percent(a.s)} /></div>
      <button className="btn pri" onClick={A.resume}>Tập tiếp</button>
    </section> : null}
    {A.questions(s).map(([key, q]) => { const name = A.planOf(s, q.plan)!.name; return <section key={key} className="card" aria-label={`Thay đổi của ${name}`}>
      <div><b className="nm">{name} hôm nay có thay đổi</b>{P.changesOf(q).map((t) => <span key={t}>{t}</span>)}</div>
      <div className="duo"><button className="btn" onClick={() => P.reply(key, false)}>Chỉ hôm nay</button><button className="btn pri" onClick={() => P.reply(key, true)}>Lưu vào plan</button></div>
    </section>; })}
    {s.locals['draft'] ? <section className="card"><div><b className="nm">Có buổi mới đang soạn dở</b></div><div className="duo"><button className="btn" onClick={() => P.dropDraft(null, false)}>Bỏ bản dở</button><button className="btn pri" onClick={() => P.resumeDraft(null)}>Soạn tiếp</button></div></section> : null}
    <div className="plans">{plans.map(({ id, data: p }) => {
      const last = past.find((h) => h.s.plan === id), sets = p.items.reduce((n, i) => n + i.sets, 0);
      const count = `${p.items.length} bài, ${sets} hiệp`, when = last ? `Lần gần nhất ${date(last.s.day, today)}` : 'Chưa tập lần nào', off = s.ready === false ? 'Chưa tải xong để tập khi mất mạng' : '';
      const row = <button key={id} className="plan" aria-label={[p.name, count, when.toLowerCase(), off.toLowerCase()].filter(Boolean).join(', ')} onClick={() => A.openPlan(id)}>
        <span className="fig">{hasBody(p) ? <Body p={p} /> : p.items[0] ? <Thumb ex={p.items[0].ex} /> : null}</span>
        <span className="tx"><span className="h num">{p.name}</span><span>{count}</span><span className="q">{when}</span>{off ? <span className="q">{off}</span> : null}</span>
      </button>;
      return desk ? <div key={id}>{row}<div className="acts">{([['Sửa', P.openEdit], ['Nhân bản', P.duplicate], ['Xóa', P.askDelete]] as const).map(([t, f]) => <button key={t} className="txt" aria-label={`${t} ${p.name}`} onClick={() => f(id)}>{t}</button>)}</div></div> : row;
    })}</div>
    {plans.length ? null : <p className="empty">Chưa có buổi tập nào. Tạo buổi đầu tiên, đặt tên và chọn bài.</p>}
    {desk ? null : <button className="btn wide" onClick={() => P.openEdit(null)}>Tạo buổi mới</button>}
  </main>;
}
