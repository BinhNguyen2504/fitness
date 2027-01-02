// S09 và S10. Ngày cố định theo lúc bắt đầu, không suy lại từ giờ UTC.
import { dayMonth, lang, monthYear, tr, weekDays } from '../i18n.ts';
import * as A from '../app.ts';
import { brief, date, load, result, unit } from '../fmt.ts';
import { missed, visible } from '../history.ts';
import { askDelete } from '../records.ts';
import * as R from '../rules.ts';
import type { Doc, Past, Plan, Session } from '../types.ts';
import { hueOf } from '../hue.ts';
import { Body, hasBody } from './Body.tsx';
import { Icon } from './Icon.tsx';
import { Steps, Top } from './parts.tsx';

const summary = (s: Session) => tr`${R.doneSets(s)}/${R.allSets(s)} hiệp`;
const key = (d: Date) => R.dayOf(d.getTime()).slice(0, 7);

function Calendar({ month, today, list, prev, hue }: { hue: (p: Past) => number; month: string; today: string; list: Past[]; prev: boolean }) {
  const first = new Date(month + '-01T12:00:00'), y = first.getFullYear(), m = first.getMonth();
  const move = (n: number) => A.changeMonth(key(new Date(y, m + n, 1)));
  const count = new Date(y, m + 1, 0).getDate(), offset = (first.getDay() + 6) % 7;
  return <>
    <div className="month">
      <button aria-label={prev ? tr('Tháng trước') : tr('Không có buổi nào trước đó')} disabled={!prev} onClick={() => move(-1)}>‹</button>
      <h2 aria-live="polite">{monthYear(m + 1, y)}</h2>
      <button aria-label={tr('Tháng sau')} disabled={month >= today.slice(0, 7)} onClick={() => move(1)}>›</button>
    </div>
    <div className="calendar">
      {weekDays().map(t => <span className="q" key={t}>{t}</span>)}
      {Array.from({ length: offset }, (_, n) => <span key={-n - 1} />)}
      {Array.from({ length: count }, (_, n) => {
        const day = month + '-' + String(n + 1).padStart(2, '0'), here = list.filter(p => p.s.day === day);
        const current = day === today ? 'date' : undefined;
        if (!here.length) return <span key={day} aria-current={current}>{n + 1}</span>;
        const label = here.map(({ s }) => tr`${s.name}, ${R.percent(s)} phần trăm`).join(', ');
        return <button key={day} className={`wall h${hue(here[0]!)}`} aria-current={current} aria-label={lang() === 'en' ? `${dayMonth(n + 1, m + 1)}, ${label}` : `${n + 1} tháng ${m + 1}, ${label}`} onClick={() => {
          if (here.length === 1) return A.openRecord(here[0]!.id);
          const row = document.getElementById('day-' + day);
          row?.focus({ preventScroll: true }); row?.scrollIntoView({ block: 'center' });
        }}>{n + 1}{here.length > 1 ? <small>{here.length}</small> : null}</button>;
      })}
    </div>
  </>;
}

