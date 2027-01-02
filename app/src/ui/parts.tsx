import { setLang, tr, useLang, weekDays } from '../i18n.ts';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { look, retry, useApp, useNow } from '../app.ts';
import { clock, num } from '../fmt.ts';
import { picture } from '../library.ts';
import { usePhoto } from '../photo.ts';
import { setBox, type Box } from '../plan.ts';
import { clampTo, readNumber, restState, type Field } from '../rules.ts';
import type { Past, PlanItem, Rest, Session } from '../types.ts';
import * as R from '../rules.ts';
import { hueOf } from '../hue.ts';
import type { State } from '../app.ts';
import { Icon } from './Icon.tsx';

export const Bar = ({ v }: { v: number }) => <div className="bar" role="progressbar" aria-label={tr('Tiến độ buổi tập')} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${v}%` }} /></div>;
/** Tiến độ buổi: mỗi bài một đoạn, dài theo số hiệp. Nhìn ra ngay đang ở bài thứ mấy và còn bao nhiêu. */
export const Steps = ({ s, now }: { s: Session; now?: string }) => { const v = R.percent(s); return <div className="steps" role="progressbar" aria-label={tr('Tiến độ buổi tập')} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
  {R.inOrder(s).map((i) => { const n = R.doneOf(i).length, all = i.closed ? n : Math.max(i.sets, n); return all ? <i key={i.id} className={i.id === now ? 'at' : ''} style={{ flexGrow: all }}><b style={{ width: `${100 * n / all}%` }} /></i> : null; })}</div>; };
/** Bảy ngày của tuần này, ngày đã tập mang màu của buổi. Chỉ nhìn lại, không nhắc ngày nào phải tập. */
export function Week({ s, past }: { s: State; past: Past[] }) {
  const now = new Date(), today = R.dayOf(now.getTime()), mon = now.getDate() - (now.getDay() + 6) % 7;
  const days = Array.from({ length: 7 }, (_, n) => { const d = new Date(now.getFullYear(), now.getMonth(), mon + n, 12), day = R.dayOf(d.getTime()); return { day, n: d.getDate(), here: past.filter((p) => p.s.day === day) }; }), count = days.reduce((n, d) => n + d.here.length, 0);
  return <div className="week" role="img" aria-label={tr`Tuần này đã tập ${count} buổi`}>{days.map((d, n) => <span key={d.day} className={d.day === today ? 'today' : ''}><small>{weekDays()[n]}</small>
    {d.here[0] ? <i className={`wall h${hueOf(s.docs, d.here[0].s.plan)}`}><Icon k="done" /></i> : <i>{d.n}</i>}</span>)}</div>;
}
export const Thumb = ({ ex }: { ex: string }) => { const e = look(ex), own = usePhoto(e?.pics?.[0]), src = picture(e?.pic) ?? own; return src ? <img className="th" alt="" src={src} /> : <span className="th blank" />; };
export const Top = ({ left, mid, right }: { left?: ReactNode; mid?: ReactNode; right?: ReactNode }) => <header className="top">{left ?? <i />}{mid ? <b>{mid}</b> : null}{right ?? <i />}</header>;

export function RestClock({ rest }: { rest: Rest }) {
  const { sec, mark } = restState(rest, useNow());
  return <div className={`rest ${mark ? 'due' : ''}`} role="timer" aria-live="off"><span>{mark ? tr`Đủ ${clock(mark)}` : tr('Nghỉ')}</span><b className="num">{clock(sec)}</b>{rest.hi ? <i className="till"><i style={{ width: `${Math.min(100, 100 * sec / rest.hi)}%` }} />{rest.lo < rest.hi ? <u style={{ left: `${100 * rest.lo / rest.hi}%` }} /> : null}</i> : null}</div>;
}
/** Hai hay nhiều lựa chọn cạnh nhau, luôn có đúng một cái đang chọn. */
export function Seg<T>({ label, list, on, set }: { label: string; list: [string, T][]; on: T; set: (v: T) => void }) {
  return <div className="seg" role="group" aria-label={label}>{list.map(([t, v]) => <button key={t} className={on === v ? 'on' : ''} aria-pressed={on === v} onClick={() => set(v)}>{t}</button>)}</div>;
}
/** Chọn ngôn ngữ (CR-05), ở S12 và S11. Mỗi tên viết bằng chính ngôn ngữ đó. */
export const LangPick = () => <Seg label={tr('Ngôn ngữ')} list={[['Tiếng Việt', 'vi'], ['English', 'en']]} on={useLang()} set={setLang} />;

/** Thanh báo hết chỗ (QC-10). Đang xung đột thì không có Thử lại: ghi lại lần nữa vẫn bị từ chối, phải tải bản mới nhất. */
export function Full() {
  const { unsaved, clash } = useApp(); if (!unsaved) return null;
  return <div className="full" role="alert"><b>{tr('Máy không còn chỗ lưu.') + (clash ? '' : tr(' Giải phóng bộ nhớ rồi thử lại.'))}</b><span>{tr('Đóng ứng dụng lúc này sẽ mất phần chưa lưu.')}</span>{clash ? null : <button className="btn" onClick={retry}>{tr('Thử lại')}</button>}</div>;
}

/** Nút đã mở lớp vừa đóng. Lớp mở ngay trong cùng lần vẽ (B02 sang H05) nhận lại, vì nút nằm trong lớp cũ đã mất. */
let opener: HTMLElement | null = null;
/** Bẫy tiêu điểm cho bảng trượt và hộp thoại (QC-12): vào trong khi mở, không ra ngoài, đóng thì về nút đã mở nó. */
function useTrap(onEsc: () => void) {
  const box = useRef<HTMLDivElement>(null), esc = useRef(onEsc); esc.current = onEsc;
  useEffect(() => {
    const at = document.activeElement as HTMLElement | null, from = at && at !== document.body ? at : opener, el = box.current!; el.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); esc.current(); return; }
      if (e.key !== 'Tab') return;
      const l = [...el.querySelectorAll<HTMLElement>('button,input,select,textarea')].filter((x) => x.offsetParent), a = document.activeElement;
      if (!l.length) return;
      if (e.shiftKey && (a === l[0] || a === el)) { e.preventDefault(); l.at(-1)!.focus(); } else if (!e.shiftKey && a === l.at(-1)) { e.preventDefault(); l[0]!.focus(); }
    };
    el.addEventListener('keydown', key);
    return () => { el.removeEventListener('keydown', key); opener = from; queueMicrotask(() => { opener = null; if (from?.isConnected) from.focus({ preventScroll: true }); }); };
  }, []);
  return box;
}

export function Sheet({ label, onClose, children, kind }: { label: string; onClose: () => void; children: ReactNode; kind: string }) {
  const box = useTrap(onClose), from = useRef<number | null>(null);
  const drag = (y: number) => { box.current!.style.transform = y > 0 ? `translateY(${y}px)` : ''; };
  return <>
    <div className="veil" onClick={onClose} />
    <div ref={box} className={`sheet ${kind}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
      // Vuốt xuống để đóng, chỉ bắt đầu từ thanh trên cùng để không lẫn với cuộn danh sách.
      onPointerDown={(e) => { if ((e.target as HTMLElement).closest('.grip') && !(e.target as HTMLElement).closest('button')) { from.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); } }}
      onPointerMove={(e) => { if (from.current !== null) drag(e.clientY - from.current); }}
      onPointerUp={(e) => { if (from.current === null) return; const d = e.clientY - from.current; from.current = null; if (d > 80) onClose(); else drag(0); }}
      onPointerCancel={() => { from.current = null; drag(0); }}>{children}</div>
  </>;
}

