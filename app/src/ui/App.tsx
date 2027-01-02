import { useEffect, useState, type ReactNode } from 'react';
import * as A from '../app.ts';
import * as P from '../plans.ts';
import { doneSets, allSets, percent } from '../rules.ts';
import { History, RecordView } from './History.tsx';
import { deleteSession } from '../records.ts';
import { date } from '../fmt.ts';
import { dayOf } from '../rules.ts';
import { Home } from './Home.tsx';
import { PlanView } from './PlanView.tsx';
import { Workout } from './Workout.tsx';
import { Finished } from './Finished.tsx';
import { Guide } from './Guide.tsx';
import { Library } from './Library.tsx';
import { Settings } from './Settings.tsx';
import { Editor } from './Editor.tsx';
import { ExForm } from './ExForm.tsx';
import { ListSheet, NumSheet, PickSheet, PickToday, SwapSheet } from './sheets.tsx';
import { Dialog, Full, Top } from './parts.tsx';
import { Icon, type Glyph } from './Icon.tsx';

/** Máy tính từ 960 px. Điện thoại nằm ngang rộng tới 956 px nhưng thấp, nên xét thêm chiều cao (QC-15). */
const DESK = matchMedia('(min-width: 960px) and (min-height: 501px)');
function useLayout() {
  const read = () => ({ desk: DESK.matches, xl: parseFloat(getComputedStyle(document.documentElement).fontSize) > 20 }), [v, set] = useState(read);
  useEffect(() => { const f = () => set((o) => { const n = read(); return n.desk === o.desk && n.xl === o.xl ? o : n; }); addEventListener('resize', f); document.addEventListener('visibilitychange', f); return () => { removeEventListener('resize', f); document.removeEventListener('visibilitychange', f); }; }, []);
  return v;
}

/** Các hộp thoại về plan và bài tập (H01, H02, S06, S07). */
function choicesOf(s: A.State, d: A.Dlg): { title: string; text: string; choices: [string, () => void][] } | null {
  switch (d.k) {
    case 'deleteSession': {
      const x = A.pastOf(s).find(p => p.id === d.id)?.s;
      if (!x) return null;
      const when = date(x.day, dayOf(Date.now()));
      return { title: 'Xóa buổi tập này?', text: `${d.changed ? 'Buổi này vừa thay đổi. ' : ''}Các hiệp của ${x.name} ${when === 'hôm nay' ? when : 'ngày ' + when} sẽ mất khỏi lịch sử và kết quả từng bài. Plan không đổi.`, choices: [['Giữ lại', P.closeDlg], ['Xóa buổi', () => deleteSession(d)]] };
    }
    case 'draft': return { title: d.id ? 'Có bản đang soạn dở' : 'Có buổi mới đang soạn dở', text: '', choices: [['Soạn tiếp', () => P.resumeDraft(d.id)], ['Bỏ bản dở', () => P.dropDraft(d.id, true)]] };
    case 'discard': return { title: 'Bỏ các thay đổi?', text: '', choices: [['Sửa tiếp', P.closeDlg], ['Bỏ thay đổi', P.discard]] };
    case 'del': return { title: `Xóa ${A.planOf(s, d.id)?.name ?? 'buổi này'}?`, text: `${d.changed ? 'Buổi này vừa thay đổi. ' : ''}Buổi này không còn trong danh sách. Lịch sử đã tập vẫn giữ.`, choices: [['Giữ lại', P.closeDlg], ['Xóa', () => P.deletePlan(d)]] };
    case 'h01': return P.h01(d);
    case 'queue': return P.h01Queue(d);
    case 'gone': return { title: 'Buổi này đã bị xóa ở nơi khác', text: 'Phần bạn đang sửa vẫn còn trên máy này.', choices: [['Giữ buổi này với phần tôi sửa', () => P.keepGone(d.key, true)], ['Xóa buổi', () => P.keepGone(d.key, false)]] };
    case 'restore': return { title: 'Bỏ phần bạn đã sửa?', text: '', choices: [['Giữ phần đã sửa', P.closeDlg], ['Khôi phục', () => P.restore(d.ex)]] };
    case 'delex': return { title: `Xóa ${A.look(d.ex)?.name ?? 'bài này'}?`, text: 'Bài này không còn trong thư viện. Lịch sử đã tập vẫn giữ.', choices: [['Giữ lại', P.closeDlg], ['Xóa', () => P.deleteEx(d.ex)]] };
    case 'used': return { title: 'Chưa xóa được bài này', text: `Bài này đang có trong ${d.name}. Bỏ khỏi buổi trước khi xóa.`, choices: [['Đã hiểu', P.closeDlg]] };
  }
}

