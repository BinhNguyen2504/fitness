// S03 — Đang tập. Mọi trạng thái S03a đến S03e ở một chỗ, nút chính luôn cùng vị trí.
import { tr } from '../i18n.ts';
import { useEffect, useRef, type ReactNode } from 'react';
import * as A from '../app.ts';
import { brief, load, range, result } from '../fmt.ts';
import * as R from '../rules.ts';
import type { Live, Run } from '../types.ts';
import { Figure } from './Figure.tsx';
import { hueOf } from '../hue.ts';
import { Icon } from './Icon.tsx';
import { RestClock, Steps } from './parts.tsx';

const nowrap = (t: string) => t.split(' ').map((w, n) => <span key={n}>{n ? ' ' : ''}{w.includes('-') ? <span className="nw">{w}</span> : w}</span>);

const Head = ({ a, bare }: { a: Live; bare?: boolean }) => <>
  <header className="top">
    {bare ? <i /> : <button className="txt ico" onClick={A.goHome}><Icon k="back" />{tr('Ra ngoài')}</button>}
    <div className="prog"><b>{R.percent(a.s)}%</b><span>{tr`${R.doneSets(a.s)}/${R.allSets(a.s)} hiệp, ${R.doneItems(a.s)}/${R.open(a.s).length} bài`}</span></div>
    {bare ? <i /> : <button className="txt ico" onClick={() => A.openSheet({ k: 'list' })}><Icon k="list" />{tr('Danh sách')}</button>}
  </header>
  <Steps s={a.s} now={R.current(a).id} />
</>;

/** Đếm ngược và đang giữ: chỉ còn vạch tiến độ, một số rất lớn và nút chính. */
function Holding({ s, a, run }: { s: A.State; a: Live; run: Run }) {
  const hue = hueOf(s.docs, a.s.plan), now = A.useNow(), i = R.current(a), n = R.doneOf(i).length, side = i.calc[1] ? a.half ? tr(', bên phải') : tr(', bên trái') : '', name = tr`${A.title(i)}, hiệp ${n + 1}/${i.sets}${side}`;
  if (run.step === 'count') return <main className={`tap mid wall h${hue}`}>
    <Head a={a} bare />
    <div className="ctr"><h1 className="nm">{tr('Vào tư thế')}</h1><div className="num giant" role="timer" aria-live="off">{Math.min(s.device.count, Math.max(1, Math.ceil(s.device.count - (now - run.at) / 1000)))}</div><p className="q">{name}</p></div>
    <button key="cancel" className="go out" onClick={A.cancelCount}>{tr('Hủy')}</button>
  </main>;
  const t = Math.max(0, Math.floor((now - run.at) / 1000)), p = R.before(A.pastOf(s), a.s, i, n), goal = range(i.lo, i.hi), enough = t >= i.lo;
  return <main className={`tap mid wall h${hue} ${enough ? 'hit' : ''}`}>
    <Head a={a} bare />
    <div className="ctr"><h1 className="nm">{name}</h1><div className="num giant" role="timer" aria-live="off">{t}</div><p className="sub">{enough ? tr`Đã đủ mục tiêu ${goal} giây` : tr`Mục tiêu ${goal} giây` + (p ? tr`, lần trước ${(i.calc[1] && !a.half ? p.l : p.r) ?? p.r}` : '')}</p></div>
    <button key="stop" className="go" onClick={A.stop}>{tr('Dừng')}</button>
  </main>;
}

