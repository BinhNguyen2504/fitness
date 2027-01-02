// Chữ của phần sao lưu, nạp lại và đăng xuất ở S12. Hàm thuần, để kiểm thử không cần trình duyệt.
import { dayMonth, tr } from './i18n.ts';
import type { Change, Preview, Why } from './backup.ts';
import type { SignOutBlockers } from './store.ts';
import type { Plan, Session } from './types.ts';
import { allSets, doneSets } from './rules.ts';

const DAY = 86_400_000;
/** “Lần gần nhất 23/12. Nên tải bản mới.” */
export function lastLine(at: number | null, now: number) {
  if (at === null) return tr('Chưa tải bản nào.');
  const d = new Date(at); return tr`Lần gần nhất ${dayMonth(d.getDate(), d.getMonth() + 1, d.getFullYear() === new Date(now).getFullYear() ? undefined : d.getFullYear())}.` + (now - at > 30 * DAY ? tr(' Nên tải bản mới.') : '');
}

export const why = (w: Why): string => ({
  bad: tr('Tệp này không phải bản sao lưu của ứng dụng.'),
  newer: tr('Bản sao lưu này tạo từ phiên bản mới hơn. Cập nhật ứng dụng rồi nạp lại.'),
  update: tr('Máy này đang có dữ liệu của phiên bản mới hơn. Cập nhật ứng dụng rồi nạp lại.'),
  changed: tr('Dữ liệu trên máy vừa thay đổi. Xem lại rồi nạp.'),
  writing: tr('Máy còn thay đổi chưa lưu được. Giải phóng chỗ trống rồi nạp lại.'),
})[w];

/** Các dòng của phần xem trước. Mục đã xóa trong tệp vẫn được nạp nhưng không kể, vì không hiện ở đâu. */
export function previewLines(p: Preview): string[] {
  const add = p.add.filter((d) => !d.deleted).length, notes = [p.drafts && tr`${p.drafts} bản nháp`, p.questions && tr`${p.questions} thay đổi chưa trả lời`].filter(Boolean).join(', ');
  const l = [add && tr`${add} mục sẽ thêm.`, notes && tr`Thêm lại ${notes}.`, p.diff.length && tr`${p.diff.length} mục khác với bản đang có.`].filter((x): x is string => !!x);
  return [...(l.length ? l : [tr('Mọi mục trong tệp đã có trên máy này.')]), ...(p.missing ? [tr`Thiếu ${p.missing} ảnh.`] : [])];
}
const side = (kind: string, s: { data: unknown; deleted: boolean }) => {
  if (s.deleted) return tr('đã xóa');
  if (kind === 'session') return tr`${doneSets(s.data as Session)}/${allSets(s.data as Session)} hiệp`;
  return kind === 'plan' ? tr`${(s.data as Plan).items.length} bài` : '';
};
/** “Đang có 24/25 hiệp, trong tệp 25/25 hiệp.” Hai bên viết giống nhau thì bỏ, vì không giúp chọn. */
export function changeLine(c: Change): string {
  const a = side(c.kind, c.here), b = side(c.kind, c.file);
  return a === b ? '' : tr`Đang có: ${a || tr('chưa xóa')}. Trong tệp: ${b || tr('chưa xóa')}.`;
}
export const stuck = (k: 'big' | 'live') => ({ big: tr('Gộp lại thì quá dài, nên chỉ giữ được bản đang có.'), live: tr('Đang tập tiếp buổi này, nên chỉ giữ được bản đang có.') })[k];

/** “Đã tải đủ 3 buổi” hoặc “Còn Upper 2”. */
export const readyLine = (missing: string[], all: number) => (!missing.length ? (all ? tr`Đã tải đủ ${all} buổi.` : tr('Đã tải đủ.')) : missing.length > 3 ? tr`Còn ${missing.length} buổi chưa tải xong.` : tr`Còn ${missing.join(', ')}.`);
/** Tiêu đề và nội dung khi chạm Đăng xuất. */
export function leaving(b: SignOutBlockers): { title: string; text: string } {
  if (b.live) return { title: tr('Chưa thể đăng xuất'), text: tr('Kết thúc buổi đang tập trước khi đăng xuất.') };
  const l = [b.pending && (b.pending === b.sessions ? tr`Còn ${b.pending} buổi chưa gửi` : tr`Còn ${b.pending} mục chưa gửi`), b.photos && tr`Còn ${b.photos} ảnh chưa gửi`, b.drafts && tr`Còn ${b.drafts} bản nháp chưa lưu`, b.questions && tr`Còn ${b.questions} thay đổi chưa trả lời`].filter((x): x is string => !!x);
  if (l.length) return { title: l[0]!, text: [...l.slice(1).map((t) => `${t}.`), tr('Chỉ máy này có phần đó.')].join(' ') };
  if (b.covered) return { title: tr('Đăng xuất khỏi máy này?'), text: tr`${b.covered} mục chỉ còn trong bản sao lưu đã tải. Kiểm tra tệp đó đã nằm trong máy. Máy này sẽ xóa bản lưu của nó.` };
  return { title: tr('Đăng xuất khỏi máy này?'), text: tr('Plan và lịch sử vẫn còn trên tài khoản. Máy này sẽ xóa bản lưu của nó.') };
}
