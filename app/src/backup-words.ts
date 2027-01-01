// Chữ của phần sao lưu, nạp lại và đăng xuất ở S12. Hàm thuần, để kiểm thử không cần trình duyệt.
import type { Change, Preview, Why } from './backup.ts';
import type { SignOutBlockers } from './store.ts';
import type { Plan, Session } from './types.ts';
import { allSets, doneSets } from './rules.ts';

const DAY = 86_400_000;
/** “Lần gần nhất 23/12. Nên tải bản mới.” */
export function lastLine(at: number | null, now: number) {
  if (at === null) return 'Chưa tải bản nào.';
  const d = new Date(at); return `Lần gần nhất ${d.getDate()}/${d.getMonth() + 1}${d.getFullYear() === new Date(now).getFullYear() ? '' : `/${d.getFullYear()}`}.${now - at > 30 * DAY ? ' Nên tải bản mới.' : ''}`;
}

export const WHY: Record<Why, string> = {
  bad: 'Tệp này không phải bản sao lưu của ứng dụng.',
  newer: 'Bản sao lưu này tạo từ phiên bản mới hơn. Cập nhật ứng dụng rồi nạp lại.',
  update: 'Máy này đang có dữ liệu của phiên bản mới hơn. Cập nhật ứng dụng rồi nạp lại.',
  changed: 'Dữ liệu trên máy vừa thay đổi. Xem lại rồi nạp.',
  writing: 'Máy còn thay đổi chưa lưu được. Giải phóng chỗ trống rồi nạp lại.',
};

/** Các dòng của phần xem trước. Mục đã xóa trong tệp vẫn được nạp nhưng không kể, vì không hiện ở đâu. */
export function previewLines(p: Preview): string[] {
  const add = p.add.filter((d) => !d.deleted).length, notes = [p.drafts && `${p.drafts} bản nháp`, p.questions && `${p.questions} thay đổi chưa trả lời`].filter(Boolean).join(', ');
  const l = [add && `${add} mục sẽ thêm.`, notes && `Thêm lại ${notes}.`, p.diff.length && `${p.diff.length} mục khác với bản đang có.`].filter((x): x is string => !!x);
  return [...(l.length ? l : ['Mọi mục trong tệp đã có trên máy này.']), ...(p.missing ? [`Thiếu ${p.missing} ảnh.`] : [])];
}
const side = (kind: string, s: { data: unknown; deleted: boolean }) => {
  if (s.deleted) return 'đã xóa';
  if (kind === 'session') return `${doneSets(s.data as Session)}/${allSets(s.data as Session)} hiệp`;
  return kind === 'plan' ? `${(s.data as Plan).items.length} bài` : '';
};
/** “Đang có 24/25 hiệp, trong tệp 25/25 hiệp.” Hai bên viết giống nhau thì bỏ, vì không giúp chọn. */
export function changeLine(c: Change): string {
  const a = side(c.kind, c.here), b = side(c.kind, c.file);
  return a === b ? '' : `Đang có: ${a || 'chưa xóa'}. Trong tệp: ${b || 'chưa xóa'}.`;
}
export const STUCK = { big: 'Gộp lại thì quá dài, nên chỉ giữ được bản đang có.', live: 'Đang tập tiếp buổi này, nên chỉ giữ được bản đang có.' };

/** “Đã tải đủ 3 buổi” hoặc “Còn Upper 2”. */
export const readyLine = (missing: string[], all: number) => (!missing.length ? `Đã tải đủ${all ? ` ${all} buổi` : ''}.` : missing.length > 3 ? `Còn ${missing.length} buổi chưa tải xong.` : `Còn ${missing.join(', ')}.`);
/** Tiêu đề và nội dung khi chạm Đăng xuất. */
export function leaving(b: SignOutBlockers): { title: string; text: string } {
  if (b.live) return { title: 'Chưa thể đăng xuất', text: 'Kết thúc buổi đang tập trước khi đăng xuất.' };
  const l = [b.pending && `Còn ${b.pending} ${b.pending === b.sessions ? 'buổi' : 'mục'} chưa gửi`, b.photos && `Còn ${b.photos} ảnh chưa gửi`, b.drafts && `Còn ${b.drafts} bản nháp chưa lưu`, b.questions && `Còn ${b.questions} thay đổi chưa trả lời`].filter((x): x is string => !!x);
  if (l.length) return { title: l[0]!, text: [...l.slice(1).map((t) => `${t}.`), 'Chỉ máy này có phần đó.'].join(' ') };
  if (b.covered) return { title: 'Đăng xuất khỏi máy này?', text: `${b.covered} mục chỉ còn trong bản sao lưu đã tải. Kiểm tra tệp đó đã nằm trong máy. Máy này sẽ xóa bản lưu của nó.` };
  return { title: 'Đăng xuất khỏi máy này?', text: 'Plan và lịch sử vẫn còn trên tài khoản. Máy này sẽ xóa bản lưu của nó.' };
}
