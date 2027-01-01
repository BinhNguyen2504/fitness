import test from 'node:test';
import assert from 'node:assert/strict';
import { changeLine, lastLine, leaving, previewLines, readyLine } from '../src/backup-words.ts';
import type { Preview } from '../src/backup.ts';
import type { SignOutBlockers } from '../src/store.ts';

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12).getTime();
test('S12: dòng lần sao lưu gần nhất, nhắc sau 30 ngày', () => {
  assert.equal(lastLine(null, at(2027, 1, 1)), 'Chưa tải bản nào.');
  assert.equal(lastLine(at(2026, 12, 23), at(2026, 12, 25)), 'Lần gần nhất 23/12.');
  assert.equal(lastLine(at(2026, 12, 1), at(2026, 12, 31)), 'Lần gần nhất 1/12.');
  assert.equal(lastLine(at(2026, 11, 30), at(2027, 1, 1)), 'Lần gần nhất 30/11/2026. Nên tải bản mới.');
});
const none: SignOutBlockers = { live: false, pending: 0, sessions: 0, photos: 0, drafts: 0, questions: 0, covered: 0 };
test('S12: tiêu đề đăng xuất theo thứ còn chặn', () => {
  assert.equal(leaving({ ...none, pending: 2, sessions: 2 }).title, 'Còn 2 buổi chưa gửi');
  assert.equal(leaving({ ...none, pending: 2, sessions: 1 }).title, 'Còn 2 mục chưa gửi');
  const both = leaving({ ...none, drafts: 1, questions: 1 }); assert.equal(both.title, 'Còn 1 bản nháp chưa lưu'); assert.match(both.text, /^Còn 1 thay đổi chưa trả lời\./);
  assert.equal(leaving({ ...none, live: true, pending: 3 }).text, 'Kết thúc buổi đang tập trước khi đăng xuất.');
  assert.match(leaving(none).text, /vẫn còn trên tài khoản/);
  assert.doesNotMatch(leaving({ ...none, covered: 2 }).text, /tài khoản/);
});
test('S12: dòng tập khi mất mạng', () => {
  assert.equal(readyLine([], 3), 'Đã tải đủ 3 buổi.'); assert.equal(readyLine(['Upper 2'], 3), 'Còn Upper 2.'); assert.equal(readyLine(['a', 'b', 'c', 'd'], 5), 'Còn 4 buổi chưa tải xong.');
});
const empty: Preview = { parsed: { docs: [], local: [], img: [] }, add: [], diff: [], drafts: 0, questions: 0, missing: 0 };
test('S12: các dòng xem trước', () => {
  assert.deepEqual(previewLines(empty), ['Mọi mục trong tệp đã có trên máy này.']);
  const doc = (deleted: boolean) => ({ kind: 'plan', id: String(deleted), data: {}, deleted });
  assert.deepEqual(previewLines({ ...empty, add: [doc(false), doc(true)], drafts: 1, missing: 2 }), ['1 mục sẽ thêm.', 'Thêm lại 1 bản nháp.', 'Thiếu 2 ảnh.']);
  const plan = (n: number, deleted = false) => ({ data: { items: Array(n).fill({}) }, deleted }), line = (here: ReturnType<typeof plan>, file: ReturnType<typeof plan>) => changeLine({ key: 'k', kind: 'plan', id: 'k', here, file });
  assert.equal(line(plan(3), plan(4)), 'Đang có: 3 bài. Trong tệp: 4 bài.'); assert.equal(line(plan(3, true), plan(3)), 'Đang có: đã xóa. Trong tệp: 3 bài.'); assert.equal(line(plan(3), plan(3)), '');
});
