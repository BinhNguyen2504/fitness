// node merge.test.mjs. Kiểm tra quy tắc trộn, không cần trình duyệt hay cơ sở dữ liệu.
import assert from 'node:assert/strict'; import { alive, mergeFields, mergeSession, same, settle, shown, stamp, takeFile } from './public/merge.js'; import { BadFile, NewerFile, readBackup } from './public/check.js';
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
const them = (s, fin, ...done) => { s.items.push({ id: 'q', n: 1, ex: 'ring-dips', sets: 3, fin, done }); return s; }, hien = (s) => shown(s).map((i) => `${i.ex} ${i.done.filter(alive).length}/${i.sets}`);
test('G6-04: tệp không có Ring Dips, máy có Ring Dips 1/3. Lấy bản trong tệp thì chỉ còn Pike 4/4, trộn chiều nào cũng vậy', () => {
  const cur = them(pike(), 2, set('r', 0, 6)); cur.fin = cur.items[0].fin = 2; const got = takeFile('session', cur, pike(), 10); assert.deepEqual(hien(cur), ['pike 4/4', 'ring-dips 1/3']);
  for (const m of [got, mergeSession(got, cur), mergeSession(cur, got), takeFile('session', got, pike(), 20)]) { assert.deepEqual(hien(m), ['pike 4/4']); assert.equal(m.items.find((i) => i.id === 'q').done[0].x % 2, 1, 'giữ dấu xóa'); } });
test('G6-04: trong khung cuối thì hiện kể cả chưa có hiệp hay đã xóa hết. Ngoài khung thì chỉ hiện khi còn hiệp', () => {
  assert.deepEqual(hien(them(pike(), 1)), ['pike 4/4', 'ring-dips 0/3']); assert.deepEqual(hien(them(pike(), 1, set('r', 0, 6, 1, 1))), ['pike 4/4', 'ring-dips 0/3']);
  const sau = (...d) => { const s = them(pike(), 1, ...d); s.fin = s.items[0].fin = 2; return s; }; assert.deepEqual(hien(sau()), ['pike 4/4']); assert.deepEqual(hien(sau(set('r', 0, 6, 1, 1))), ['pike 4/4']); assert.deepEqual(hien(sau(set('r', 0, 6, 1, 1), set('t', 1, 5))), ['pike 4/4', 'ring-dips 1/3']); });