export function History({ s, month }: { s: A.State; month: string }) {
  const now = new Date(), today = R.dayOf(now.getTime()), mon = R.dayOf(now.setDate(now.getDate() - (now.getDay() + 6) % 7));
  const past = A.pastOf(s), week = past.filter(p => p.s.day >= mon && p.s.day <= today).length;
  const list = past.filter(p => p.s.day.startsWith(month)).map(p => ({ ...p, s: visible(p.s) }));
  const skip = missed(past), waiting = new Set(s.docs.filter(d => d.kind === 'session' && d.dirty).map(d => d.id));
  return <main className="pg history">
    <Top left={<h1>{tr('Lịch sử')}</h1>} />
    {!past.length ? <p className="q">{tr('Chưa có buổi tập nào. Buổi đầu tiên sẽ hiện ở đây.')}</p> : <div className="historyGrid">
      <div>
        <div className="fin"><div><b className="num">{week}</b><span>{tr('buổi tuần này')}</span></div><div><b className="num">{list.length}</b><span>{lang() === 'en' ? tr`buổi trong tháng ${monthYear(+month.slice(5), +month.slice(0, 4)).split(' ')[0]!}` : tr`buổi trong tháng ${Number(month.slice(5))}`}</span></div></div>
        <Calendar month={month} today={today} list={list} hue={(p) => hueOf(s.docs, p.s.plan)} prev={past.some(p => p.s.day.slice(0, 7) < month)} />
        {skip.length ? <section><h2>{tr('Hay bỏ')}</h2>{skip.map(({ item, skipped, total }) => <div className="gain" key={item.ex}><span>{A.title(item)}, </span><b>{tr`bỏ ${skipped} trong ${total} buổi`}</b></div>)}</section> : null}
      </div>
      <section><h2>{tr('Đã tập')}</h2>
        {!list.length ? <p className="q">{tr('Tháng này không có buổi nào.')}</p> : null}
        {list.map(({ id, s: x }, n) => <button className={`past h${hueOf(s.docs, x.plan)}`} key={id} id={list[n-1]?.s.day !== x.day ? 'day-' + x.day : undefined} onClick={() => A.openRecord(id)}>
          <span className="mini-body wall">{hasBody(x as unknown as Plan) ? <Body p={x as unknown as Plan} /> : null}</span>
          <span className="tx"><b>{x.name}</b><span className="q">{tr`${date(x.day, today)}, ${R.minutes(x)} phút, ${summary(x)}`}</span>{waiting.has(id) ? <span className="q">{tr('Chờ gửi')}</span> : null}</span>
          <b>{R.percent(x)}%</b>
        </button>)}
      </section>
    </div>}
  </main>;
}

export function RecordView({ id, session, docs }: { id: string; session: Session; docs: Doc[] }) {
  const s = visible(session), items = R.inOrder(s);
  return <main className="pg record">
    <div className={`hero wall h${hueOf(docs, s.plan)}`}>
    <Top left={<button className="txt ico" onClick={A.back}><Icon k="back" />{tr('Lịch sử')}</button>} right={<button className="txt ico" onClick={() => askDelete(id)}><Icon k="trash" />{tr('Xóa buổi')}</button>} />
    {hasBody(s as unknown as Plan) ? <div className="heroFig"><Body p={s as unknown as Plan} /></div> : null}
    <h1 className="num huge">{s.name}</h1>
    <p className="q">{date(s.day, R.dayOf(Date.now()))}</p>
    <div className="fin" aria-live="polite"><div><b className="num">{R.percent(s)}%</b><span>{summary(s)}</span></div><div><b className="num">{R.minutes(s)}</b><span>{tr('phút')}</span></div></div>
    <Steps s={s} /></div>
    <p className="q">{tr('Chạm một hiệp để sửa số ghi nhầm.')}</p>
    {items.map(i => {
      const done = R.doneOf(i), c = i.calc, levels = done.map(d => load(c, d)), mixed = new Set(levels).size > 1;
      const next = i.closed && items.find(j => j.from === i.id);
      return <section key={i.id} className="entry">
        <div><h2><button onClick={() => A.openGuide(i.ex)}>{A.title(i)}</button></h2>
          <span className="q">{done.length}/{i.closed ? i.orig : i.sets}{!mixed && levels[0] ? ', ' + levels[0] : ''}{next ? tr(', sau đó thay bằng ') + A.title(next) : ''}</span>
        </div>
        {done.length ? <div className="cells">{done.map((d, k) => {
          const value = brief(c, d), weight = levels[k] || (c[2] === 'dây' ? tr('không dây') : tr('không tạ'));
          const spoken = mixed ? value + ' ' + weight : c[1] ? value : result(c, d);
          const detail = c[1] ? result(c, d) : mixed ? unit(c[0], d.r) : undefined;
          return <button className="tile" key={d.id}
            aria-label={tr`Sửa hiệp ${k + 1}, đang là ${spoken}`} aria-description={detail}
            onClick={() => A.openSheet({ k: 'num', item: i.id, set: d.id })}>
            {value}{mixed ? <span>{weight}</span> : null}
          </button>;
        })}</div> : !i.closed ? <span className="q">{tr('Đã bỏ qua')}</span> : null}
      </section>;
    })}
  </main>;
}
