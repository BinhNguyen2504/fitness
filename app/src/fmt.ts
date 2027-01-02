// Cách viết số, tạ và ngày (QC-03, QC-04).
import { dayMonth, decimal, lang, tr } from './i18n.ts';
import { GEAR, GROUPS } from './groups.ts';
import type { Calc, Draft, PlanItem } from './types.ts';

export const num = decimal;
export const range = (a: number, b: number) => (a === b ? num(a) : `${num(a)}–${num(b)}`);
export const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
/** rep hoặc giây, viết theo ngôn ngữ đang chọn. Cách tính trong dữ liệu vẫn là 'rep' và 'giây'. */
export const unit = (by: Calc[0], n: number = 2) => (by === 'giây' ? tr('giây') : lang() === 'en' && n !== 1 ? 'reps' : 'rep');
/** Tên cột: Rep, Giây. */
export const unitName = (by: Calc[0]) => (by === 'giây' ? tr('Giây') : tr('Rep'));
/** Nhóm cơ, dụng cụ và tên nhóm mà ứng dụng tự đặt được ghi bằng tiếng Việt trong dữ liệu, chỉ dịch lúc hiện. Chữ người dùng gõ giữ nguyên. */
const OURS: Record<string, [string, string]> = { 'Warm up': ['Khởi động', 'Warm-up'], 'Push up': ['Đẩy', 'Push'], 'Pull up': ['Kéo', 'Pull'], Core: ['Bụng', 'Core'], 'Bài tập': ['Bài tập', 'Exercises'], 'Nhóm mới': ['Nhóm mới', 'New group'], 'Thêm hôm nay': ['Thêm hôm nay', 'Added today'] };
const CODES = new Set([...GROUPS, ...GEAR]);
/** Tên nhóm trong plan: chỉ dịch tên có sẵn. Tên người dùng tự gõ giữ nguyên, kể cả khi trùng mã nhóm cơ như “Lưng”. */
export const section = (t: string) => { const n = /^Nhóm mới (\d+)$/.exec(t); return n ? tr`Nhóm mới ${n[1]!}` : OURS[t]?.[lang() === 'en' ? 1 : 0] ?? t; };
/** Mã nhóm cơ hoặc dụng cụ của một bài. */
export const word = (t: string) => CODES.has(t) ? OURS[t]?.[lang() === 'en' ? 1 : 0] ?? tr(t) : section(t);
export const gearText = (t: string) => first(t.split(', ').map((x) => { const y = word(first(x)); return y === first(x) ? x : lower(y); }).join(', '));

type Loaded = { kg?: number; band?: number };
/** Rỗng khi không tạ, không dây. */
export const load = (c: Calc, d: Loaded) => (d.kg ? `${num(d.kg)} kg${c[2] === 'mỗi tay' ? tr(' mỗi tay') : ''}` : d.band ? tr`dây ${num(d.band)} kg` : '');
const plus = (t: string) => (t ? `, ${t}` : '');
/** “7 rep, 8 kg”, “Trái 5, phải 4”. */
export const result = (c: Calc, d: Draft) => (c[1] ? tr`Trái ${d.l ?? d.r}, phải ${d.r}${c[0] === 'giây' ? tr(' giây') : ''}` : `${d.r} ${unit(c[0], d.r)}`) + plus(load(c, d));
/** Như trên, nhưng luôn nói rõ mức, dùng khi các hiệp trong một lần tập khác mức nhau: “9 rep, không tạ”. */
export const exact = (c: Calc, d: Draft) => result(c, d) + (load(c, d) ? '' : c[2] === 'dây' ? tr(', không dây') : tr(', không tạ'));
/** “7”, bài đổi bên “5/4”, trái trước. */
export const brief = (c: Calc, d: { r: number; l?: number }) => (c[1] ? `${d.l ?? d.r}/${d.r}` : `${d.r}`);
export const spec = (c: Calc, i: PlanItem) => tr`${i.sets} hiệp, ${range(i.lo, i.hi)} ${unit(c[0], i.hi)}${c[1] ? tr(' mỗi bên') : ''}${plus(load(c, i))}`;

export const date = (day: string, today: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return day === today ? tr('hôm nay') : dayMonth(d!, m!, day.slice(0, 4) === today.slice(0, 4) ? undefined : y);
};
export const first = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
