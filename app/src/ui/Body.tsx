// Hình người tô nhóm cơ của cả buổi (S01): hình nền và các mảnh tô ghép lại theo đúng bài trong plan.
import { useEffect, useRef } from 'react';
import { figure } from '../library.ts';
import type { Plan } from '../types.ts';

export const hasBody = (p: Plan) => !!figure(p);
const got = new Map<string, Promise<HTMLImageElement>>();
const pic = (src: string) => { let p = got.get(src); if (!p) { const i = new Image(); i.src = src; got.set(src, (p = i.decode().then(() => i))); p.catch(() => got.delete(src)); } return p; };

export function Body({ p }: { p: Plan }) {
  const c = useRef<HTMLCanvasElement>(null), f = figure(p), key = f ? f.side + f.cuts.map((x) => x.slice(0, 2).join()).join('|') : '';
  useEffect(() => {
    let on = true; if (f) void Promise.all([pic(f.base), pic(f.sheet)]).then(([base, sheet]) => {
      const g = on && c.current?.getContext('2d'); if (!g) return; g.clearRect(0, 0, 390, 880); g.drawImage(base, 0, 0);
      for (const [sx, sy, w, h, dx, dy] of f.cuts) g.drawImage(sheet, sx, sy, w, h, dx, dy, w, h);
      c.current!.dataset['side'] = f.side;
    }).catch((e) => console.warn('Chưa tải được hình cơ thể', e));
    return () => { on = false; };
  }, [key]);
  return <canvas ref={c} width={390} height={880} aria-hidden="true" />;
}
