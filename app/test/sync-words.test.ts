import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leftLines, queued, syncLines, when } from '../src/sync-words.ts';
import type { Status } from '../src/sync.ts';

const now = new Date(2026, 11, 28, 10, 32).getTime();
const s = (p: Partial<Status> = {}): Status => ({ busy: false, at: now, problem: null, refused: [], held: [], outdated: false, later: false, ...p });
const session = { name: 'Upper 1', day: '2026-12-28' };

test('S12: câu của mục Đồng bộ theo đúng bảng', () => {
  assert.deepEqual(syncLines(s(), 0, false, now), ['Đã đồng bộ lúc 10:32']);
  assert.deepEqual(syncLines(s(), 2, false, now), ['2 mục chờ gửi']);
  assert.deepEqual(syncLines(s({ busy: true }), 2, false, now), ['Đang gửi']);
  assert.deepEqual(syncLines(s({ outdated: true }), 0, false, now), ['Cần cập nhật ứng dụng']);
  assert.deepEqual(syncLines(s({ problem: 'offline' }), 1, false, now), ['Không có mạng. Mọi thứ đang lưu trên máy.', '1 mục chờ gửi']);
  assert.deepEqual(syncLines(s({ problem: 'service' }), 0, false, now), ['Chưa gửi được lên nơi lưu dữ liệu. Bạn vẫn tập và soạn buổi được.']);
  assert.deepEqual(syncLines(s({ at: null }), 0, false, now), ['Chưa đồng bộ']);
});
test('S12-11: hết phiên thì nói đăng nhập lại trước mọi trạng thái khác, kèm số mục chờ', () => {
  assert.deepEqual(syncLines(s({ problem: 'offline', busy: true }), 2, true, now), ['Cần đăng nhập lại để đồng bộ, 2 mục chờ gửi']);
  assert.deepEqual(syncLines(s(), 0, true, now), ['Cần đăng nhập lại để đồng bộ']);
});
test('Còn mục nằm lại, ở chiều nào, thì không nói là đã đồng bộ', () => {
  const left = { kind: 'session', id: 'a', data: session, reason: 'calc' as const };
  assert.deepEqual(syncLines(s({ held: [left] }), 0, false, now), ['1 mục chưa đồng bộ được']);
  assert.deepEqual(syncLines(s({ refused: [left], held: [left] }), 1, false, now), ['2 mục chưa đồng bộ được', '1 mục chờ gửi']);
});
test('Mục nằm lại gọi đúng tên, kể cả bài chưa có trên máy', () => {
  const at = (kind: string, data: unknown) => leftLines(s({ held: [{ kind, id: 'x', data, reason: 'other' }] }), () => undefined)[0]!.split(' từ máy khác')[0];
  assert.equal(at('session', session), 'Buổi Upper 1 ngày 28/12'); assert.equal(at('plan', { name: 'Chân' }), 'Chân'); assert.equal(at('settings', {}), 'Tạ và dây');
  assert.equal(at('exercise', { f: { name: { v: 'Kéo xô' } } }), 'Kéo xô'); assert.equal(at('exercise', {}), 'Một bài tập');
});
test('Giờ của ngày khác có kèm ngày', () => { assert.equal(when(now - 864e5, now), '10:32, 27/12'); assert.equal(queued(3), '3 mục chờ gửi'); });
