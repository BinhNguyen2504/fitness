// S04 — Hướng dẫn bài.
import { lang, tr } from '../i18n.ts';
import { Fragment, useState, type ReactNode } from 'react';
import * as A from '../app.ts';
import { brief, date, exact, first, load, result } from '../fmt.ts';
import { change, home, useModel } from '../model.ts';
import { usePhoto } from '../photo.ts';
import { openForm } from '../plans.ts';
import * as R from '../rules.ts';
import type { Exercise } from '../types.ts';
import { hueOf } from '../hue.ts';
import { Figure } from './Figure.tsx';
import { Icon } from './Icon.tsx';
import { Trend } from './Trend.tsx';
import { RestClock, Seg, Top } from './parts.tsx';

/** Điều khiển và chú giải. Đang dùng ảnh thì chú giải chỉ để đọc, vì không tắt được màu trong ảnh. */
function Controls() {
  const { status, phase, look } = useModel(), on = status === 'on', off = (v: boolean) => (on && !v ? 'lg off' : 'lg');
  const muscles = <><i className="k1" />{tr('Cơ chính')}<i className="k2" />{tr('Hỗ trợ')}</>, care = <><i className="k3" />{tr('Cẩn thận')}</>;
  return <>
    {status === 'fail' ? null : <><div className="ctl">
      <button className="pill ico" onClick={() => change({ playing: !look.playing })}><Icon k={look.playing ? 'pause' : 'play'} />{look.playing ? tr('Tạm dừng') : tr('Phát')}</button>
      <button className={`pill ico ${look.slow ? 'on' : ''}`} aria-pressed={look.slow} onClick={() => change({ slow: !look.slow })}><Icon k="slow" />{tr('Chậm')}</button>
      <button className="pill ico" onClick={home}><Icon k="turn" />{tr('Góc đầu')}</button>
    </div><p className="phase" aria-hidden="true">{on ? tr(phase) : ''}</p></>}
    <div className="leg">{status === 'fail' ? <><span className="lg">{muscles}</span><span className="lg">{care}</span></> : <>
      <button className={off(look.muscles)} aria-pressed={look.muscles} onClick={() => change({ muscles: !look.muscles })}>{muscles}</button>
      <button className={off(look.care)} aria-pressed={look.care} onClick={() => change({ care: !look.care })}>{care}</button></>}</div>
  </>;
}

const Part = ({ title, children }: { title: string; children: ReactNode }) => (children ? <><h2>{title}</h2><p>{children}</p></> : null);
function How({ e, edit }: { e: Exercise | null; edit: boolean }) {
  const g = e?.guide; if (!g) return <><p className="q">{tr('Chưa có hướng dẫn cho bài này.')}</p>{e && edit ? <button className="btn wide" onClick={() => openForm(e.id)}>{tr('Thêm hướng dẫn')}</button> : null}</>;
  return <>
    {g.errors.length ? <><h2>{tr('Lỗi cần tránh')}</h2>{g.errors.map(([bad, fix]) => <div key={bad} className="er"><b>{bad}</b><span>{fix}</span></div>)}</> : null}
    <Part title={tr('Vùng cần cẩn thận')}>{g.care || g.why ? <>{g.care ? <b>{g.care}. </b> : null}{g.why}</> : null}</Part>
    <Part title={tr('Nhóm cơ')}>{[g.prime && tr`Chính: ${g.prime}.`, g.assist && tr`Hỗ trợ: ${g.assist}.`].filter(Boolean).join(' ')}</Part>
    <Part title={tr('Chuẩn bị')}>{g.setup}</Part>
    <Part title={tr('Chuyển động và nhịp thở')}>{g.motion}</Part>
    <Part title={tr('Cảm nhận cơ')}>{g.feel}</Part>
    {e.own ? null : <p className="src q">{(e.edited ? tr('Hướng dẫn này đã được bạn sửa. ') : '') + tr('Nội dung chưa được người có chuyên môn thẩm định. Mô hình: Z-Anatomy và BodyParts3D, CC BY-SA 4.0, đã giản lược và phủ da.')}</p>}
  </>;
}

function Results({ s, ex }: { s: A.State; ex: string }) {
  const times = R.timesOf(A.pastOf(s), ex), { most, heavy } = R.bestOf(times), today = R.dayOf(Date.now()); if (!times.length || !most) return <p className="q">{tr('Chưa tập bài này lần nào.')}</p>;
  const c = times[0]!.calc;
  return <>
    <div className="two"><div><span className="q">{c[0] === 'giây' ? tr('Giữ lâu nhất') : tr('Nhiều rep nhất')}</span><b>{result(c, most)}</b></div>{heavy ? <div><span className="q">{tr('Nặng nhất')}</span><b>{result(c, heavy)}</b></div> : null}</div>
    <Trend times={times} today={today} />
    <h2>{tr('Các lần tập')}</h2>
    {times.map(({ id, day, calc, sets }) => { const a = sets[0]!, even = sets.every((d) => d.kg === a.kg && d.band === a.band), lt = load(calc, a);
      return <div key={id} className="kv"><span>{first(date(day, today))}{even && lt ? `, ${lt}` : ''}</span>
        <b className={even ? 'row' : ''}>{sets.map((d, k) => <Fragment key={d.id}>{k ? <span className="sr">, </span> : null}<span>{even ? brief(calc, d) : exact(calc, d)}</span></Fragment>)}</b></div>; })}
  </>;
}

const More = ({ id, n }: { id: string; n: number }) => { const src = usePhoto(id); return src ? <img alt={tr`Ảnh ${n}`} src={src} /> : null; };

export function Guide({ s, ex, tap }: { s: A.State; ex: string; tap: boolean }) {
  const [tab, setTab] = useState<'how' | 'log'>(s.route.s === 'guide' && s.route.log ? 'log' : 'how'), a = tap ? s.live : null, e = A.look(ex);
  const name = e?.name ?? [...(a ? [a.s] : []), ...A.pastOf(s).map((p) => p.s)].flatMap((x) => x.items).find((i) => i.ex === ex)?.name ?? tr('Bài đã xóa'); // bài không còn trong thư viện thì dùng tên đã chép
  const set = a ? Math.min(R.doneOf(R.current(a)).length + (a.phase === 'logged' ? 0 : 1), R.current(a).sets) : 0;
  return <main className={`pg gd ${a ? `h${hueOf(s.docs, a.s.plan)}` : ''}`}>
    <Top left={<button className="txt ico" onClick={A.back}><Icon k="back" />{a ? tr`Về hiệp ${set}` : tr('Quay lại')}</button>} right={a?.rest ? <RestClock rest={a.rest} /> : e && !tap ? <button className="txt ico" onClick={() => openForm(ex)}><Icon k="edit" />{tr('Sửa')}</button> : null} />
    <div className="gdl"><Figure ex={ex} name={name} guide />{e?.move ? <Controls /> : null}{e?.pics && e.pics.length > 1 ? <div className="more">{e.pics.slice(1).map((id, n) => <More key={id} id={id} n={n + 2} />)}</div> : null}</div>
    <div className="gdr">
      <h1 className="nm">{name}</h1>
      {e?.alt && e.alt !== name ? <p className="q alt" lang={lang() === 'en' ? 'vi' : 'en'}>{e.alt}</p> : null}
      <Seg label={tr('Nội dung')} list={[[tr('Hướng dẫn'), 'how'], [tr('Kết quả'), 'log']]} on={tab} set={setTab} />
      {tab === 'how' ? <How e={e} edit={!tap} /> : <Results s={s} ex={ex} />}
    </div>
  </main>;
}
