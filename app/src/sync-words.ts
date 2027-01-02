// Chữ của mục Đồng bộ ở S12. Hàm thuần, để kiểm thử không cần trình duyệt.
import { dayMonth, lang, tr } from './i18n.ts';
import type { Left, Reason, Status } from './sync.ts';
import type { Plan, Session } from './types.ts';

const two = (n: number) => String(n).padStart(2, '0');
const today = (t: number, now: number) => new Date(t).toDateString() === new Date(now).toDateString();
export const queued = (n: number) => tr`${n} mục chờ gửi`;
/** 10:32, hoặc 10:32, 23/12 nếu không phải hôm nay. */
export const when = (t: number, now: number) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}${today(t, now) ? '' : `, ${lang() === 'en' ? dayMonth(d.getDate(), d.getMonth() + 1) : `${two(d.getDate())}/${two(d.getMonth() + 1)}`}`}`; };

/** Các dòng của mục Đồng bộ, dòng đầu là trạng thái chính. */
export function syncLines(s: Status, pending: number, reauth: boolean, now: number): string[] {
  if (reauth) return [tr`Cần đăng nhập lại để đồng bộ${pending ? `, ${queued(pending)}` : ''}`];
  if (s.busy) return [tr('Đang gửi')];
  const more = pending ? [queued(pending)] : [];
  if (s.problem === 'offline') return [tr('Không có mạng. Mọi thứ đang lưu trên máy.'), ...more];
  if (s.problem === 'empty') return [tr('Nơi lưu dữ liệu đang trống. Dữ liệu trên máy này vẫn còn nguyên.'), ...more];
  if (s.problem) return [tr('Chưa gửi được lên nơi lưu dữ liệu. Bạn vẫn tập và soạn buổi được.'), ...more];
  if (s.outdated) return [tr('Cần cập nhật ứng dụng'), ...more];
  const left = s.refused.length + s.held.length;
  if (left) return [tr`${left} mục chưa đồng bộ được`, ...more];
  if (s.later) return [tr('Phần sửa từ máy khác sẽ nhận sau khi kết thúc buổi đang tập'), ...more];
  if (more.length) return more;
  return [s.at ? tr`Đã đồng bộ lúc ${when(s.at, now)}` : tr('Chưa đồng bộ')];
}

const why = (r: Reason): string => ({
  calc: tr('cách tính khác với dữ liệu đã có của cùng bài'),
  big: tr('quá dài để gửi. Rút ngắn rồi gửi lại'),
  frame: tr('một hiệp được khôi phục ở máy này sau khi buổi đã tập tiếp ở máy khác. Xóa lại hiệp đó rồi gửi lại'),
  photo: tr('nơi lưu không nhận một ảnh của bài. Bỏ ảnh đó hoặc chọn ảnh khác'),
  store: tr('kho ảnh chưa nhận ảnh của bài này'),
  other: tr('nơi lưu dữ liệu không nhận nội dung này'),
})[r];
/** Tên một tài liệu, viết cho người đọc. */
export const nameOf = (l: Pick<Left, 'kind' | 'id' | 'data'>, exercise: (id: string) => string | undefined): string => {
  if (l.kind === 'session') { const s = l.data as Session; return tr`Buổi ${s.name} ngày ${lang() === 'en' ? dayMonth(+s.day.slice(8), +s.day.slice(5, 7)) : s.day.split('-').reverse().slice(0, 2).join('/')}`; }
  if (l.kind === 'plan') return (l.data as Plan).name;
  return l.kind === 'settings' ? tr('Tạ và dây') : exercise(l.id) ?? (l.data as { f?: { name?: { v?: string } } }).f?.name?.v ?? tr('Một bài tập');
};
/** Plan chờ trả lời H01. */
export const askLine = (name: string, gone: boolean) => gone ? tr`${name} đã bị xóa ở máy khác. Mở Tập để chọn bản giữ lại.` : tr`${name} đã được sửa ở máy khác. Mở Tập để chọn bản giữ lại.`;
/** Mỗi mục nằm lại một dòng, nói rõ chiều nào và vì sao. */
export const leftLines = (s: Status, exercise: (id: string) => string | undefined) => [
  ...s.refused.map((l) => tr`${nameOf(l, exercise)} chưa gửi được: ${why(l.reason)}.`),
  ...s.held.map((l) => tr`${nameOf(l, exercise)} từ máy khác chưa nhận được: ${why(l.reason)}.`),
];
