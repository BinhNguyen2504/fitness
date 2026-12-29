// S03 — Đang tập. Mọi trạng thái S03a đến S03e ở một chỗ, nút chính luôn cùng vị trí.
import { useEffect, useRef, type ReactNode } from 'react';
import * as A from '../app.ts';
import { brief, clock, load, range, result } from '../fmt.ts';
import { picture } from '../library.ts';
import * as R from '../rules.ts';
import type { Item, Live, Rest, Run } from '../types.ts';
import { Bar } from './parts.tsx';

const nowrap = (t: string) => t.split(' ').map((w, n) => <span key={n}>{n ? ' ' : ''}{w.includes('-') ? <span className="nw">{w}</span> : w}</span>);

function RestClock({ rest }: { rest: Rest }) {
  const { sec, mark } = R.restState(rest, A.useNow());
  return <div className={`rest ${mark ? 'due' : ''}`} role="timer" aria-live="off"><span>{mark ? `Đủ ${clock(mark)}` : 'Nghỉ'}</span><b className="num">{clock(sec)}</b></div>;
}

function Figure({ i }: { i: Item }) {
  const e = A.look(i.ex), src = picture(e?.still ?? e?.pic);
  // Phần 1 dùng ảnh tĩnh cùng tư thế. 3D làm ở phần 2.
  const tag = e?.still ? '' : e && !e.own ? 'Nhóm cơ, bài này chưa có 3D' : 'Bài tự thêm, không có 3D';
  return <div className="slot">{src ? <img alt={`Hình bài ${i.name}`} src={src} /> : null}{tag ? <div className="tag">{tag}</div> : null}</div>;
}

const Head = ({ a, bare }: { a: Live; bare?: boolean }) => <>
  <header className="top">
    {bare ? <i /> : <button className="txt" onClick={A.goHome}>Ra ngoài</button>}
    <div className="prog"><b>{R.percent(a.s)}%</b><span>{R.doneSets(a.s)}/{R.allSets(a.s)} hiệp, {R.doneItems(a.s)}/{R.open(a.s).length} bài</span></div>
    {bare ? <i /> : <button className="txt" onClick={() => A.openSheet({ k: 'list' })}>Danh sách</button>}
  </header>
  <Bar v={R.percent(a.s)} />
</>;

/** Đếm ngược và đang giữ: chỉ còn vạch tiến độ, một số rất lớn và nút chính. */
function Holding({ s, a, run }: { s: A.State; a: Live; run: Run }) {
  const now = A.useNow(), i = R.current(a), n = R.doneOf(i).length, side = i.calc[1] ? `, bên ${a.half ? 'phải' : 'trái'}` : '', name = `${i.name}, hiệp ${n + 1}/${i.sets}${side}`;
  if (run.step === 'count') return <main className="tap mid">
    <Head a={a} bare />
    <div className="ctr"><h1 className="nm">Vào tư thế</h1><div className="num giant" role="timer" aria-live="off">{Math.min(s.device.count, Math.max(1, Math.ceil(s.device.count - (now - run.at) / 1000)))}</div><p className="q">{name}</p></div>
    <button key="cancel" className="go out" onClick={A.cancelCount}>Hủy</button>
  </main>;
  const t = Math.max(0, Math.floor((now - run.at) / 1000)), p = R.before(A.pastOf(s), a.s, i, n), goal = `mục tiêu ${range(i.lo, i.hi)} giây`, enough = t >= i.lo;
  return <main className={`tap mid ${enough ? 'hit' : ''}`}>
    <Head a={a} bare />
    <div className="ctr"><h1 className="nm">{name}</h1><div className="num giant" role="timer" aria-live="off">{t}</div><p className="sub">{enough ? `Đã đủ ${goal}` : `M${goal.slice(1)}${p ? `, lần trước ${i.calc[1] && !a.half ? p.l : p.r}` : ''}`}</p></div>
    <button key="stop" className="go" onClick={A.stop}>Dừng</button>
  </main>;
}