/** Hộp thoại chỉ đóng bằng lựa chọn. Lựa chọn đầu là lựa chọn an toàn, Esc tương đương nó. */
export function Dialog({ title, text, choices, confirmation, hold }: { confirmation?: string; /** Hộp tự mở khi dữ liệu về, có thể ngay dưới ngón tay: nửa giây đầu chưa nhận trả lời. */ hold?: boolean; title: string; text: string; choices: [string, () => void][] }) {
  const now = confirmation ?? title, [seen, setSeen] = useState(''), early = !!hold && seen !== now;
  useEffect(() => { const t = setTimeout(() => setSeen(now), 500); return () => clearTimeout(t); }, [now]);
  const box = useTrap(() => { if (!early) choices[0]![1](); });
  // Giữ nút đã mở hộp để trả tiêu điểm, nhưng thay hẳn các nút trả lời
  // khi H05 hỏi lại. Nhả chuột hay phím cũ không được xác nhận bản mới.
  useEffect(() => { if (confirmation) box.current?.focus({ preventScroll: true }); }, [confirmation, box]);
  return <>
    <div className="veil over" />
    <div ref={box} className="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby={text ? 'dlg-p' : undefined} tabIndex={-1}>
      <h2 className="nm" id="dlg-t">{title}</h2>{text ? <p id="dlg-p">{text}</p> : null}<Full />
      {choices.map(([t, f], n) => <button key={(confirmation ?? '') + t} className={`btn wide ${n ? '' : 'pri'}`} aria-disabled={early || undefined} onKeyDown={e => {
        if (confirmation && e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
      }} onClick={e => { if (!early && (!confirmation || e.detail < 2)) f(); }}>{t}</button>)}
    </div>
  </>;
}

/** Ô số có − và +, chạm vào số để gõ (QC-02). Rời ô hoặc nhấn Enter thì hiện lại số đã nhận, số gõ sai thì trả về số cũ. */
export function Stepper({ field, v, label, unit, step = 1, big, onChange }: { field: Field; v: number; label: string; unit?: string; step?: number; big?: boolean; onChange: (v: number) => void }) {
  const [text, setText] = useState<string | null>(null), was = useRef(v); // số trước khi gõ
  // Ghi ngay khi đọc được số, không chờ rời ô: trên iOS chạm vào nút không làm ô mất tiêu điểm, nên chờ thì số vừa gõ bị mất.
  // Chuỗi đang gõ mà không đọc được thì về ngay số trước khi gõ, không giữ phần đầu đã đọc được.
  const type = (t: string) => { setText(t); const n = readNumber(t); onChange(n === null ? was.current : clampTo(field, n)); }, by = (n: number) => { const x = clampTo(field, v + n); was.current = x; setText(null); onChange(x); };
  return <div className={`step ${big ? 'big' : ''}`}>
    <button className="sq" aria-label={tr`Giảm ${label}`} onClick={() => by(-step)}>−</button>
    <div>
      <input className="nb" inputMode="decimal" autoComplete="off" maxLength={6} aria-label={label} value={text ?? num(v)}
        onFocus={(e) => { was.current = v; setText(num(v)); const el = e.currentTarget; requestAnimationFrame(() => { if (document.activeElement === el) el.select(); }); }} onChange={(e) => type(e.target.value)} onBlur={() => setText(null)}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
      {unit ? <span>{unit}</span> : null}
    </div>
    <button className="sq" aria-label={tr`Tăng ${label}`} onClick={() => by(step)}>+</button>
  </div>;
}

/** Một ô số của plan (QC-02). Mỗi lần gõ tính lại từ bản trước khi gõ, nên gõ dở “1” của “150” không kéo đầu kia của khoảng nghỉ xuống 1. */
export function NumBox({ item, f, put, label }: { item: PlanItem; f: Box; put: (i: PlanItem) => void; label: string }) {
  const [text, setText] = useState<string | null>(null), was = useRef(item), rest = f === 'r1' || f === 'r2', shown = rest && !item[f] ? tr('Không') : num(item[f]);
  // Đang gõ dở thì đầu kia của khoảng tính từ số lúc bắt đầu gõ. Ô khác vừa đổi thì giữ số mới của nó.
  const type = (t: string) => { setText(t); const n = readNumber(t), w = was.current, o: PlanItem = { ...item, ...(rest ? { r1: w.r1, r2: w.r2 } : f === 'lo' || f === 'hi' ? { lo: w.lo, hi: w.hi } : { [f]: w[f] }) }; put(n === null ? (f === 'r1' && !t.trim() ? setBox(o, 'r1', 0) : o) : setBox(o, f, n)); };
  return <input className={`nb ${text === null && rest && !item[f] ? 'none' : ''}`} inputMode="decimal" autoComplete="off" maxLength={6} aria-label={label} value={text ?? shown}
    onFocus={(e) => { was.current = item; setText(rest && !item[f] ? '' : num(item[f])); const el = e.currentTarget; requestAnimationFrame(() => { if (document.activeElement === el) el.select(); }); }} onChange={(e) => type(e.target.value)} onBlur={() => setText(null)}
    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); nextBox(e.currentTarget); } }} />;
}
/** Enter ghi số rồi sang ô nhập kế tiếp, như Tab nhưng bỏ qua các nút. Hết ô thì rời ô. */
export function nextBox(el: HTMLElement) { const l = [...document.querySelectorAll<HTMLElement>('.ed :is(.nb,.inp,select.inp,.grpin)')].filter((x) => x.offsetParent), n = l[l.indexOf(el) + 1]; if (n) n.focus(); else el.blur(); }
const STEP: Partial<Record<Box, number>> = { kg: 0.5, band: 0.5, r1: 15, r2: 15 };
export const BoxStep = (p: { item: PlanItem; f: Box; put: (i: PlanItem) => void; label: string }) => { const by = (n: number) => p.put(setBox(p.item, p.f, p.item[p.f] + n * (STEP[p.f] ?? 1))); return <div className="step">
  <button className="sq" aria-label={tr`Giảm ${p.label}`} onClick={() => by(-1)}>−</button><NumBox {...p} /><button className="sq" aria-label={tr`Tăng ${p.label}`} onClick={() => by(1)}>+</button></div>; };

