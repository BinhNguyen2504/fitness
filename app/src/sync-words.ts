// Chữ của mục Đồng bộ ở S12. Hàm thuần, để kiểm thử không cần trình duyệt.
import type { Left, Reason, Status } from './sync.ts';
import type { Plan, Session } from './types.ts';

const two = (n: number) => String(n).padStart(2, '0');
const today = (t: number, now: number) => new Date(t).toDateString() === new Date(now).toDateString();
export const queued = (n: number) => `${n} mục chờ gửi`;
/** 10:32, hoặc 10:32, 23/12 nếu không phải hôm nay. */
export const when = (t: number, now: number) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}${today(t, now) ? '' : `, ${two(d.getDate())}/${two(d.getMonth() + 1)}`}`; };

/** Các dòng của mục Đồng bộ, dòng đầu là trạng thái chính. */
export function syncLines(s: Status, pending: number, reauth: boolean, now: number): string[] {
  if (reauth) return [`Cần đăng nhập lại để đồng bộ${pending ? `, ${queued(pending)}` : ''}`];
  if (s.busy) return ['Đang gửi'];
  const more = pending ? [queued(pending)] : [];
  if (s.problem === 'offline') return ['Không có mạng. Mọi thứ đang lưu trên máy.', ...more];
  if (s.problem === 'empty') return ['Nơi lưu dữ liệu đang trống. Dữ liệu trên máy này vẫn còn nguyên.', ...more];
  if (s.problem) return ['Chưa gửi được lên nơi lưu dữ liệu. Bạn vẫn tập và soạn buổi được.', ...more];
  if (s.outdated) return ['Cần cập nhật ứng dụng', ...more];
  const left = s.refused.length + s.held.length;
  if (left) return [`${left} mục chưa đồng bộ được`, ...more];
  if (s.later) return ['Phần sửa từ máy khác sẽ nhận sau khi kết thúc buổi đang tập', ...more];
  if (more.length) return more;
  return [s.at ? `Đã đồng bộ lúc ${when(s.at, now)}` : 'Chưa đồng bộ'];
}

const WHY: Record<Reason, string> = {
  calc: 'cách tính khác với dữ liệu đã có của cùng bài',
  big: 'quá dài để gửi. Rút ngắn rồi gửi lại',
  frame: 'một hiệp được khôi phục ở máy này sau khi buổi đã tập tiếp ở máy khác. Xóa lại hiệp đó rồi gửi lại',
  photo: 'nơi lưu không nhận một ảnh của bài. Bỏ ảnh đó hoặc chọn ảnh khác',
  store: 'kho ảnh chưa nhận ảnh của bài này',
  other: 'nơi lưu dữ liệu không nhận nội dung này',
};
/** Tên một tài liệu, viết cho người đọc. */
export const nameOf = (l: Pick<Left, 'kind' | 'id' | 'data'>, exercise: (id: string) => string | undefined): string => {
  if (l.kind === 'session') { const s = l.data as Session; return `Buổi ${s.name} ngày ${s.day.split('-').reverse().slice(0, 2).join('/')}`; }
  if (l.kind === 'plan') return (l.data as Plan).name;
  return l.kind === 'settings' ? 'Tạ và dây' : exercise(l.id) ?? (l.data as { f?: { name?: { v?: string } } }).f?.name?.v ?? 'Một bài tập';
};
/** Plan chờ trả lời H01. */
export const askLine = (name: string, gone: boolean) => `${name} đã ${gone ? 'bị xóa' : 'được sửa'} ở máy khác. Mở Tập để chọn bản giữ lại.`;
/** Mỗi mục nằm lại một dòng, nói rõ chiều nào và vì sao. */
export const leftLines = (s: Status, exercise: (id: string) => string | undefined) => [
  ...s.refused.map((l) => `${nameOf(l, exercise)} chưa gửi được: ${WHY[l.reason]}.`),
  ...s.held.map((l) => `${nameOf(l, exercise)} từ máy khác chưa nhận được: ${WHY[l.reason]}.`),
];
