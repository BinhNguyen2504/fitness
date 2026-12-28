// node merge.test.mjs. Kiểm tra quy tắc trộn, không cần trình duyệt hay cơ sở dữ liệu.
import assert from 'node:assert/strict'; import { alive, mergeFields, mergeSession, same, settle, shown, stamp, takeFile } from './public/merge.js';
const t = [], test = (n, f) => t.push([n, f]);
const set = (id, n, r, ed = 1, x = 0) => ({ id, n, r, kg: 0, ed, x });
const one = (...done) => ({ fin: 1, items: [{ id: 'p', n: 0, ex: 'pike', calc: ['rep', false, 'không'], sets: 4, fin: 1, done }] });
const pike = () => one(set('a', 0, 9), set('b', 1, 9), set('c', 2, 9), set('d', 3, 8));
const edit = (s, id, f) => { const x = structuredClone(s); f(x.items[0].done.find((i) => i.id === id)); return x; };
const reps = (s) => s.items.flatMap((i) => i.done.filter(alive).map((d) => d.r));

test('S10-9: xóa thắng bản cũ gửi trễ, kể cả có giờ sửa mới hơn', () => assert.deepEqual(reps(mergeSession(edit(pike(), 'd', (s) => { s.x = 1; }), edit(pike(), 'd', (s) => { s.r = 10; s.ed = 99; }))), [9, 9, 9]));
test('S10-8: khôi phục thắng lần xóa trước, đúng chỗ', () => assert.deepEqual(reps(mergeSession(edit(pike(), 'b', (s) => { s.x = 2; }), edit(pike(), 'b', (s) => { s.x = 1; }))), [9, 9, 9, 8]));
test('Ca Codex nêu ở review G5: A xóa rồi khôi phục, B sửa 8 thành 10 với giờ muộn hơn', () => assert.deepEqual(reps(mergeSession(edit(pike(), 'd', (s) => { s.x = 2; }), edit(pike(), 'd', (s) => { s.r = 10; s.ed = 5; }))), [9, 9, 9, 10]));
test('Ca Codex nêu ở review G5: hai máy sửa cùng giờ vẫn ra một kết quả', () => { const a = edit(pike(), 'd', (s) => { s.r = 10; s.ed = 5; }), b = edit(pike(), 'd', (s) => { s.r = 7; s.ed = 5; }); assert.ok(same(mergeSession(a, b), mergeSession(b, a))); });
test('Đồng hồ máy chậm một giờ: sửa sau khi đã thấy bản kia vẫn thắng', () => { const seen = 7200, slow = 3600; assert.ok(stamp(slow, seen) > seen); assert.equal(stamp(9000, seen), 9000); });
test('S10-7: hai máy sửa hai hiệp khác nhau, có cả hai', () => assert.deepEqual(reps(mergeSession(edit(pike(), 'a', (s) => { s.r = 5; s.ed = 2; }), edit(pike(), 'b', (s) => { s.r = 6; s.ed = 2; }))), [5, 6, 9, 8]));
test('Quay lại tập tiếp: bài bị thay khi chưa có hiệp không sống lại, hiệp sửa ở máy kia vẫn còn', () => {
  const first = pike(); first.items.push({ id: 'q', n: 1, ex: 'ring-dips', sets: 3, fin: 1, done: [] });
  const again = pike(); again.fin = 2; again.items[0].fin = 2; again.items.push({ id: 'z', n: 1, ex: 'l-sit', sets: 3, fin: 2, done: [set('e', 0, 6)] });
  const m = mergeSession(edit(first, 'a', (s) => { s.r = 5; s.ed = 2; }), again); assert.deepEqual(shown(m).map((i) => i.ex), ['pike', 'l-sit']); assert.deepEqual(reps(m), [5, 9, 9, 8, 6]); });
test('Buổi: một bên xóa thì xóa. Bài tự thêm: một bên xóa, bên kia sửa thì giữ. Plan: khác nhau thì phải hỏi', () => {
  assert.equal(settle('session', { data: pike(), deleted: true }, { data: pike() }).deleted, true); assert.equal(settle('session', { data: pike() }, { data: pike(), deleted: true }).deleted, true);
  const e = (v, ed) => ({ calc: ['rep'], f: { ten: { v, ed } } }); for (const r of [settle('exercise', { data: e('A', 1), deleted: true }, { data: e('B', 2) }), settle('exercise', { data: e('B', 2) }, { data: e('A', 1), deleted: true })]) assert.deepEqual([r.data.f.ten.v, r.deleted], ['B', false]);
  assert.equal(settle('plan', { data: { name: 'A' } }, { data: { name: 'B' } }), null); assert.ok(settle('plan', { data: { name: 'A', items: [] } }, { data: { items: [], name: 'A' } })); });
test('S07-8: trộn theo từng ô. Cùng mã mà khác cách tính thì từ chối', () => {
  const a = { calc: ['rep', false], f: { cb: { v: 'mới', ed: 2 }, luuy: { v: 'cũ', ed: 1 } } }, b = { calc: ['rep', false], f: { cb: { v: 'cũ', ed: 1 }, luuy: { v: 'sửa', ed: 3 } } }, m = mergeFields(a, b);
  assert.deepEqual([m.f.cb.v, m.f.luuy.v], ['mới', 'sửa']); assert.throws(() => mergeFields(a, { ...b, calc: ['giây', false] })); });
test('Lấy bản trong tệp thắng cả hai chiều còn và đã xóa, bản cũ ở máy khác không đảo lại', () => {
  const file = edit(pike(), 'd', (s) => { s.x = 0; }), cur = edit(edit(pike(), 'd', (s) => { s.x = 3; s.r = 1; s.ed = 50; }), 'a', (s) => { s.r = 4; s.ed = 70; }); cur.items[0].done.push(set('moi', 4, 12, 60));
  const got = takeFile('session', cur, file, 10); assert.deepEqual(reps(got), [9, 9, 9, 8]); assert.deepEqual(reps(mergeSession(got, cur)), [9, 9, 9, 8]); });
test('Ba bản, 3.000 bộ ngẫu nhiên: trộn theo mọi thứ tự và trộn lặp đều cho cùng kết quả', () => {
  let seed = 7; const rnd = (n) => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
  const copy = () => { const fin = 1 + rnd(3), items = []; for (const id of ['p', 'q', 'z']) if (rnd(4)) items.push({ id, n: rnd(3), sets: 1 + rnd(3), fin, done: ['a', 'b', 'c'].filter(() => rnd(3)).map((k, n) => set(id + k, n, rnd(3), rnd(3), rnd(4))) }); return { fin, end: rnd(2), items }; };
  for (let i = 0; i < 3000; i++) { const [a, b, c] = [copy(), copy(), copy()], M = mergeSession, r = M(M(a, b), c);
    for (const o of [M(a, M(b, c)), M(M(c, a), b), M(M(b, c), a), M(c, M(b, a)), M(r, a), M(b, r), M(r, r)]) assert.ok(same(r, o), `bộ ${i}`); } });

let ok = 0; for (const [n, f] of t) try { f(); ok++; console.log('ĐẠT ', n); } catch (e) { console.log('HỎNG', n, '|', e.message.split('\n').slice(0, 14).join(' ')); }
console.log(`${ok}/${t.length} đạt`); process.exit(ok === t.length ? 0 : 1);