test('Bài tự thêm đã xóa, máy kia gửi lại bản cũ không sửa gì: vẫn xóa, cả hai chiều. Có sửa thì giữ', () => { const e = (v, ed) => ({ calc: ['rep'], f: { ten: { v, ed } } }), x = { data: e('A', 5), deleted: true }; for (const cu of [e('A', 5), e('cũ', 2)]) for (const r of [settle('exercise', x, { data: cu }), settle('exercise', { data: cu }, x)]) assert.equal(r.deleted, true); for (const r of [settle('exercise', x, { data: e('B', 6) }), settle('exercise', { data: e('B', 6) }, x)]) assert.deepEqual([r.deleted, r.data.f.ten.v], [false, 'B']); });
test('G6-01: kiểm tra tệp trước khi ghi, từng kiểu hỏng', () => {
  const calc = ['rep', false, 'không'], s = pike(); s.v = 1; s.items[0].name = 'Pike'; s.items[0].calc = calc; const f = { ten: { v: 'A', ed: 1 } };
  const tot = { app: 'tap', v: 1, docs: [{ kind: 'session', id: 's', data: s, deleted: false }, { kind: 'plan', id: 'p', data: { v: 1, name: 'U', items: [{ id: 'a', ex: 'x', sets: 3 }] }, deleted: true }, { kind: 'exercise', id: 'e', data: { v: 1, calc, f }, deleted: false }, { kind: 'override', id: 'o', data: { v: 1, f }, deleted: false }, { kind: 'settings', id: 'me', data: { v: 1, f }, deleted: false }], local: [{ id: 'draft', data: {} }, { id: 'ask:s', data: {} }], img: [{ id: 'i', type: 'image/webp', bytes: 'AQID' }] };
  const doc = (g) => { const x = structuredClone(tot); g(x); return () => readBackup(JSON.stringify(x), 1); }; assert.equal(doc(() => {})().docs.length, 5); assert.deepEqual([...new Uint8Array(doc(() => {})().img[0].bytes)], [1, 2, 3]);
  const S = (x) => x.docs[0].data, H = (x) => S(x).items[0].done[3];
  for (const g of [(x) => { x.app = 'khác'; }, (x) => { delete x.v; }, (x) => { x.v = '1'; }, (x) => { delete x.img; }, (x) => { x.docs.push(null); }, (x) => { x.docs[4].id = ''; }, (x) => { x.docs[4].id = 7; }, (x) => { x.docs[4].id = 'a'.repeat(81); }, (x) => { x.docs[4].kind = 'toString'; }, (x) => { x.docs[1].deleted = 'false'; }, (x) => { delete x.docs[4].data; }, (x) => { x.docs[4].data = []; }, (x) => { delete x.docs[4].data.v; }, (x) => { x.docs[1].data.items = {}; }, (x) => { x.docs[1].data.items[0].sets = 0; }, (x) => { x.docs[2].data.calc = ['phút', false, 'không']; }, (x) => { x.docs[3].data.f.ten = 'A'; }, (x) => { delete x.docs[4].data.f.ten.ed; }, (x) => { S(x).fin = 0; }, (x) => { S(x).items[0].fin = 2; }, (x) => { delete S(x).items[0].calc; }, (x) => { H(x).r = '9'; }, (x) => { H(x).r = 1000; }, (x) => { H(x).ed = null; }, (x) => { H(x).x = -1; }, (x) => { delete H(x).id; }, (x) => { H(x).id = 'a'; }, (x) => { S(x).items.push(S(x).items[0]); }, (x) => { x.docs.push(x.docs[0]); }, (x) => { x.docs[1].data.name = 'a\u0000b'; }, (x) => { x.docs[4].data.f.ten.v = 'a'.repeat(200000); }, (x) => { x.local.push({ data: {} }); }, (x) => { x.local.push({ id: 'draft', data: {} }); }, (x) => { x.local.push({ id: 'live', data: {} }); }, (x) => { x.local.push({ id: 'draft:2' }); }, (x) => { x.img.push({ id: 'k', type: 'text/html', bytes: 'AQID' }); }, (x) => { x.img.push({ id: 'k', type: 'image/png', bytes: 'A' }); }, (x) => { x.img.push({ type: 'image/png', bytes: 'AQID' }); }]) assert.throws(doc(g), BadFile, String(g));
  for (const c of ['', '{', 'null', '[]', '"tap"']) assert.throws(() => readBackup(c, 1), BadFile); for (const g of [(x) => { x.v = 2; x.docs = 'cấu trúc khác'; }, (x) => { x.docs[4].data.v = 2; }, (x) => { x.local[0].data.v = 2; }]) assert.throws(doc(g), NewerFile, String(g)); });
test('Ba bản, 3.000 bộ ngẫu nhiên: trộn theo mọi thứ tự và trộn lặp đều cho cùng kết quả', () => {
  let seed = 7; const rnd = (n) => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
  const copy = () => { const fin = 1 + rnd(3), items = []; for (const id of ['p', 'q', 'z']) if (rnd(4)) items.push({ id, n: rnd(3), sets: 1 + rnd(3), fin, done: ['a', 'b', 'c'].filter(() => rnd(3)).map((k, n) => set(id + k, n, rnd(3), rnd(3), rnd(4))) }); return { fin, end: rnd(2), items }; };
  for (let i = 0; i < 3000; i++) { const [a, b, c] = [copy(), copy(), copy()], M = mergeSession, r = M(M(a, b), c);
    for (const o of [M(a, M(b, c)), M(M(c, a), b), M(M(b, c), a), M(c, M(b, a)), M(r, a), M(b, r), M(r, r)]) assert.ok(same(r, o), `bộ ${i}`); } });

let ok = 0; for (const [n, f] of t) try { f(); ok++; console.log('ĐẠT ', n); } catch (e) { console.log('HỎNG', n, '|', e.message.split('\n').slice(0, 14).join(' ')); }
console.log(`${ok}/${t.length} đạt`); process.exit(ok === t.length ? 0 : 1);