export function Workout({ s, a }: { s: A.State; a: Live }) {
  const tiles = useRef<HTMLDivElement>(null), i = R.current(a), l = R.doneOf(i), n = l.length;
  useEffect(() => { tiles.current?.querySelector('.now')?.scrollIntoView?.({ block: 'nearest', inline: 'center' }); }, [i.id, n, a.phase]);
  if (s.run) return <Holding s={s} a={a} run={s.run} />;
  const [by, side, kind] = i.calc, past = A.pastOf(s), logged = a.phase === 'logged', isFull = R.full(i), idle = !logged && (isFull || !!i.skip);
  const next = R.nextItem(a.s, i.id, isFull || i.skip ? 'after' : 'here'), over = !next, p = R.before(past, a.s, i, n), target = `Mục tiêu ${range(i.lo, i.hi)}`;
  const from = a.last && a.last.item !== i.id && !logged ? R.itemOf(a.s, a.last.item) : null, just = !a.half && (!n || a.adv) ? from : null; // S03d. Tự sang bài đã tập dở thì hiện cả dòng này lẫn hàng ô
  const edit = () => A.openSheet({ k: 'num', item: i.id, set: null });

  let line: ReactNode, main: ReactNode;
  if (logged) {
    line = over ? <p className="line q">Đã xong tất cả các hiệp của hôm nay.</p> : <button className="btn wide" onClick={A.noRest}>{isFull ? `Không nghỉ, sang ${next.name}` : `Không nghỉ, sang hiệp ${n + 1}`}</button>;
    main = over ? <button className="go" onClick={A.finish}>Kết thúc buổi</button> : <button className="go" onClick={A.rest}>Bắt đầu nghỉ</button>;
  } else if (idle) {
    line = <p className="line q">{isFull ? 'Bài này đã đủ hiệp.' : 'Hôm nay bỏ qua bài này.'}</p>;
    main = over ? <button className="go" onClick={A.finish}>Kết thúc buổi</button> : <button className="go" onClick={() => A.openItem(next.id)}>Sang {next.name}</button>;
  } else if (by === 'giây') {
    const hold = `Giữ ${range(i.lo, i.hi)} giây`, was = a.half ? `Trái đã giữ ${a.half.l}` : p ? `Lần trước ${brief(i.calc, p)}` : 'Chưa có lần trước', lt = load(i.calc, a.draft);
    line = kind === 'không' ? <p className="line"><b>{hold}</b><span className="q end">{was}</span></p>
      : <button className="line" onClick={edit}><b>{lt ? lt[0]!.toUpperCase() + lt.slice(1) : kind === 'dây' ? 'Không dây' : 'Không tạ'}</b><span className="q">{hold}<br />{was}</span><b>Sửa</b></button>;
    main = <button className="go" onClick={A.hold}>{side ? `Bắt đầu bên ${a.half ? 'phải' : 'trái'}` : 'Bắt đầu'}</button>;
  } else {
    line = <button className="line" onClick={edit}><b>{result(i.calc, a.draft)}</b><span className="q">{target}{p ? <><br />Lần trước {brief(i.calc, p)}</> : null}</span><b>Sửa</b></button>;
    main = <button className="go" onClick={A.done}>Xong hiệp {n + 1}</button>;
  }
  const cue = A.look(i.ex)?.cue ?? [], last = l.at(-1);
  const justRow = just ? <div className="just"><span>Vừa xong {R.doneOf(just).length}/{just.sets}<br /><b>{nowrap(just.name)}</b></span><button className="txt" onClick={() => A.openSheet({ k: 'num', item: just.id, set: a.last!.set })}>Sửa</button><button className="txt" onClick={A.undo}>Hoàn tác</button></div> : null;
  return <main className="tap">
    <Head a={a} />
    <Figure i={i} />
    {/* Thứ tự đọc: tên bài, số hiệp, nút chính, rồi phần còn lại. Vị trí nhìn thấy do CSS đặt, nút chính luôn ở đáy. */}
    <section className="pan">
      <div className="nmr"><h1 className="nm">{just && a.adv ? <span className="q">Tiếp theo </span> : null}{nowrap(i.name)}</h1></div>
      <div className="bigr">
        {logged ? <div className="num big bd">Xong hiệp {n}<s>/{i.sets}</s></div> : <div className="num big"><small>Hiệp</small> {Math.min(n + 1, i.sets)}<s>/{i.sets}</s></div>}
        {a.rest && !logged ? <RestClock rest={a.rest} /> : null}
      </div>
      <div className="act">{main}</div>
      {logged && last ? <div className="just rec"><span>Đã ghi<br /><b>{result(i.calc, last)}</b></span><button className="txt" onClick={() => A.openSheet({ k: 'num', item: i.id, set: last.id })}>Sửa</button>{a.last ? <button className="txt" onClick={A.undo}>Hoàn tác</button> : null}</div>
        : justRow && n ? justRow : cue.length ? <div className="cue">{cue.slice(0, 2).map((c) => <span key={c}>{c}</span>)}</div> : null}
      {justRow && !n ? justRow
        : <div className="tiles"><div className="row" ref={tiles}>{Array.from({ length: Math.max(i.sets, n) }, (_, k) => { const d = l[k]; return d
          ? <button key={k} className="tile" aria-label={`Sửa hiệp ${k + 1}, đang là ${result(i.calc, d)}`} onClick={() => A.openSheet({ k: 'num', item: i.id, set: d.id })}>{brief(i.calc, d)}</button>
          : <span key={k} className={`tile ${k === n && !logged ? 'now' : 'to'}`} role="img" aria-label={`Hiệp ${k + 1}, ${k === n && !logged ? 'đang tới' : 'chưa làm'}`} />; })}</div>
          {a.half ? <button className="txt" onClick={A.undo}>Bỏ bên trái</button> : !logged && a.last && !from ? <button className="txt" onClick={A.undo}>Hoàn tác</button> : null}</div>}
      <div className="ln">{line}</div>
    </section>
  </main>;
}
