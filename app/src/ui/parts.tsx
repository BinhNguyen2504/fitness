import { useEffect, useRef, useState, type ReactNode } from 'react';
import { look, retry, useApp, useNow } from '../app.ts';
import { clock, num } from '../fmt.ts';
import { picture } from '../library.ts';
import { clampTo, readNumber, restState, type Field } from '../rules.ts';
import type { Rest } from '../types.ts';

export const Bar = ({ v }: { v: number }) => <div className="bar" role="progressbar" aria-label="Tiến độ buổi tập" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${v}%` }} /></div>;
export const Thumb = ({ ex }: { ex: string }) => { const src = picture(look(ex)?.pic); return src ? <img className="th" alt="" src={src} /> : <span className="th blank" />; };
export const Top = ({ left, mid, right }: { left?: ReactNode; mid?: ReactNode; right?: ReactNode }) => <header className="top">{left ?? <i />}{mid ? <b>{mid}</b> : null}{right ?? <i />}</header>;

export function RestClock({ rest }: { rest: Rest }) {
  const { sec, mark } = restState(rest, useNow());
  return <div className={`rest ${mark ? 'due' : ''}`} role="timer" aria-live="off"><span>{mark ? `Đủ ${clock(mark)}` : 'Nghỉ'}</span><b className="num">{clock(sec)}</b></div>;
}
/** Hai hay nhiều lựa chọn cạnh nhau, luôn có đúng một cái đang chọn. */
export function Seg<T>({ label, list, on, set }: { label: string; list: [string, T][]; on: T; set: (v: T) => void }) {
  return <div className="seg" role="group" aria-label={label}>{list.map(([t, v]) => <button key={t} className={on === v ? 'on' : ''} aria-pressed={on === v} onClick={() => set(v)}>{t}</button>)}</div>;
}

/** Thanh báo hết chỗ (QC-10). Đang xung đột thì không có Thử lại: ghi lại lần nữa vẫn bị từ chối, phải tải bản mới nhất. */
export function Full() {
  const { unsaved, clash } = useApp(); if (!unsaved) return null;
  return <div className="full" role="alert"><b>Máy không còn chỗ lưu.{clash ? '' : ' Giải phóng bộ nhớ rồi thử lại.'}</b><span>Đóng ứng dụng lúc này sẽ mất phần chưa lưu.</span>{clash ? null : <button className="btn" onClick={retry}>Thử lại</button>}</div>;
}

/** Bẫy tiêu điểm cho bảng trượt và hộp thoại (QC-12): vào trong khi mở, không ra ngoài, đóng thì về nút đã mở nó. */
function useTrap(onEsc: () => void) {
  const box = useRef<HTMLDivElement>(null), esc = useRef(onEsc); esc.current = onEsc;
  useEffect(() => {
    const from = document.activeElement as HTMLElement | null, el = box.current!; el.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); esc.current(); return; }
      if (e.key !== 'Tab') return;
      const l = [...el.querySelectorAll<HTMLElement>('button,input')].filter((x) => x.offsetParent), a = document.activeElement;
      if (!l.length) return;
      if (e.shiftKey && (a === l[0] || a === el)) { e.preventDefault(); l.at(-1)!.focus(); } else if (!e.shiftKey && a === l.at(-1)) { e.preventDefault(); l[0]!.focus(); }
    };
    el.addEventListener('keydown', key);
    return () => { el.removeEventListener('keydown', key); queueMicrotask(() => { if (from?.isConnected) from.focus({ preventScroll: true }); }); };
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
export function Dialog({ title, text, choices }: { title: string; text: string; choices: [string, () => void][] }) {
  const box = useTrap(choices[0]![1]);
  return <>
    <div className="veil over" />
    <div ref={box} className="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-p" tabIndex={-1}>
      <h2 className="nm" id="dlg-t">{title}</h2><p id="dlg-p">{text}</p><Full />
      {choices.map(([t, f], n) => <button key={t} className={`btn wide ${n ? '' : 'pri'}`} onClick={f}>{t}</button>)}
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
    <button className="sq" aria-label={`Giảm ${label}`} onClick={() => by(-step)}>−</button>
    <div>
      <input className="nb" inputMode="decimal" autoComplete="off" maxLength={6} aria-label={label} value={text ?? num(v)}
        onFocus={(e) => { was.current = v; setText(num(v)); const el = e.currentTarget; requestAnimationFrame(() => { if (document.activeElement === el) el.select(); }); }} onChange={(e) => type(e.target.value)} onBlur={() => setText(null)}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
      {unit ? <span>{unit}</span> : null}
    </div>
    <button className="sq" aria-label={`Tăng ${label}`} onClick={() => by(step)}>+</button>
  </div>;
}