/** Kéo để đổi chỗ. Mỗi dòng có data-row, tay kéo nhận grab(k). Lên và Xuống luôn làm được việc tương tự (QC-11). */
export function useDrag(move: (from: number, to: number) => void) {
  const box = useRef<HTMLDivElement>(null), at = useRef<{ y: number; top: number; mids: number[]; h: number; to: number } | null>(null), [d, set] = useState<{ from: number; to: number; dy: number } | null>(null);
  const top = () => { const s = box.current?.closest<HTMLElement>('.scr'); return s ? s.scrollTop : scrollY; };
  const grab = (k: number) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => { if (e.button) return; e.preventDefault(); const rows = [...box.current!.querySelectorAll<HTMLElement>('[data-row]')].map((x) => x.getBoundingClientRect()); e.currentTarget.setPointerCapture(e.pointerId); at.current = { y: e.clientY, top: top(), mids: rows.map((x) => x.top + x.height / 2), h: rows[k]!.height, to: k }; set({ from: k, to: k, dy: 0 }); },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const a = at.current; if (!a) return; const s = box.current?.closest<HTMLElement>('.scr'), r = s?.getBoundingClientRect(), lo = (r?.top ?? 0) + 70, hi = (r?.bottom ?? innerHeight) - 70, by = e.clientY < lo ? -14 : e.clientY > hi ? 14 : 0; if (by) (s ?? window).scrollBy(0, by); // gần mép thì cuộn theo
      const dy = e.clientY - a.y + top() - a.top, mid = a.mids[k]! + dy, to = a.mids.filter((m, n) => n !== k && m < mid).length; a.to = to; set({ from: k, to, dy });
    },
    onPointerUp: () => { const a = at.current; at.current = null; set(null); if (a && a.to !== k) move(k, a.to); },
    onPointerCancel: () => { at.current = null; set(null); },
  });
  const style = (k: number) => { const a = at.current; if (!d || !a) return undefined; const y = k === d.from ? d.dy : k > d.from && k <= d.to ? -a.h : k < d.from && k >= d.to ? a.h : 0; return { transform: `translateY(${y}px)`, ...(k === d.from ? { zIndex: 2, position: 'relative' as const } : {}) }; };
  return { box, grab, style };
}
export const Grab = (p: ReturnType<ReturnType<typeof useDrag>['grab']>) => <span className="grab" aria-hidden="true" {...p}><i /></span>;