export function Workout({ s, a }: { s: A.State; a: Live }) {
  const tiles = useRef<HTMLDivElement>(null), i = R.current(a), l = R.doneOf(i), n = l.length;
  useEffect(() => { tiles.current?.querySelector('.now')?.scrollIntoView?.({ block: 'nearest', inline: 'center' }); }, [i.id, n, a.phase]);
  if (s.run) return <Holding s={s} a={a} run={s.run} />;
  const [by, side, kind] = i.calc, past = A.pastOf(s), logged = a.phase === 'logged', isFull = R.full(i), idle = !logged && (isFull || !!i.skip);
  const next = R.nextItem(a.s, i.id, isFull || i.skip ? 'after' : 'here'), over = !next, p = R.before(past, a.s, i, n), target = tr`Mục tiêu ${range(i.lo, i.hi)}`;
  const from = a.last && a.last.item !== i.id && !logged ? R.itemOf(a.s, a.last.item) : null, just = !a.half && (!n || a.adv) ? from : null; // S03d. Tự sang bài đã tập dở thì hiện cả dòng này lẫn hàng ô
  const edit = () => A.openSheet({ k: 'num', item: i.id, set: null });

  let line: ReactNode, main: ReactNode;
  if (logged) {
    line = over ? <p className="line q">{tr('Đã xong tất cả các hiệp của hôm nay.')}</p> : <button className="btn wide" onClick={A.noRest}>{isFull ? tr`Không nghỉ, sang ${A.title(next)}` : tr`Không nghỉ, sang hiệp ${n + 1}`}</button>;
    main = over ? <button className="go" onClick={A.finish}>{tr('Kết thúc buổi')}</button> : <button className="go" onClick={A.rest}>{tr('Bắt đầu nghỉ')}</button>;
  } else if (idle) {
    line = <p className="line q">{isFull ? tr('Bài này đã đủ hiệp.') : tr('Hôm nay bỏ qua bài này.')}</p>;
    main = over ? <button className="go" onClick={A.finish}>{tr('Kết thúc buổi')}</button> : <button className="go" onClick={() => A.openItem(next.id)}>{tr`Sang ${A.title(next)}`}</button>;
  } else if (by === 'giây') {
    const hold = tr`Giữ ${range(i.lo, i.hi)} giây`, was = a.half ? tr`Trái đã giữ ${a.half.l}` : p ? tr`Lần trước ${brief(i.calc, p)}` : tr('Chưa có lần trước'), lt = load(i.calc, a.draft);
    line = kind === 'không' ? <p className="line"><b>{hold}</b><span className="q end">{was}</span></p>
      : <button className="line" onClick={edit}><b>{lt ? lt[0]!.toUpperCase() + lt.slice(1) : kind === 'dây' ? tr('Không dây') : tr('Không tạ')}</b><span className="q">{hold}<br />{was}</span><b>{tr('Sửa')}</b></button>;
    main = <button className="go" onClick={A.hold}>{side ? a.half ? tr('Bắt đầu bên phải') : tr('Bắt đầu bên trái') : tr('Bắt đầu')}</button>;
  } else {
    line = <button className="line" onClick={edit}><b>{result(i.calc, a.draft)}</b><span className="q">{target}{p ? <><br />{tr('Lần trước')}{' '}{brief(i.calc, p)}</> : null}</span><b>{tr('Sửa')}</b></button>;
    main = <button className="go" onClick={A.done}>{tr`Xong hiệp ${n + 1}`}</button>;
  }
  const was = (k: number) => { const d = R.before(past, a.s, i, k); return d ? brief(i.calc, d) : ''; }; // số lần trước nằm mờ trong ô chưa làm
  const cue = A.look(i.ex)?.cue ?? [], last = l.at(-1);
  const justRow = just ? <div className="just"><span>{tr('Vừa xong')}{' '}{R.doneOf(just).length}/{just.sets}<br /><b>{nowrap(A.title(just))}</b></span><button className="txt" onClick={() => A.openSheet({ k: 'num', item: just.id, set: a.last!.set })}>{tr('Sửa')}</button><button className="txt" onClick={A.undo}>{tr('Hoàn tác')}</button></div> : null;
  return <main className={`tap wall h${hueOf(s.docs, a.s.plan)}`}>
    <Head a={a} />
    <Figure ex={i.ex} name={A.title(i)} />
    {/* Thứ tự đọc: tên bài, số hiệp, nút chính, rồi phần còn lại. Vị trí nhìn thấy do CSS đặt, nút chính luôn ở đáy. */}
    <section className="pan">
      <div className="nmr"><h1 className="nm">{just && a.adv ? <span className="q">{tr('Tiếp theo ')}</span> : null}{nowrap(A.title(i))}</h1></div>
      <div className="bigr">
        {logged ? <div className="num big bd">{tr('Xong hiệp')}{' '}{n}<s>/{i.sets}</s></div> : <div className="num big"><small>{tr('Hiệp')}</small> {Math.min(n + 1, i.sets)}<s>/{i.sets}</s></div>}
        {a.rest && !logged ? <RestClock rest={a.rest} /> : null}
      </div>
      <div className="act">{main}</div>
      {/* Nằm cùng hàng với tên bài, nhưng đọc sau nút chính */}
      <button className="pill how ico" onClick={() => A.openGuide(i.ex)}><Icon k="help" />{tr('Hướng dẫn')}</button>
      {logged && last ? <div className="just rec"><span>{tr('Đã ghi')}<br /><b>{result(i.calc, last)}</b></span><button className="txt" onClick={() => A.openSheet({ k: 'num', item: i.id, set: last.id })}>{tr('Sửa')}</button>{a.last ? <button className="txt" onClick={A.undo}>{tr('Hoàn tác')}</button> : null}</div>
        : justRow && n ? justRow : cue.length ? <div className="cue">{cue.slice(0, 2).map((c) => <span key={c}>{c}</span>)}</div> : null}
      {justRow && !n ? justRow
        : <div className="tiles"><div className="row" ref={tiles}>{Array.from({ length: Math.max(i.sets, n) }, (_, k) => { const d = l[k]; return d
          ? <button key={k} className="tile" aria-label={tr`Sửa hiệp ${k + 1}, đang là ${result(i.calc, d)}`} onClick={() => A.openSheet({ k: 'num', item: i.id, set: d.id })}><Icon k="done" />{brief(i.calc, d)}</button>
          : <span key={k} className={`tile ${k === n && !logged ? 'now' : 'to'}`} role="img" aria-label={k === n && !logged ? tr`Hiệp ${k + 1}, đang tới` : tr`Hiệp ${k + 1}, chưa làm`}>{was(k)}</span>; })}</div>
          {a.half ? <button className="txt" onClick={A.undo}>{tr('Bỏ bên trái')}</button> : !logged && a.last && !from ? <button className="txt" onClick={A.undo}>{tr('Hoàn tác')}</button> : null}</div>}
      <div className="ln">{line}</div>
    </section>
  </main>;
}
