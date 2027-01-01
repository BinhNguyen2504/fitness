// Mục Tập khi mất mạng của S12. Có ở cả bản chỉ lưu trên máy.
import { plansOf, unready, useApp } from '../app.ts';
import { readyLine } from '../backup-words.ts';
import { look } from '../update.ts';

export function Offline({ more }: { more?: () => void }) {
  const s = useApp(), plans = plansOf(s), missing = plans.filter((p) => unready(s, p.data)).map((p) => p.data.name), short = s.ready === false || missing.length > 0;
  return <section aria-label="Tập khi mất mạng">
    <h2>Tập khi mất mạng</h2>
    <p role="status">{s.ready === null ? 'Đang kiểm tra.' : s.ready === false && !plans.length ? 'Chưa tải xong ứng dụng.' : readyLine(missing, plans.length)}</p>
    {short ? <button className="btn wide" onClick={() => { void look(); more?.(); }}>Tải ngay</button> : null}
  </section>;
}
