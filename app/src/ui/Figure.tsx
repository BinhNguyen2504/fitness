// Khung hình của bài, dùng chung cho S03 và S04. Các trạng thái theo QC-09.
import { tr } from '../i18n.ts';
import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import * as A from '../app.ts';
import { lower } from '../fmt.ts';
import { picture } from '../library.ts';
import { mount, retry, turn, useModel } from '../model.ts';
import { usePhoto } from '../photo.ts';

const KEYS: Record<string, [number, number]> = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] };
/** guide: khung cao ở S04, có tiêu điểm để xoay bằng bàn phím. */
export function Figure({ ex, name, guide }: { ex: string; name: string; guide?: boolean }) {
  const e = A.look(ex), move = e?.move, { status } = useModel(), { unsaved } = A.useApp(), box = useRef<HTMLDivElement>(null), own = usePhoto(e?.pics?.[0]), src = picture(e?.still ?? e?.pic) ?? own, on = !!move && status === 'on', fail = !!move && status === 'fail';
  useLayoutEffect(() => (move ? mount(box.current!, move) : undefined), [move]);
  const g = e?.guide, label = tr`Mô hình ${name}.${g ? tr` Cơ chính: ${lower(g.prime)}. Cẩn thận: ${lower(g.care)}.` : ''}`;
  const key = (k: KeyboardEvent) => { const d = KEYS[k.key]; if (d && on) { k.preventDefault(); turn(...d); } };
  return <div className={`slot ${guide ? 'tall' : 'grow'}`}>
    {on ? null : src ? <img alt={tr`Hình bài ${name}`} src={src} /> : null}
    {/* Khung 3D do model.ts gắn vào, React không quản phần bên trong */}
    {move ? <div ref={box} className="host" role="img" aria-label={label} aria-keyshortcuts={guide && on ? Object.keys(KEYS).join(' ') : undefined} aria-hidden={!on || undefined} tabIndex={guide && on ? 0 : undefined} onKeyDown={guide ? key : undefined} /> : null}
    {/* Ở S03, thanh báo hết chỗ có thể đè lên nút này, và nút Thử lại của nó cần hơn */}
    {fail ? <div className="tag">{tr('Chưa tải được 3D, đang dùng ảnh.')}{' '}{unsaved && !guide ? null : <button aria-label={tr('Thử lại 3D')} onClick={retry}>{tr('Thử lại')}</button>}</div>
      : move ? null : <div className="tag">{e && !e.own ? tr('Nhóm cơ, bài này chưa có 3D') : tr('Bài tự thêm, không có 3D')}</div>}
  </div>;
}