export function App({ account }: { account?: ReactNode }) {
  const s = A.useApp(), { desk, xl } = useLayout(), r = s.route;
  if (s.boot === 'loading') return <main className="pg"><Top left={<h1>Hôm nay tập gì?</h1>} /></main>;
  if (s.boot === 'fail') return <main className="pg"><Top left={<h1>Không mở được dữ liệu trên máy</h1>} /><p className="q">Đóng hẳn ứng dụng rồi mở lại. Các buổi đã ghi không bị đổi.</p><button className="btn wide" onClick={() => void A.boot()}>Thử lại</button></main>;
  // Chỉ khóa nội dung khi thật sự có lớp phủ: tính từ đúng thứ sẽ vẽ ra
  const record = r.s === 'record' ? A.pastOf(s).find(p => p.id === r.id) : null;
  const input = s.sheet?.k === 'num' ? s.sheet : null;
  const num = record && input && record.s.items.some(i => i.id === input.item && i.done.some(x => x.id === input.set && x.x % 2 === 0)) ? input : null;
  const live = s.live, ask = live && s.ask?.id === live.id && !s.clash ? s.ask : null, pick = s.sheet?.k === 'pick' && 'into' in s.sheet && r.s === 'edit' && !desk && s.edit, sheet = live && r.s === 'tap' ? s.sheet : null, dlg = s.dlg && !s.clash && !ask ? choicesOf(s, s.dlg) : null, covered = !!(num || sheet || pick || ask || dlg || s.clash),
    main = r.s === 'home' || r.s === 'lib' || r.s === 'history', tabs: [string, string, () => void][] = [['home', 'Tập', A.goHome], ['lib', 'Thư viện', A.openLibrary], ['history', 'Lịch sử', A.openHistory], ...(desk ? [['set', 'Cài đặt', A.openSettings] as [string, string, () => void]] : [])];
  const nav = main || (desk && r.s === 'set') ? <nav className={desk ? 'rail' : 'tabs'} aria-label="Màn hình chính">{tabs.map(([k, t, f]) => <button key={k} className={r.s === k ? 'on' : ''} aria-current={r.s === k ? 'page' : undefined} onClick={f}><Icon k={k === 'home' ? 'tap' : k as Glyph} />{t}</button>)}</nav> : null;
  return <div className={`${desk ? 'desk' : 'phone'} ${!desk && main ? 'tabbed' : ''} ${xl ? 'xl' : ''} ${s.unsaved ? 'short' : ''}`}>
    <div inert={covered} data-way={s.way || undefined}>
      {desk ? nav : null}
      {r.s === 'history' ? <History s={s} month={r.month} />
        : r.s === 'record' ? (record ? <RecordView id={record.id} session={record.s} docs={s.docs} /> : null)
        : r.s === 'home' ? <Home s={s} desk={desk} /> : r.s === 'plan' ? <PlanView s={s} id={r.id} desk={desk} /> : r.s === 'tap' ? (live ? <Workout s={s} a={live} /> : null) : r.s === 'done' ? (s.ended ? <Finished s={s} e={s.ended} /> : null) : r.s === 'lib' ? <Library s={s} /> : r.s === 'edit' ? (s.edit ? <Editor s={s} e={s.edit} desk={desk} /> : null) : r.s === 'form' ? (s.form ? <ExForm s={s} f={s.form} /> : null) : r.s === 'guide' ? <Guide key={r.ex} s={s} ex={r.ex} tap={!!r.tap} /> : <Settings s={s} desk={desk} account={account} />}
      {desk ? null : nav}
    </div>
    {record && num ? <NumSheet s={s} a={record} item={num.item} set={num.set} /> : null}
    {live && sheet?.k === 'list' ? <ListSheet a={live} /> : null}
    {live && sheet?.k === 'num' ? <NumSheet s={s} a={live} item={sheet.item} set={sheet.set} /> : null}
    {live && sheet?.k === 'swap' ? <SwapSheet a={live} open={sheet.open} /> : null}
    {live && sheet?.k === 'pick' && !('into' in sheet) ? <PickToday s={s} a={live} item={sheet.item} /> : null}
    {pick ? <PickSheet s={s} title="Thêm bài" has={new Set(pick.p.items.map((i) => i.ex))} pick={P.addTo} close={A.closeSheet} /> : null}
    {dlg ? <Dialog key={dlg.title} confirmation={s.dlg && 'instance' in s.dlg ? s.dlg.instance : undefined} hold={s.dlg?.k === 'queue' || s.dlg?.k === 'h01' || s.dlg?.k === 'gone'} {...dlg} /> : null}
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
    <div role="status">{s.toast && !(covered && s.undoToast) ? <div className="toast">{s.toast}{s.undoToast ? <button className="txt" onClick={s.undoToast}>Hoàn tác</button> : null}</div> : null}</div>
    <div className="sr" aria-live="polite">{s.say}</div>
  </div>;
}
