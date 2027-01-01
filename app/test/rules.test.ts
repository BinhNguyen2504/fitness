// Quy tắc của buổi tập. Số mong đợi viết tay theo D05, không gọi lại hàm của sản phẩm để tính.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as R from '../src/rules.ts';
import * as F from '../src/fmt.ts';
import { readBackup } from '../src/data/check.js';
import type { Calc, Exercise, Live, Past, Plan, PlanItem, Session, SetLog } from '../src/types.ts';

const T0 = new Date(2026, 11, 28, 18, 0).getTime(), S = 1000;
const LIB: Record<string, Calc> = { wpu: ['rep', false, 'đeo'], apu: ['rep', true, 'dây'], hang: ['giây', false, 'không'], plank: ['giây', true, 'không'], lsit: ['rep', false, 'dây'] };
const look = (id: string): Exercise => ({ id, name: id.toUpperCase(), calc: LIB[id]!, lo: 1, hi: 2, group: '', gear: '', cue: [] });
const I = (id: string, ex: string, sets: number, lo: number, hi: number, o: Partial<PlanItem> = {}): PlanItem => ({ id, ex, sec: 'A', sets, lo, hi, kg: 0, band: 0, r1: 90, r2: 120, ...o });
const plan = (...items: PlanItem[]): Plan => ({ v: 1, name: 'Upper 1', by: 'iPhone', made: 1, items });
const set = (n: number, r: number, o: Partial<SetLog> = {}): SetLog => ({ id: `s${n}-${r}-${Math.random()}`, n, r, kg: 0, band: 0, at: 1, ed: 1, x: 0, ...o });
const past = (id: string, planId: string, items: [string, SetLog[]][]): Past => ({ id, s: { v: 1, plan: planId, name: planId, start: 1, day: '2026-12-23', end: 2, fin: 1, items: items.map(([ex, done], n) => ({ ...I(`${id}-${n}`, ex, done.length, 1, 2), n, name: ex, calc: LIB[ex]!, orig: done.length, fin: 1, done })) } });
const rep = (a: Live, r: number, now: number) => R.record(a, { ...a.draft, r }, now);

test('QC-05: hiệp cùng số thứ tự ở lần trước, cùng plan trước, lần ít hiệp hơn thì lấy hiệp cuối', () => {
  const H = [past('b', 'khac', [['wpu', [set(0, 11, { kg: 3 })]]]), past('a', 'u1', [['wpu', [set(0, 7, { kg: 8 }), set(1, 6, { kg: 8 })]]])];
  let a = R.startSession('u1', plan(I('m', 'wpu', 4, 6, 8, { kg: 5 })), look, H, T0);
  assert.deepEqual(a.draft, { r: 7, kg: 8, band: 0 });
  a = R.goOn(rep(a, 9, T0 + S), H, null); assert.equal(a.draft.r, 6);
  a = R.goOn(rep(a, 9, T0 + 2 * S), H, null); assert.equal(a.draft.r, 6);
  const other = R.startSession('u2', plan(I('m', 'wpu', 4, 6, 8, { kg: 5 })), look, [H[1]!], T0); assert.deepEqual(other.draft, { r: 7, kg: 8, band: 0 });
  const none = R.startSession('u1', plan(I('m', 'wpu', 4, 6, 8, { kg: 5 })), look, [], T0); assert.deepEqual(none.draft, { r: 6, kg: 5, band: 0 });
});

test('QC-05: một bài hai mục trong buổi, đúng bảng ví dụ', () => {
  const H = [past('a', 'u1', [['wpu', [set(0, 7, { kg: 8 }), set(1, 6, { kg: 8 })]], ['wpu', [set(0, 11, { kg: 3 })]]])];
  const start = R.startSession('u1', plan(I('m1', 'wpu', 2, 6, 8), I('m2', 'wpu', 2, 6, 8)), look, H, T0);
  assert.deepEqual(R.openItem(start, 'm2', H).draft, { r: 7, kg: 8, band: 0 });
  let a = R.goOn(rep(start, 7, T0), H, null); assert.equal(a.draft.r, 6);
  a = R.goOn(rep(a, 6, T0), H, null); assert.equal(a.cur, 'm2'); assert.deepEqual(a.draft, { r: 11, kg: 3, band: 0 });
  a = R.goOn(rep(a, 11, T0), H, null); assert.deepEqual(a.draft, { r: 11, kg: 3, band: 0 });
});

test('QC-05: hiệp đã xóa và mục đã rời khung không được tính', () => {
  const h = past('a', 'u1', [['wpu', [set(0, 20, { x: 1 }), set(1, 6)]]]); h.s.fin = 3; h.s.items[0]!.fin = 3;
  const a = R.startSession('u1', plan(I('m', 'wpu', 4, 6, 8)), look, [h], T0); assert.equal(a.draft.r, 6);
});

test('S03-11: bài đổi bên ghi trái trước, một hiệp', () => {
  const H = [past('a', 'u1', [['apu', [set(0, 4, { l: 5 })]]])]; let a = R.startSession('u1', plan(I('m', 'apu', 3, 3, 5)), look, H, T0);
  a = R.record(a, a.draft, T0); const d = R.doneOf(R.current(a));
  assert.equal(d.length, 1); assert.equal(F.brief(['rep', true, 'dây'], d[0]!), '5/4'); assert.equal(F.result(['rep', true, 'dây'], d[0]!), 'Trái 5, phải 4');
});

test('Bài kế tiếp: phía sau trước, rồi vòng lại, không lấy bài bỏ qua, đã đóng hay đủ hiệp', () => {
  const a = R.startSession('u1', plan(I('a', 'wpu', 1, 1, 1), I('b', 'apu', 1, 1, 1), I('c', 'lsit', 1, 1, 1), I('d', 'hang', 1, 1, 1)), look, [], T0);
  a.s.items[1]!.skip = true; let b = R.openItem(a, 'd', []); b = R.goOn(rep(b, 1, T0), [], null); assert.equal(b.cur, 'a');
  b = R.goOn(rep(b, 1, T0), [], null); assert.equal(b.cur, 'c'); assert.equal(b.adv, true);
  b = rep(b, 1, T0); assert.equal(R.nextItem(b.s, b.cur), null); assert.equal(R.percent(b.s), 75);
  assert.equal(R.openItem(b, 'b', []).s.items[1]!.skip, undefined);
});

test('S03-5, S03-21: Hoàn tác trả lại bài, số điền sẵn, đồng hồ và đúng mốc của bài đã nghỉ', () => {
  let a = R.startSession('u1', plan(I('a', 'wpu', 1, 6, 8), I('b', 'apu', 2, 3, 5, { r1: 60, r2: 60 })), look, [], T0);
  const before = structuredClone(a); a = rep(a, 7, T0);
  assert.deepEqual(R.undo(R.goOn(a, [], null), []), before);
  a = R.goOn(a, [], T0 + S); assert.deepEqual(a.rest, { at: T0 + S, lo: 90, hi: 120 });
  const resting = structuredClone({ ...a, draft: { ...a.draft, r: 9 } }), b = R.undo(rep(resting, 9, T0 + 71 * S), []);
  assert.deepEqual(b.rest, { at: T0 + S, lo: 90, hi: 120 }); assert.equal(b.draft.r, 9); assert.equal(b.cur, 'b'); assert.equal(R.doneSets(b.s), 1);
  assert.equal(R.undo(b, []), b);
});

test('S03-18: bỏ bên trái không đụng hiệp đã ghi', () => {
  let a = R.startSession('u1', plan(I('a', 'plank', 2, 20, 30)), look, [], T0); a = R.goOn(R.record(a, { r: 31, l: 25, kg: 0, band: 0 }, T0), [], null);
  a = R.undo({ ...a, half: { l: 40, rest: null } }, []); assert.equal(a.half, null); assert.equal(F.brief(['giây', true, 'không'], R.doneOf(R.current(a))[0]!), '25/31');
});

test('G7-1-03: chọn lại đúng bài đang mở giữ bên trái, số đã chỉnh, dòng Vừa xong. Vừa ghi xong hoặc bài khác thì sang hiệp kế', () => {
  const s0 = R.startSession('u1', plan(I('a', 'plank', 3, 20, 30), I('b', 'wpu', 2, 6, 8)), look, [], T0), a: Live = { ...s0, draft: { ...s0.draft, r: 27 }, half: { l: 20, rest: null }, adv: true };
  assert.deepEqual(R.openItem(a, 'a', []), a);
  const b = R.openItem(a, 'b', []); assert.equal(b.half, null); assert.equal(b.cur, 'b'); assert.equal(b.draft.r, 6);
  const c = R.openItem(R.record(a, { r: 18, l: 20, kg: 0, band: 0 }, T0), 'a', []); assert.equal(c.phase, 'work'); assert.equal(c.draft.r, 20); assert.equal(R.doneSets(c.s), 1);
  const z = structuredClone(a); z.s.items[0]!.skip = true; const y = R.openItem(z, 'a', []); assert.equal(y.s.items[0]!.skip, undefined); assert.equal(y.half!.l, 20);
});

test('Hoàn tác hiệp từng nằm trong lịch sử thì để lại dấu xóa, hiệp mới thì bỏ hẳn', () => {
  let a = rep(R.startSession('u1', plan(I('a', 'wpu', 2, 6, 8)), look, [], T0), 7, T0); a = R.reopen(a, R.finish(a, T0 + S));
  const gone = R.undo(a, []); assert.equal(R.doneSets(gone.s), 0); assert.equal(gone.s.items[0]!.done[0]!.x, 1);
  const again = rep(gone, 8, T0 + 2 * S); assert.deepEqual(again.s.items[0]!.done.map((s) => [s.n, s.r, s.x]), [[0, 7, 1], [1, 8, 0]]);
  assert.equal(R.undo(again, []).s.items[0]!.done.length, 1);
});

test('S08-1, QC-06: 7/14 là 50%, mục đã đóng nằm trong tổng nhưng không đếm là bài', () => {
  let a = R.startSession('u1', plan(I('a', 'wpu', 7, 6, 8), I('b', 'lsit', 7, 6, 8)), look, [], T0); for (let k = 0; k < 7; k++) a = rep(a, 6, T0);
  assert.equal(R.percent(a.s), 50); assert.equal(R.doneItems(a.s), 1); a.s.items[0]!.closed = true; assert.equal(R.doneItems(a.s), 0); assert.equal(R.open(a.s).length, 1); assert.equal(R.allSets(a.s), 14);
});

test('S01-3: buổi bỏ quên lấy giờ hiệp cuối, buổi thường lấy giờ bấm, ít nhất 1 phút', () => {
  let a = R.startSession('u1', plan(I('a', 'wpu', 4, 6, 8)), look, [], T0); a = rep(a, 7, T0 + 60 * S);
  assert.equal(R.minutes(R.finish(a, T0 + 5 * S)), 1);
  a = rep(a, 7, T0 + 40 * 60 * S); const now = T0 + 13 * R.HOUR;
  assert.equal(R.minutes(R.finish(a, now, true)), 40); assert.equal(R.minutes(R.finish(a, now)), 780);
  assert.equal(R.isOld(a, now), true); assert.equal(R.isOld({ ...a, calm: now }, now + 11 * R.HOUR), false); assert.equal(R.isOld({ ...a, calm: now }, now + 13 * R.HOUR), true);
  assert.equal(R.isOld(a, T0 + 11.9 * R.HOUR), false);
});

test('Buổi kết thúc đọc được bằng bộ kiểm tra tệp sao lưu của G6', () => {
  let a = R.startSession('u1', plan(I('a', 'wpu', 2, 6, 8), I('b', 'plank', 1, 20, 30)), look, [], T0); a = rep(a, 7, T0); a = R.reopen(a, R.finish(a, T0)); a = R.undo(a, []); a = R.record(R.openItem(a, 'b', []), { r: 18, l: 20, kg: 0, band: 0 }, T0);
  const file = JSON.stringify({ app: 'tap', v: 1, docs: [{ kind: 'session', id: a.id, data: R.finish(a, T0 + S), deleted: false }, { kind: 'plan', id: 'u1', data: a.base, deleted: false }], local: [], img: [] });
  assert.equal(readBackup(file, 1).docs.length, 2);
});

test('QC-08: đồng hồ theo giờ bắt đầu, mốc báo đúng một lần, ở nền thì không phát bù', () => {
  const r = { at: T0, lo: 90, hi: 120 };
  assert.deepEqual(R.restState(r, T0 + 89_999), { sec: 89, mark: null }); assert.deepEqual(R.restState(r, T0 + 90_000), { sec: 90, mark: 90 }); assert.deepEqual(R.restState(r, T0 + 300_000), { sec: 300, mark: 120 });
  assert.deepEqual(R.marks({ at: 0, lo: 90, hi: 90 }), [90]); assert.deepEqual(R.marks({ at: 0, lo: 0, hi: 0 }), []);
  const heard: number[] = []; for (let t = 0; t < 130_000; t += 200) heard.push(...R.crossed(T0, R.marks(r), T0 + t, T0 + t + 200)); assert.deepEqual(heard, [90, 120]);
  assert.deepEqual(R.crossed(T0, R.marks(r), T0 + 30_000, T0 + 91_000), []);
});

test('QC-02: đọc và giới hạn số', () => {
  assert.equal(R.readNumber('12,5'), 12.5); assert.equal(R.readNumber('12.5'), 12.5); assert.equal(R.readNumber(' 7 '), 7);
  for (const t of ['', 'abc', '1,2,3', '7kg']) assert.equal(R.readNumber(t), null, t);
  assert.equal(R.clampTo('r', 1200), 999); assert.equal(R.clampTo('r', -3), 0); assert.equal(R.clampTo('kg', 12.345), 12.35); assert.equal(R.clampTo('kg', 400), 300); assert.equal(R.clampTo('count', 99), 15);
});

test('QC-03, QC-04: cách viết', () => {
  assert.equal(F.spec(['rep', false, 'mỗi tay'], I('a', 'x', 1, 12, 15, { kg: 3 })), '1 hiệp, 12–15 rep, 3 kg mỗi tay'); assert.equal(F.spec(['rep', true, 'dây'], I('a', 'x', 3, 3, 5, { band: 12.5 })), '3 hiệp, 3–5 rep mỗi bên, dây 12,5 kg');
  assert.equal(F.spec(['giây', false, 'không'], I('a', 'x', 2, 30, 30)), '2 hiệp, 30 giây'); assert.equal(F.result(['giây', true, 'không'], { r: 18, l: 20, kg: 0, band: 0 }), 'Trái 20, phải 18 giây');
  assert.equal(F.date('2026-12-23', '2026-12-28'), '23/12'); assert.equal(F.date('2026-12-28', '2026-12-28'), 'hôm nay'); assert.equal(F.date('2026-12-28', '2027-01-02'), '28/12/2026'); assert.equal(F.clock(65), '1:05'); assert.equal(R.dayOf(new Date(2026, 11, 28, 23, 59).getTime()), '2026-12-28');
});

test('S04: kết quả của một bài. Gộp mọi mục, không lẫn bài khác, bỏ hiệp đã xóa', () => {
  const H = [
    past('b', 'u1', [['wpu', [set(0, 7, { kg: 8, at: 30 })]], ['apu', [set(0, 40, { l: 40 })]], ['wpu', [set(0, 11, { kg: 3, at: 31 }), set(1, 5, { kg: 12, at: 32 }), set(2, 50, { kg: 50, x: 1 })]]]),
    past('a', 'u2', [['lsit', [set(0, 6)]]]),
  ];
  const t = R.timesOf(H, 'wpu'), b = R.bestOf(t);
  assert.deepEqual(t.map((x) => [x.id, x.sets.map((d) => d.r)]), [['b', [7, 11, 5]]]); assert.deepEqual([b.most!.r, b.most!.kg, b.heavy!.r, b.heavy!.kg], [11, 3, 5, 12]);
  assert.deepEqual(R.timesOf(H, 'hang'), []); assert.deepEqual(R.bestOf([]), { most: null, heavy: null });
});

test('S04: bằng nhau thì lấy hiệp nặng hơn, rồi gần hơn. Dây càng nhẹ càng nặng. Bài đổi bên so tổng hai bên', () => {
  const best = (ex: string, ...l: SetLog[]) => R.bestOf(R.timesOf([past('a', 'u', [[ex, l]])], ex));
  assert.equal(best('wpu', set(0, 7, { kg: 3, at: 9 }), set(1, 7, { kg: 8, at: 1 })).most!.kg, 8);
  assert.equal(best('wpu', set(0, 7, { kg: 8, at: 1 }), set(1, 7, { kg: 8, at: 9 })).most!.at, 9);
  assert.equal(best('wpu', set(0, 4, { kg: 12, at: 9 }), set(1, 5, { kg: 12, at: 1 })).heavy!.r, 5);
  assert.equal(best('wpu', set(0, 9)).heavy, null); // chưa từng đeo tạ
  const band = best('lsit', set(0, 6, { band: 30, at: 9 }), set(1, 6, { band: 10, at: 1 })); assert.equal(band.most!.band, 10); assert.equal(band.heavy, null);
  assert.deepEqual([best('apu', set(0, 6, { l: 1 }), set(1, 4, { l: 5 })).most!].map((d) => [d.l, d.r]), [[5, 4]]);
});

test('S04: hiệp khác mức thì luôn nói rõ mức', () => {
  assert.equal(F.exact(LIB.wpu!, { r: 9, kg: 0, band: 0 }), '9 rep, không tạ'); assert.equal(F.exact(LIB.wpu!, { r: 7, kg: 8, band: 0 }), '7 rep, 8 kg');
  assert.equal(F.exact(LIB.lsit!, { r: 4, kg: 0, band: 0 }), '4 rep, không dây'); assert.equal(F.exact(LIB.apu!, { r: 4, l: 5, kg: 0, band: 10 }), 'Trái 5, phải 4, dây 10 kg');
});

test('S05: tìm không phân biệt hoa thường, dấu, gạch nối', () => {
  for (const [q, n] of [['day vai', 'Đẩy vai'], ['ĐẨY', 'Đẩy vai'], ['pull up', 'Weighted Pull-ups'], ['pull-up', 'Pull up normal'], ['pullup', 'Archer Pull-ups'], ['  l sit ', 'L-Sit Dips'], ['', 'Bench press'], ['Đẩy vai'.normalize('NFD'), 'Đẩy vai']] as const) assert.ok(R.finds(n, q), `${q} → ${n}`);
  for (const [q, n] of [['dips', 'Dip Bar Leg Raises'], ['day vai', 'Xoay vai'], ['pull up', 'Push up normal']] as const) assert.ok(!R.finds(n, q), `${q} → ${n}`);
});

test('3D: tệp chép từ spikes/3d-body còn nguyên, moves.js chỉ khác đúng những chỗ đã ghi', async () => {
  const at = (p: string) => new URL(p, import.meta.url), same = (a: string, b: string) => assert.ok(fs.readFileSync(at(a)).equals(fs.readFileSync(at(b))), a);
  same('../src/three/rig.js', '../../spikes/3d-body/src/rig.js');
  // Cơ thể có da thay cơ thể giải phẫu (CR-03) và không được nặng hơn.
  assert.ok(fs.statSync(at('../src/assets/body-skin.glb')).size < fs.statSync(at('../../spikes/3d-body/body-lite.glb')).size);
  const mine = (await import('../src/three/moves.js')).MOVES, old = (await import(at('../../spikes/3d-body/src/moves.js').href)).MOVES as typeof mine;
  // Khung nhìn: thấy đủ đầu ở Weighted Pull-ups, đủ bàn chân ở L-Sit Dips và Tricep extension
  old['weighted-pull-up']!.view.y = 1.88; old['archer-pull-up']!.view.y = 1.88; Object.assign(old['l-sit-dip']!.view, { yaw: 32, dist: 3.8, wide: 1.18 }); Object.assign(old['ring-triceps-extension']!.view, { dist: 3.7, wide: 1.24 });
  old['passive-hang']!.view.yaw = 28; // nhìn từ trước mới thấy cẳng tay, cơ chính của bài
  // Nhãn: L-Sit Dips không ghi độ sâu mà hình không có (G7-2-04), tư thế giữ nguyên
  old['l-sit-dip']!.phases[2]![0] = 'Điểm dừng';
  // Tư thế, các ca dưới đo trên khung xương thật. Chân (G7-2-03) và tay (G7-2-05) của Tricep extension, hông của L-Sit Dips, toàn bộ mốc của Pike Push-ups (G7-2-03) và hai bài kéo xà (G7-2-06, G7-2-08, G7-2-09)
  old['ring-triceps-extension']!.keys.forEach((k, n) => { (k.legs as { foot: number[] }).foot = [[.07, .176, -1.025], [.07, .182, -1.003]][n]!; k.arms = mine['ring-triceps-extension']!.keys[n]!.arms; });
  old['l-sit-dip']!.keys.forEach((k, n) => { (k.legs as { hip: number[] }).hip[0] = [90, 108][n]!; });
  for (const id of ['pike-push-up', 'archer-pull-up', 'weighted-pull-up']) { const { keys, track } = mine[id]!; Object.assign(old[id]!, { keys, track }); }
  // Bốn bài thêm ở G7-6, Skin The Cat có cả xà và vòng
  for (const id of ['xoay-vai', 'dang-vai', 'day-vai', 'skin-the-cat', 'ring-skin-the-cat']) old[id] = mine[id]!; assert.deepEqual(mine, old);
});

const JOINTS = ['arm', 'ulna', 'hand', 'thigh', 'leg', 'foot'].flatMap((n) => [`${n}_L`, `${n}_R`]).concat('head');
/** Dựng khung xương thật từ mô hình của sản phẩm, trả về hàm đo tư thế tại một điểm trên dãy mốc. */
const body = async () => {
  const [{ GLTFLoader }, { MeshoptDecoder }, { MOVES }, { mix }, { bodyRig }, T] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js'), import('../src/three/moves.js'), import('../src/three/rig.js'), import('../src/three/forearm.ts'), import('three')]);
  const f = fs.readFileSync(new URL('../src/assets/body-skin.glb', import.meta.url)), g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength) as ArrayBuffer, '');
  let found: InstanceType<typeof T.SkinnedMesh> | undefined; g.scene.traverse((o) => { if ((o as InstanceType<typeof T.SkinnedMesh>).isSkinnedMesh) found = o as InstanceType<typeof T.SkinnedMesh>; }); const mesh = found!, w0 = mesh.geometry.attributes.skinWeight!, i0 = mesh.geometry.attributes.skinIndex!;
  /** Trọng số của từng xương ở một đỉnh. raw là lúc mới tải, trước khi bodyRig chia cẳng tay. */
  const weights = () => Array.from({ length: w0.count }, (_, i) => { const o: Record<string, number> = {}; for (let k = 0; k < 4; k++) { const n = mesh.skeleton.bones[i0.getComponent(i, k)]!.name; o[n] = (o[n] ?? 0) + w0.getComponent(i, k); } return o; }), raw = weights(), rig = bodyRig(mesh);
  const bone = mesh.geometry.attributes.skinIndex!, skull: number[] = [], foot: number[] = [], trunk: number[] = []; for (let i = 0; i < bone.count; i++) { const n = mesh.skeleton.bones[bone.getX(i)]!.name; if (n === 'head') skull.push(i); else if (/^(toes|hallux|foot)/.test(n)) foot.push(i); if (!/^(arm|ulna|radius|hand|[pmd]\d|mc)/.test(n)) trunk.push(i); }
  const angle = (a: string, b: string, c: string) => (rig.pos(a).sub(rig.pos(b)).angleTo(rig.pos(c).sub(rig.pos(b))) * 180) / Math.PI, both = (f: (s: string) => number) => ['_L', '_R'].map(f);
  const low = (l: number[]) => { const v = new T.Vector3(); let y = 9, z = 0; for (const i of l) { mesh.getVertexPosition(i, v); mesh.localToWorld(v); if (v.y < y) { y = v.y; z = v.z; } } return { y, z }; };
  /** Chỗ gần xà nhất của mọi phần trừ hai tay, tính từ mặt xà. Âm là xuyên vào xà. */
  const gap = (y: number) => { const v = new T.Vector3(); let d = 9; for (const i of trunk) { mesh.getVertexPosition(i, v); mesh.localToWorld(v); if (Math.abs(v.x) < 0.85) d = Math.min(d, Math.hypot(v.y - y, v.z) - 0.015); } return d; };
  const geo = mesh.geometry, tri = geo.index!.array, main = Array.from({ length: bone.count }, (_, i) => mesh.skeleton.bones[bone.getX(i)]!.name);
  /** Vị trí mọi đỉnh da ở tư thế vừa đặt. */
  const points = () => { const v = new T.Vector3(), P = new Float64Array(bone.count * 3); for (let i = 0; i < bone.count; i++) { mesh.getVertexPosition(i, v); mesh.localToWorld(v).toArray(P, i * 3); } return P; };
  /** Phần trăm đỉnh của một phần chìm trong phần khác: đếm số lớp da quấn quanh một điểm ngay dưới da, hơn một lớp là lọt vào nhau. */
  const sunk = (part: RegExp, take = 40) => {
    const P = points(), all = main.flatMap((n, i) => (part.test(n) ? [i] : [])), step = Math.max(1, Math.floor(all.length / take)), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), q = new T.Vector3(); let bad = 0, seen = 0;
    const pick = new Map<number, InstanceType<typeof T.Vector3>>(); for (let i = 0; i < all.length; i += step) pick.set(all[i]!, new T.Vector3());
    for (let t = 0; t < tri.length; t += 3) { const on = [tri[t]!, tri[t + 1]!, tri[t + 2]!].filter((i) => pick.has(i)); if (!on.length) continue; a.fromArray(P, tri[t]! * 3); b.fromArray(P, tri[t + 1]! * 3).sub(a); c.fromArray(P, tri[t + 2]! * 3).sub(a); n.crossVectors(b, c); for (const i of on) pick.get(i)!.add(n); }
    for (const [i, out] of pick) { q.fromArray(P, i * 3).addScaledVector(out.normalize(), -0.003); let w = 0;
      for (let t = 0; t < tri.length; t += 3) { a.fromArray(P, tri[t]! * 3).sub(q); b.fromArray(P, tri[t + 1]! * 3).sub(q); c.fromArray(P, tri[t + 2]! * 3).sub(q); const x = a.length(), y = b.length(), z = c.length(); w += Math.atan2(a.dot(n.crossVectors(b, c)), x * y * z + a.dot(b) * z + b.dot(c) * x + c.dot(a) * y); }
      seen++; if (w / (2 * Math.PI) > 1.5) bad++; }
    return (100 * bad) / seen;
  };
  const names = Object.entries((mesh.userData.structures ?? geo.userData.structures) as Record<string, string>);
  /** Các đỉnh được tô khi bài nêu một cơ, cùng xương chính của từng đỉnh. */
  const painted = (muscle: string) => { const ids = new Set(names.filter(([, n]) => n.startsWith(muscle)).map(([i]) => +i)), near = geo.attributes._structure!, deep = geo.attributes._deep!; return main.filter((_, i) => ids.has(near.getX(i)) || ids.has(deep.getX(i))); };
  return Object.assign((id: string, x: number) => {
    const { keys } = MOVES[id]!, k = Math.min(keys.length - 2, Math.floor(x)); const info = rig.apply(mix(keys[k]!, keys[k + 1]!, x - k)); g.scene.updateMatrixWorld(true); mesh.skeleton.update();
    const joint = Object.fromEntries(JOINTS.map((n) => [n, rig.pos(n)])), miss = both((s) => info[s === '_L' ? 'L' : 'R'].miss);
    const bar = MOVES[id]!.bar, wrist = both((s) => (rig.pos(`hand${s}`).sub(rig.pos(`ulna${s}`)).angleTo(rig.pos(`p3${s}`).sub(rig.pos(`hand${s}`))) * 180) / Math.PI);
    return { joint, miss, wrist, gap: bar ? gap(bar) : 9, chin: low(skull).y, elbow: both((s) => angle(`arm${s}`, `ulna${s}`, `hand${s}`)), knee: both((s) => angle(`thigh${s}`, `leg${s}`, `foot${s}`)), hand: both((s) => rig.pos(`hand${s}`).z), palm: both((s) => rig.pos(`hand${s}`).y), tip: both((s) => rig.pos(`d3${s}`).z), toe: both((s) => rig.pos(`hallux${s}`).z), hip: rig.pos('thigh_L').y, shoulder: rig.pos('arm_L').y, above: both((s) => rig.pos(`arm${s}`).y - rig.pos(`ulna${s}`).y), skull: low(skull), foot: low(foot).y };
  }, { points, sunk, painted, main, mesh, raw, weights });
};

test('G7-2-03: Pike Push-ups trên khung xương thật. Tay thẳng ở đỉnh, đầu gần chạm sàn phía trước hai tay ở đáy, tay chân không trượt', async () => {
  const at = await body(), id = 'pike-push-up', { MOVES } = await import('../src/three/moves.js'), m = MOVES[id]!, top = at(id, 0), end = m.keys.length - 1, low = at(id, end);
  assert.deepEqual(m.phases.map((p, n) => [p[0], ...m.track[n]!]), [['Hông cao, tay thẳng', 0, 0], ['Hạ đầu ra trước hai tay', 0, end], ['Gần chạm sàn', end, end], ['Đẩy lên', end, 0]]);
  for (const e of top.elbow) assert.ok(e > 165, `đỉnh: khuỷu ${e}`); for (const e of low.elbow) assert.ok(e > 40 && e < 100, `đáy: khuỷu ${e}`);
  assert.ok(low.skull.y > 0 && low.skull.y < 0.05, `đầu cách sàn ${low.skull.y}`); assert.ok(low.skull.z > Math.max(...low.tip), 'đỉnh đầu ở trước đầu ngón tay'); let was = top;
  for (let n = 0; n <= 20; n++) {
    const p = at(id, (n / 20) * end), t = `điểm ${n}`; for (const s of [0, 1]) { assert.ok(p.elbow[s]! <= was.elbow[s]! + 0.01, `${t}: khuỷu phải gập dần`); assert.ok(p.knee[s]! > 160, `${t}: gối ${p.knee[s]}`); assert.ok(Math.abs(p.hand[s]! - top.hand[s]!) < 0.005 && Math.abs(p.palm[s]! - top.palm[s]!) < 0.005, `${t}: tay trượt`); assert.ok(Math.abs(p.toe[s]! - top.toe[s]!) < 0.01, `${t}: chân trượt`); }
    assert.ok(p.hip > p.shoulder + 0.3, `${t}: hông phải cao hơn vai`); assert.ok(p.foot > -0.01 && p.foot < 0.02, `${t}: chân cách sàn ${p.foot}`); assert.ok(p.skull.y <= was.skull.y + 0.001 && p.skull.y > 0, `${t}: đầu`); was = p;
  }
});

test('G7-2-03: các nhãn “thẳng” khác cũng đúng với khung xương', async () => {
  const at = await body(); for (const [id, x] of [['l-sit-dip', 0], ['ring-triceps-extension', 0]] as const) for (const e of at(id, x).elbow) assert.ok(e > 165, `${id}: khuỷu ${e}`);
  for (const x of [0, 0.5, 1]) { const p = at('ring-triceps-extension', x); for (const k of p.knee) assert.ok(k > 160, `Tricep: gối ${k}`); assert.ok(p.foot > -0.01, `Tricep: chân ${p.foot}`); }
});

test('G7-2-04: L-Sit Dips. Lưu ý ở S03, hướng dẫn ở S04 và nhãn 3D không ghi độ sâu mà hình không có, hình không bị hạ sâu thêm', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js'), m = MOVES['l-sit-dip']!, e = JSON.parse(fs.readFileSync(new URL('../src/exercises/lsit.json', import.meta.url), 'utf8')) as Exercise, g = e.guide!;
  assert.equal(e.move, 'l-sit-dip'); assert.deepEqual(m.phases.map((p, n) => [p[0], ...m.track[n]!]), [['Chống thẳng tay', 0, 0], ['Hạ người', 0, 1], ['Điểm dừng', 1, 1], ['Đẩy lên', 1, 0]]);
  assert.deepEqual(e.cue, ['Chân giữ ngang', 'Hạ có kiểm soát']); assert.deepEqual(g.errors[0], ['Hạ quá sâu', 'Dừng khi còn kiểm soát được']); assert.match(g.motion, /^Hạ người có kiểm soát tới điểm dừng, /);
  // Khớp vai cao hơn khớp khuỷu bao nhiêu mét, từng bên, 101 điểm từ đầu tới đáy
  let was = at('l-sit-dip', 0).above; for (const v of was) assert.ok(Math.abs(v - 0.324) < 0.005, `đầu: ${was}`);
  for (let n = 1; n <= 100; n++) { const v = at('l-sit-dip', n / 100).above; assert.ok(Math.abs(v[0]! - v[1]!) < 0.005, `điểm ${n}: hai bên lệch ${v}`); for (const k of [0, 1]) assert.ok(v[k]! <= was[k]! + 0.0005, `điểm ${n}: vai phải hạ dần`); was = v; }
  for (const v of was) assert.ok(Math.abs(v - 0.195) < 0.005, `đáy: ${was}`);
});

test('G7-2-04: bài có 3D nào ghi “ngang khuỷu” thì ở điểm thấp nhất, vai của hình phải ngang khuỷu thật', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js'), dir = new URL('../src/exercises/', import.meta.url); let n = 0;
  for (const f of fs.readdirSync(dir)) {
    const e = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')) as Exercise; if (!e.move) continue; n++;
    const m = MOVES[e.move]!, words = JSON.stringify([e.cue, e.guide, m.phases]).normalize('NFC'); if (!/ngang (khuỷu|khớp khuỷu|cùi chỏ)/i.test(words)) continue;
    const end = m.keys.length - 1; let low = [9, 9]; for (let k = 0; k <= 100; k++) { const v = at(e.move, (k / 100) * end).above; if (v[0]! < low[0]!) low = v; } for (const v of low) assert.ok(Math.abs(v) < 0.03, `${e.name}: vai cao hơn khuỷu ${low}`);
  }
  assert.equal(n, 11);
});

test('G7-2-05: Tricep extension ghi “Khuỷu không loe ra”, nên cả vòng khuỷu hai bên nằm trong bề rộng vai và ở trước vai', async () => {
  const at = await body(), id = 'ring-triceps-extension', { MOVES } = await import('../src/three/moves.js'), m = MOVES[id]!, end = m.keys.length - 1, e = JSON.parse(fs.readFileSync(new URL('../src/exercises/tricep-ring.json', import.meta.url), 'utf8')) as Exercise;
  assert.equal(e.move, id); assert.deepEqual(e.cue, ['Khuỷu không loe ra', 'Người thẳng một đường']); assert.deepEqual(e.guide!.errors[0], ['Khuỷu loe ra hai bên', 'Hướng khuỷu về trước, đứng cao hơn cho nhẹ']);
  for (let n = 0; n <= 100; n++) {
    const p = at(id, (n / 100) * end), t = `điểm ${n}`;
    for (const [k, s, sg] of [[0, '_L', 1], [1, '_R', -1]] as const) {
      const a = p.joint[`arm${s}`]!, u = p.joint[`ulna${s}`]!, out = (u.x - a.x) * sg;
      assert.ok(out < 0.02, `${t}, ${s}: khuỷu ra ngoài vai ${(out * 1000).toFixed(0)} mm`); assert.ok(u.z > a.z + 0.04, `${t}, ${s}: khuỷu phải ở trước vai`); assert.ok(u.y < a.y - 0.15, `${t}, ${s}: khuỷu phải ở dưới vai`); assert.ok(p.miss[k]! < 0.015, `${t}, ${s}: tay rời vòng ${p.miss[k]}`); assert.ok(p.knee[k]! > 160, `${t}: gối ${p.knee[k]}`);
      const hip = p.joint[`thigh${s}`]!, foot = p.joint[`foot${s}`]!, line = (hip.clone().sub(foot).angleTo(a.clone().sub(hip)) * 180) / Math.PI; assert.ok(line < 15, `${t}: hông lệch khỏi đường vai tới cổ chân ${line} độ`);
    }
  }
  for (const v of at(id, end).elbow) assert.ok(v < 70, `đáy: khuỷu ${v}`);
});

test('G7-2-06: Archer Pull-ups ghi “Tay kia duỗi thẳng”, nên tay phải gần thẳng cả vòng, hai tay bám xà, chỉ tay trái kéo', async () => {
  const at = await body(), id = 'archer-pull-up', { MOVES } = await import('../src/three/moves.js'), m = MOVES[id]!, end = m.keys.length - 1, e = JSON.parse(fs.readFileSync(new URL('../src/exercises/apu.json', import.meta.url), 'utf8')) as Exercise;
  assert.equal(e.move, id); assert.deepEqual(e.cue, ['Tay kia duỗi thẳng', 'Không xoay người']); assert.deepEqual(m.phases.map((p, n) => [p[0], ...m.track[n]!]), [['Treo, hai tay rộng', 0, 0], ['Kéo về một bên', 0, end], ['Cằm qua tay kéo', end, end], ['Hạ có kiểm soát', end, 0]]);
  let was = at(id, 0); assert.ok(was.elbow[0]! > 165, `treo: tay kéo ${was.elbow[0]}`);
  for (let n = 1; n <= 300; n++) {
    const p = at(id, (n / 300) * end), t = `điểm ${n}`, a = p.joint.arm_L!, b = p.joint.arm_R!;
    assert.ok(p.elbow[1]! > 160, `${t}: tay duỗi còn ${p.elbow[1]} độ`); assert.ok(p.elbow[0]! <= was.elbow[0]! + 0.01, `${t}: tay kéo phải gập dần`); for (const v of p.miss) assert.ok(v < 0.01, `${t}: tay rời xà ${v}`);
    assert.ok(Math.abs(Math.atan2(a.z - b.z, a.x - b.x)) * 180 / Math.PI < 12, `${t}: thân xoay`); assert.ok(p.hip >= was.hip, `${t}: người phải lên dần`); was = p;
  }
  assert.ok(was.elbow[0]! < 40, `đỉnh: tay kéo ${was.elbow[0]}`); assert.ok(was.joint.head!.y > m.bar! && was.joint.head!.x > 0.2, 'đỉnh: đầu qua xà, về phía tay kéo');
});

test('G7-2-06: không bài 3D nào có khớp nhảy giữa hai khung hình liền nhau', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js'); let n = 0;
  // Bước 1/400 của cả dãy mốc nhỏ hơn quãng đi trong một khung hình 60 Hz ở lúc nhanh nhất, nên khớp nhích hơn 30 mm chỉ có thể là nhảy
  for (const [id, m] of Object.entries(MOVES)) { const end = m.keys.length - 1; let was = at(id, 0).joint; n++; for (let k = 1; k <= 400; k++) { const now = at(id, (k / 400) * end).joint; for (const j of JOINTS) assert.ok(now[j]!.distanceTo(was[j]!) < 0.03, `${id}, điểm ${k}: ${j} nhảy ${(now[j]!.distanceTo(was[j]!) * 1000).toFixed(0)} mm`); was = now; } }
  assert.equal(n, 12);
});

test('G7-2-06: mốc nào ghi đè một bên tay thì mọi mốc của bài đều ghi đủ cùng các trường, vì mix không pha được trường bị thiếu', async () => {
  const { MOVES } = await import('../src/three/moves.js'); const shape = (o: unknown): unknown => (Array.isArray(o) ? o.length : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).sort().map(([k, v]) => [k, shape(v)])) : typeof o);
  for (const [id, m] of Object.entries(MOVES)) for (const k of m.keys) assert.deepEqual(shape(k), shape(m.keys[0]), id);
});

test('L-Sit Dips ghi “Chân giữ ngang”, nên cổ chân ngang khớp hông cả vòng', async () => {
  const at = await body(), e = JSON.parse(fs.readFileSync(new URL('../src/exercises/lsit.json', import.meta.url), 'utf8')) as Exercise; assert.equal(e.cue![0], 'Chân giữ ngang');
  for (let n = 0; n <= 100; n++) { const j = at('l-sit-dip', n / 100).joint; for (const s of ['_L', '_R']) { const a = j[`thigh${s}`]!, b = j[`foot${s}`]!, v = (Math.atan2(a.y - b.y, b.z - a.z) * 180) / Math.PI; assert.ok(Math.abs(v) < 3, `điểm ${n}, ${s}: chân dốc ${v.toFixed(1)} độ`); } }
});

// ---------- phần 3: đổi bài hôm nay, lưu vào plan, soạn buổi. L-Sit Dips là lsit, Ring Dips là plank ở đây chỉ để khác cách tính.
import * as T from '../src/today.ts';
import * as P from '../src/plan.ts';
import { settle } from '../src/data/merge.js';
const DIP: Exercise = { ...look('lsit'), id: 'ring', name: 'Ring Dips', calc: ['rep', false, 'không'], lo: 6, hi: 10 }, GOAL = { lo: 6, hi: 10, kg: 0, band: 0 }, find = (id: string) => (id === 'ring' ? DIP : LIB[id] ? look(id) : null);
/** WPU 2 hiệp, L-Sit 3 hiệp, Passive Hang 2 hiệp. */
const U = () => plan(I('a', 'wpu', 2, 6, 8, { kg: 8 }), I('b', 'lsit', 3, 5, 8, { sec: 'B' }), I('c', 'hang', 2, 30, 30, { sec: 'B' }));
const live = (n = 0) => { let a = R.openItem(R.startSession('u1', U(), look, [], T0), 'b', []); for (let k = 0; k < n; k++) { a = rep(a, 7, T0); if (k < n - 1) a = R.goOn(a, [], null); } return a; };
const list = (a: Live) => R.inOrder(a.s).map((i) => `${i.ex} ${R.doneOf(i).length}/${i.sets}${i.closed ? ' đóng' : ''}`), mine = (a: Live) => T.toPlan(a), changed = (a: Live) => P.diffPlan(a.base, mine(a), find);

test('S03-10, S03-16, S08-5: thay bài khi xong 1/3, hoàn tác, và phần lưu vào plan', () => {
  const a = T.swapItem(live(1), 'b', DIP, GOAL, []);
  assert.deepEqual(list(a), ['wpu 0/2', 'lsit 1/1 đóng', 'ring 0/2', 'hang 0/2']); assert.equal(R.allSets(a.s), 7); assert.equal(R.current(a).ex, 'ring'); assert.equal(a.phase, 'work');
  assert.deepEqual(changed(a), ['Thay LSIT bằng Ring Dips, lưu 3 hiệp']); assert.deepEqual(mine(a).items.map((i) => [i.id, i.ex, i.sets, i.lo, i.hi]), [['a', 'wpu', 2, 6, 8], ['b', 'ring', 3, 6, 10], ['c', 'hang', 2, 30, 30]]);
  const u = R.undo(a, []); assert.deepEqual(list(u), ['wpu 0/2', 'ring 0/3', 'hang 0/2']); assert.equal(R.allSets(u.s), 7); assert.equal(R.current(u).ex, 'ring');
});
test('S03-20, S03-29, S03-30: thay rồi thay lại bài gốc', () => {
  const back = (a: Live) => T.swapItem(a, R.current(a).id, look('lsit'), GOAL, []);
  const none = back(T.swapItem(live(), 'b', DIP, GOAL, [])); assert.deepEqual(none.s.items.find((i) => i.ex === 'lsit'), { ...live().s.items[1]! }); assert.deepEqual(changed(none), []);
  const one = back(T.swapItem(live(1), 'b', DIP, GOAL, [])); assert.deepEqual(list(one), ['wpu 0/2', 'lsit 1/3', 'hang 0/2']); assert.equal(one.cur, 'b'); assert.deepEqual(changed(one), []);
  const two = back(rep(T.swapItem(live(1), 'b', DIP, GOAL, []), 6, T0)); assert.deepEqual(list(two), ['wpu 0/2', 'lsit 1/1 đóng', 'ring 1/1 đóng', 'lsit 0/1', 'hang 0/2']); assert.equal(R.allSets(two.s), 7); assert.deepEqual(changed(two), []);
});
test('QC-06: hiệp đã ghi rồi xóa không bao giờ chuyển sang bài khác', () => {
  let a = live(1); const id = R.doneOf(a.s.items[1]!)[0]!.id; a = { ...a, s: { ...a.s, items: a.s.items.map((i) => ({ ...i, done: i.done.map((d) => ({ ...d, x: 1 })) })) }, last: null };
  const b = T.swapItem(a, 'b', DIP, GOAL, []); assert.deepEqual(b.s.items.filter((i) => i.done.length).map((i) => [i.ex, i.done[0]!.id]), [['lsit', id]]); assert.equal(R.doneSets(b.s), 0); assert.equal(R.allSets(b.s), 7); assert.equal(R.current(b).sets, 3);
});
test('Số hiệp hôm nay: ít nhất bằng số đã xong, về số cũ thì không còn là thay đổi, giữ đúng khi thay bài', () => {
  const a = live(2); assert.equal(T.setSets(a, 'b', 1).s.items[1]!.sets, 2); assert.equal(T.setSets(a, 'b', 99).s.items[1]!.sets, 20);
  const four = T.setSets(a, 'a', 4); assert.deepEqual(changed(four), ['WPU: 2 thành 4 hiệp']); assert.deepEqual(changed(T.setSets(four, 'a', 2)), []);
  const s = T.swapItem(live(1), 'b', DIP, GOAL, []), more = T.setSets(s, R.current(s).id, 4); assert.deepEqual(changed(more), ['Thay LSIT bằng Ring Dips, lưu 4 hiệp']); assert.deepEqual(changed(T.setSets(more, R.current(s).id, 2)), ['Thay LSIT bằng Ring Dips, lưu 3 hiệp']);
});
test('Bỏ qua, thêm bài, đổi thứ tự', () => {
  let a = live(); a = T.skipItem(a, 'b', true, []); assert.equal(a.cur, 'c'); assert.deepEqual(changed(a), []); a = T.skipItem(T.skipItem(a, 'c', true, []), 'a', true, []); assert.equal(R.nextItem(a.s, a.cur, 'after'), null); assert.equal(R.allSets(a.s), 7);
  const add = T.addItem(live(), DIP, GOAL); assert.equal(R.allSets(add.s), 10); assert.deepEqual(changed(add), ['Thêm Ring Dips, 3 hiệp']); assert.equal(mine(add).items[3]!.sec, 'Thêm hôm nay');
  const s = T.swapItem(live(1), 'b', DIP, GOAL, []), up = T.moveItem(s, R.current(s).id, 0, []); assert.deepEqual(list(up), ['lsit 1/1 đóng', 'ring 0/2', 'wpu 0/2', 'hang 0/2']); assert.equal(up.s.items.find((i) => i.ex === 'ring')!.sec, 'A'); assert.deepEqual(up.s.items.map((i) => i.n).sort(), [0, 1, 2, 3]);
  assert.deepEqual(changed(T.moveItem(live(), 'c', 0, [])), ['Đổi thứ tự bài']); assert.equal(T.moveItem(live(), 'c', 3, []).s.items.length, 3);
});
test('Mục tiêu của bài thay: theo lần gần nhất tập bài đó, chưa có thì mặc định và mức tạ nhỏ nhất', () => {
  const e = { ...look('wpu'), lo: 8, hi: 12 }; assert.deepEqual(T.goalOf(e, [], [3, 8]), { lo: 8, hi: 12, kg: 3, band: 0 }); assert.deepEqual(T.goalOf(e, [], []), { lo: 8, hi: 12, kg: 0, band: 0 });
  const h = past('a', 'u1', [['wpu', [set(0, 7, { kg: 8 })]]]); assert.equal(T.goalOf(e, [h], [3]).kg, 8); assert.equal(T.goalOf(e, [h], [3]).lo, h.s.items[0]!.lo);
});
test('QC-02 ở S06: khoảng ngược thì đầu kia đổi theo, nghỉ từ 0 bỏ cả khoảng', () => {
  const i = I('a', 'wpu', 4, 6, 8, { kg: 8 }), x = (f: P.Box, v: number) => { const r = P.setBox(i, f, v); return [r.sets, r.lo, r.hi, r.kg, r.r1, r.r2]; };
  assert.deepEqual(x('lo', 10), [4, 10, 10, 8, 90, 120]); assert.deepEqual(x('hi', 5), [4, 5, 5, 8, 90, 120]); assert.deepEqual(x('r1', 150), [4, 6, 8, 8, 150, 150]); assert.deepEqual(x('r1', 0), [4, 6, 8, 8, 0, 0]); assert.deepEqual(x('kg', 400), [4, 6, 8, 300, 90, 120]); assert.deepEqual(x('sets', 0), [1, 6, 8, 8, 90, 120]);
  assert.deepEqual([P.setBox({ ...i, r1: 0, r2: 0 }, 'r2', 60)].map((r) => [r.r1, r.r2]), [[60, 60]]);
});
test('S06: tách nhóm, đổi tên nhóm, kéo sang nhóm khác, nhân bản, chữ lạ', () => {
  const l = U().items; assert.deepEqual(P.split(l, 2).map((i) => i.sec), ['A', 'B', 'Nhóm mới']); assert.deepEqual(P.split(P.split(l, 2).slice(1), 1).map((i) => i.sec), ['B', 'Nhóm mới 2']);
  assert.deepEqual(P.renameGroup(l, P.groupAt(l, 1), 'C').map((i) => i.sec), ['A', 'C', 'C']); assert.deepEqual(T.shift(l, 2, 0).map((i) => i.id + i.sec), ['cA', 'aA', 'bB']);
  const c = P.copyPlan({ ...U(), name: 'x'.repeat(40) }); assert.equal(c.name.length, 40); assert.ok(c.name.endsWith(' bản sao')); assert.ok(c.items.every((i) => !['a', 'b', 'c'].includes(i.id))); assert.equal(P.clean(' a\u0000\uD800 '), 'a');
});
test('So hai bản plan: mỗi thay đổi một dòng, và câu trong H01', () => {
  const o = U(), n = { ...o, name: 'Kéo', items: [{ ...o.items[0]!, sets: 5, lo: 5, hi: 5, kg: 10, r1: 0, r2: 0 }, { ...o.items[1]!, band: 10 }] }, d = P.diffPlan(o, n, find);
  assert.deepEqual(d, ['WPU: 2 thành 5 hiệp', 'WPU: 6–8 thành 5 rep', 'WPU: 8 kg thành 10 kg', 'WPU: nghỉ 90–120 thành không đặt', 'LSIT: không dây thành dây 10 kg', 'Bỏ HANG', 'Đổi tên thành Kéo']); assert.ok(P.sentence(d).endsWith('; bỏ HANG; đổi tên thành Kéo')); assert.ok(P.sentence(d).startsWith('WPU: 2'));
  assert.equal(P.samePlan(o, { ...o, by: 'máy tính', made: 9, dev: 'x' }), true); assert.deepEqual(P.diffPlan(o, { ...o, items: P.renameGroup(o.items, ['b', 'c'], 'Kéo') }, find), ['Đổi nhóm B thành Kéo']);
});

// ---------- G7-3, review vòng 1
const PULL: Exercise = { ...look('wpu'), id: 'pull', name: 'Pull up normal', calc: ['rep', false, 'không'] };
/** Tuyến from của mọi mục: không trỏ vào chính nó, không vòng lại. */
const straight = (a: Live) => { for (const i of a.s.items) { const seen = new Set([i.id]); let f = i.from; while (f) { assert.ok(!seen.has(f), `from vòng ở ${i.ex}`); seen.add(f); f = a.s.items.find((x) => x.id === f)?.from; } } };
test('G7-3-01: thay bài qua lại rồi Hoàn tác, hai đường trong báo cáo, và buổi dở đã lưu từ v1.0', () => {
  const to = (a: Live, e: Exercise) => T.swapItem(a, R.current(a).id, e, GOAL, []), log = (a: Live) => rep(a, 7, T0);
  const one = to(log(to(log(to(live(), DIP)), look('lsit'))), PULL); straight(one); assert.equal(R.allSets(one.s), 7);
  const u = R.undo(one, []); straight(u); assert.deepEqual(list(u), ['wpu 0/2', 'ring 1/1 đóng', 'pull 0/2', 'hang 0/2']); assert.equal(R.allSets(u.s), 7); assert.equal(R.current(u).ex, 'pull');
  const mid = R.undo(to(log(to(live(), DIP)), look('lsit')), []); straight(mid); assert.deepEqual(list(mid), ['wpu 0/2', 'lsit 0/3', 'hang 0/2']);
  const two = R.undo(to(log(mid), PULL), []); straight(two); assert.deepEqual(list(two), ['wpu 0/2', 'pull 0/3', 'hang 0/2']); assert.equal(R.allSets(two.s), 7);
  // v1.0 đã ghi xuống máy: Ring Dips và L-Sit Dips trỏ vào nhau, hoặc một mục trỏ vào chính nó.
  const ring = one.s.items.find((i) => i.ex === 'ring')!, old = { ...one, s: { ...one.s, items: one.s.items.map((i) => (i === ring ? { ...i, from: 'b' } : i)) } }, back = R.undo(old, []);
  assert.deepEqual(list(back), ['wpu 0/2', 'ring 1/1 đóng', 'pull 0/2', 'hang 0/2']); straight(back);
  const last = to(log(mid), PULL), self = { ...last, s: { ...last.s, items: last.s.items.map((i) => (i.ex === 'lsit' ? { ...i, from: i.id } : i)) } }, fine = R.undo(self, []); assert.deepEqual(list(fine), ['wpu 0/2', 'pull 0/3', 'hang 0/2']); straight(fine);
});
test('G7-3-01: 3.000 buổi ngẫu nhiên, thay, ghi, hoàn tác, đổi chỗ, bỏ qua: không treo, không mất hiệp', () => {
  let seed = 7; const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); }, E = [DIP, PULL, look('lsit'), look('wpu'), look('hang')];
  for (let g = 0; g < 3000; g++) {
    let a = live(), want = 7, n = 0;
    for (let k = 0; k < 14; k++) {
      const open = R.inOrder(a.s).filter((i) => !i.closed), c = R.current(a), op = rnd(6);
      if (op < 2 && a.phase === 'work' && !c.closed && !R.full(c)) { a = rep(a, 5, T0 + k); n++; } else if (op === 2) a = R.goOn(a, [], null);
      else if (op === 3) { const i = open[rnd(open.length)]!; a = T.swapItem(a, i.id, E[rnd(E.length)]!, GOAL, []); } else if (op === 4 && a.last) { a = R.undo(a, []); n--; }
      else if (op === 5) { const i = open[rnd(open.length)]!; a = rnd(2) ? T.moveItem(a, i.id, rnd(open.length), []) : T.skipItem(a, i.id, !!rnd(2), []); }
      straight(a); assert.equal(R.allSets(a.s), want); assert.equal(R.doneSets(a.s), n); assert.equal(new Set(a.s.items.map((i) => i.id)).size, a.s.items.length); assert.ok(a.s.items.some((i) => i.id === a.cur));
    }
  }
});
test('G7-3-02: đưa bài về chỗ cũ thì trả lại nhóm cũ, hôm nay và khi soạn', () => {
  const up = T.moveItem(live(), 'b', 0, []), down = T.moveItem(up, 'b', 1, []); assert.equal(up.s.items.find((i) => i.id === 'b')!.sec, 'A'); assert.deepEqual(changed(down), []);
  // Về thứ tự cũ bằng cách đưa bài kia đi, và khi hai bài đều đã đi xa.
  assert.deepEqual(changed(T.moveItem(up, 'a', 0, [])), []); assert.deepEqual(changed(T.moveItem(T.moveItem(live(), 'a', 2, []), 'a', 0, [])), []);
  const add = T.addItem(live(), DIP, GOAL), id = add.s.items.at(-1)!.id, there = T.moveItem(T.moveItem(add, id, 0, []), id, 3, []); assert.equal(there.s.items.find((i) => i.id === id)!.sec, 'Thêm hôm nay'); assert.deepEqual(changed(there), changed(add));
  const l = [I('x', 'wpu', 3, 6, 8, { sec: 'Khởi động' }), I('y', 'lsit', 3, 6, 8, { sec: 'Kéo' }), I('z', 'hang', 3, 6, 8, { sec: 'Kéo' })], secs = (m: { items: PlanItem[] }) => m.items.map((i) => i.id + i.sec);
  const a = P.move(l, {}, 0, 1), b = P.move(a.items, a.trail, 1, 2); assert.deepEqual(secs(a), ['yKéo', 'xKéo', 'zKéo']);
  const c = P.move(b.items, b.trail, 2, 1), d = P.move(c.items, c.trail, 1, 0); assert.deepEqual(secs(c), secs(a)); assert.deepEqual(secs(d), secs({ items: l }));
});
test('G7-3-04: Giữ cả hai không bao giờ ra khoảng ngược, không còn bài thì biết là trống', () => {
  const p = (o: Partial<PlanItem>) => plan(I('a', 'wpu', 3, 6, 8, o)), got = (m: Partial<PlanItem>, t: Partial<PlanItem>) => { const i = P.both(p({}), p(m), p(t)).items[0]!; return [i.lo, i.hi, i.r1, i.r2]; };
  assert.deepEqual(got({ lo: 8 }, { lo: 5, hi: 6 }), [8, 8, 90, 120]); assert.deepEqual(got({ hi: 6, lo: 5 }, { lo: 8 }), [5, 6, 90, 120]); assert.deepEqual(got({ hi: 6 }, { lo: 8 }), [6, 6, 90, 120]);
  assert.deepEqual(got({ r1: 120 }, { r2: 90 }), [6, 8, 120, 120]); assert.deepEqual(got({ r1: 0, r2: 0 }, { r2: 150 }), [6, 8, 0, 0]); assert.deepEqual(got({ r2: 150 }, { r1: 0, r2: 0 }), [6, 8, 150, 150]); assert.deepEqual(got({ kg: 5 }, { sets: 4 }), [6, 8, 90, 120]);
  assert.equal(P.both(U(), { ...U(), items: U().items.slice(0, 1) }, { ...U(), items: U().items.slice(1) }).items.length, 0);
});
test('G7-3, điểm P3: số hiệp lưu sau khi thay về, và số điền sẵn khi đổi thứ tự một bài hai mục', () => {
  const r = T.swapItem(live(1), 'b', DIP, GOAL, []), five = T.swapItem(T.setSets(r, R.current(r).id, 4), R.current(r).id, look('lsit'), GOAL, []); assert.deepEqual(list(five)[1], 'lsit 1/5'); assert.deepEqual(changed(five), ['LSIT: 3 thành 5 hiệp']);
  const four = T.setSets(live(1), 'b', 4), again = ((x: Live) => T.swapItem(x, x.cur, look('lsit'), GOAL, []))(T.swapItem(four, 'b', DIP, GOAL, [])); assert.deepEqual(list(again)[1], 'lsit 1/4'); assert.deepEqual(changed(again), ['LSIT: 3 thành 4 hiệp']);
  const H = [past('a', 'u1', [['wpu', [set(0, 7, { kg: 8 })]], ['wpu', [set(0, 11, { kg: 3 })]]])], a = R.goOn(rep(R.startSession('u1', plan(I('m', 'wpu', 1, 6, 8), I('n', 'wpu', 1, 6, 8)), look, H, T0), 7, T0), H, null);
  assert.equal(a.draft.r, 11); assert.equal(T.moveItem(a, 'n', 0, H).draft.r, 7); assert.equal(T.moveItem({ ...a, draft: { ...a.draft, r: 9 } }, 'n', 0, H).draft.r, 9);
});
test('G7-3-03: khôi phục ở máy này, máy kia sửa ô khác hoặc gửi lại bản cũ: chữ đã bỏ không quay lại', () => {
  const all = (v: string | null, ed: number) => Object.fromEntries(['cue1', 'cue2', 'errors', 'care', 'prime', 'setup', 'motion', 'feel'].map((k) => [k, { v, ed }])), old = { f: { cue1: { v: 'Câu của tôi', ed: 5 } } }, back = { f: all(null, 9) }, S2 = (a: object, b: object, da = false, db = false) => settle('override', { data: a, deleted: da }, { data: b, deleted: db });
  for (const r of [S2(back, old), S2(old, back)]) { assert.equal(r.deleted, false); assert.equal(r.data.f.cue1.v, null); }
  const other = { f: { cue1: { v: 'Câu của tôi', ed: 5 }, care: { v: 'Khuỷu mở nhẹ', ed: 7 }, feel: { v: 'Xô', ed: 12 } } }; for (const r of [S2(back, other), S2(other, back)]) { assert.equal(r.deleted, false); assert.deepEqual([r.data.f.cue1.v, r.data.f.care.v, r.data.f.feel.v], [null, null, 'Xô']); }
});

import { progress, missed } from '../src/history.ts';

test('G7-3-05: chuyển ba mục liền nhau, không chia đôi nhóm', () => {
  const base = plan(...['A','A','A','A','B','B','C','C'].map((sec,n) => I(String(n), 'wpu', 2, 1, 2, { sec })));
  let a = R.startSession('p', base, look, [], T0);
  for (const n of [3,2,1]) for (const j of [1,2]) a = T.moveItem(a, String(n), n+j, []);
  assert.equal(T.toPlan(a).items.map(i => i.sec).join(''), 'ABBBBBCC');
  let seed = 17;
  const next = () => (seed = seed * 16807 % 2147483647) % 8;
  for (let k = 0; k < 3000; k++) {
    a = T.moveItem(a, String(next()), next(), []);
    const groups = T.toPlan(a).items.map(i => i.sec).filter((v,n,l) => v !== l[n-1]);
    assert.equal(groups.length, new Set(groups).size);
  }
});
test('QC-07: cộng hai bên, đạt từng bên khi giảm dây, gộp mục và bỏ hiệp xóa', () => {
  const prev = past('x','p',[['apu',[set(0,5,{l:5,band:30}),set(1,5,{l:4,band:10}),set(2,6,{l:5,band:10})]]]);
  const s = past('y','p',[['apu',[set(0,5,{l:0,band:10}),set(1,5,{l:7,band:10})]],['apu',[set(0,9,{x:1}),set(1,5,{l:5})]]]).s;
  assert.deepEqual(progress(s,[prev]).rows.map(x => x.lines), [['Hiệp 3 dùng dây nhẹ hơn 10 kg','Hiệp 2 hơn 3 rep']]);
  s.items[1]!.lo = 6;
  assert.deepEqual(progress(s,[prev]).rows[0]!.lines, ['Hiệp 2 hơn 3 rep']);
});
test('QC-07: ưu tiên plan, hiệp dư chỉ xét kỷ lục, không bịa kỷ lục ở mức mới', () => {
  const prev = [past('x','q',[['wpu',[set(0,10,{kg:8})]]]),past('y','p',[['wpu',[set(0,6,{kg:8})]]])];
  const s = past('z','p',[['wpu',[set(0,7,{kg:8}), set(1,11,{kg:8}),set(2,12,{kg:5})]]]).s;
  assert.deepEqual(progress(s,prev).rows[0]!.lines, ['Hiệp 1 hơn 1 rep']);
  s.items[0]!.done[0]!.r = 5;
  assert.deepEqual(progress(s,prev).rows[0]!.lines, ['Tốt nhất với 8 kg: 11 rep']);
});
test('QC-07: cộng giây của các hiệp tăng. Hay bỏ chỉ xét mười buổi, tối đa ba bài', () => {
  const p = past('x','p',[['hang',[set(0,10),set(1,20)]],['wpu',[]],['plank',[]],['lsit',[]],['apu',[]]]);
  const s = past('y','p',[['hang',[set(0,12),set(1,24)]]]).s;
  assert.deepEqual(progress(s,[p]).rows[0]!.lines, ['Lâu hơn 6 giây ở 2 hiệp']);
  assert.deepEqual(missed(Array(13).fill(p)).map(x => x.skipped), [10,10,10]);
});

test('G7-4-02: S03 trả hiệp cho bài thay trước khi chốt, S10 chỉ sửa kết quả', () => {
  for (const n of [1,2]) {
    const a = T.swapItem(live(n), 'b', DIP, GOAL, []);
    const ended = R.finish(a, T0);
    const back = R.undo(R.reopen(a, ended), []);
    assert.equal(R.allSets(back.s),7);
    const again = R.finish(back,T0+1);
    assert.equal(R.allSets(again),7);
    assert.equal(R.allSets({ ...again, items: again.items.filter(i => i.fin === again.fin) }),7);
    const closed = ended.items.find(i=>i.closed)!;
    closed.done[0]!.x++;
    assert.equal(R.allSets(ended),7);
    assert.equal(R.doneSets(ended),n-1);
  }
});

test('G7-4-06: con trỏ hiệp cuối cũ không được khôi phục hiệp đã xóa', () => {
  const first = rep(R.startSession('u1', plan(I('a','wpu',2,6,8)), look, [], T0), 7, T0);
  const a = rep(R.goOn(first, [], null), 11, T0 + S);
  const saved = structuredClone(R.finish(a, T0 + 2*S));
  saved.items[0]!.done[1]!.x = 1;
  const live = R.reopen(a, saved);
  assert.equal(live.last, null);
  assert.equal(live.phase, 'work');
  const stale = { ...live, last: a.last };
  assert.deepEqual(R.undo(stale, []), stale);
  assert.equal(R.doneSets(stale.s), 1);
});

test('F-007: a retained empty item from an older finish is not a concurrent edit', () => {
  const end = R.finish(live(1), T0);
  const extra = { ...end.items[0]!, id: 'old', fin: end.fin - 1, done: [] };
  const saved = { ...end, items: [extra, ...end.items] };
  assert.ok(R.matchesFinish(end, saved));
  assert.ok(!R.matchesFinish(end, { ...saved, end: T0 + 1 }));
  assert.ok(!R.matchesFinish(end, { ...saved, items: [{ ...extra, fin: end.fin }, ...end.items] }));
  for (const x of [0,1,2]) {
    const item = { ...extra, done: [set(0, 9, { x })] };
    assert.ok(!R.matchesFinish(end, { ...saved, items: [item, ...end.items] }));
  }
});
test('F-007: merging a hidden item can retain its old frame, but not change any tombstone', () => {
  const a = live(1), end = R.finish(a,T0);
  const swapped = T.swapItem(R.undo(R.reopen(a,end), []), 'b', DIP, GOAL, []);
  const next = R.finish(swapped,T0+1);
  const merged = settle('session', { data: next }, { data: end }).data as Session;
  assert.notDeepEqual(next, merged);
  assert.ok(R.matchesFinish(next,merged));
  const hidden = merged.items.find(i => i.id === 'b')!;
  hidden.done[0]!.x += 2;
  assert.ok(!R.matchesFinish(next,merged));
});
test('F-007: same finish count still requires checking the saved frame on restore', () => {
  const a = T.swapItem(live(1), 'b', DIP, GOAL, []), end = R.finish(a, T0);
  const saved = R.finish(R.undo(R.reopen(a,end), []), T0+1);
  const restore = structuredClone(saved);
  restore.items.find(i => i.ex === 'lsit')!.done[0]!.x++;
  const joint = settle('session', { data: restore }, { data: saved }).data;
  assert.equal(R.holds(saved, joint), false);
  assert.equal(R.holds(restore, joint), true);
});

/** Đếm tay, không dùng hàm của sản phẩm: [đã ghi, tổng] của buổi đã kết thúc, như S10 hiện. */
const tally = (s: Session) => s.items.reduce(([d, t], i) => { const n = i.done.filter((x) => x.x % 2 === 0).length, on = i.fin === s.fin; return on || n ? [d! + n, t! + (i.closed && !on ? n : i.sets)] : [d!, t!]; }, [0, 0]);
test('G7-4-13: hiệp của mục đã đóng hoặc đã ẩn đổi ở nơi khác thì không trộn, mục đang mở thì trộn', () => {
  const a = R.record(T.swapItem(live(1), 'b', DIP, GOAL, []), { r: 5, kg: 0, band: 0 }, T0), one = R.finish(a, T0), back = R.reopen(a, one), two = R.finish(back, T0 + 1);
  assert.deepEqual(tally(one), [2, 7]);
  const at = (ex: string, f: (x: SetLog) => void) => { const s = structuredClone(one); f(s.items.find((i) => i.ex === ex)!.done[0]!); return s; }, join = (s: Session) => settle('session', { data: two }, { data: s }).data as Session;
  const gone = join(at('lsit', (x) => { x.x = 1; })); assert.deepEqual(tally(gone), [1, 7]); assert.equal(R.holds(two, gone), true); assert.equal(R.adopt(back, gone), null);
  assert.equal(R.holds(gone, R.reopen(back, gone).s), false); assert.equal(R.holds(one, back.s), true);
  const fix = R.adopt(back, join(at('lsit', (x) => { x.r = 9; x.ed++; })))!; assert.equal(fix.s.items.find((i) => i.ex === 'lsit')!.done[0]!.r, 9); assert.equal(R.allSets(fix.s), 7);
  const less = R.adopt(back, join(at('ring', (x) => { x.x = 1; })))!; assert.equal(R.doneSets(less.s), 1); assert.equal(R.allSets(less.s), 7); assert.equal(less.last, null);
  // Hoàn tác ở S03 đã trả suất cho bài thay, nơi khác xóa rồi khôi phục đúng hiệp đó.
  const b = T.swapItem(live(1), 'b', DIP, GOAL, []), end = R.finish(b, T0), undone = R.finish(R.undo(R.reopen(b, end), []), T0 + 1), twice = structuredClone(end); twice.items.find((i) => i.ex === 'lsit')!.done[0]!.x = 2;
  const extra = settle('session', { data: undone }, { data: twice }).data as Session; assert.deepEqual(tally(undone), [0, 7]); assert.deepEqual(tally(extra), [1, 8]); assert.equal(R.holds(undone, extra), false); assert.equal(R.adopt(R.reopen(R.undo(R.reopen(b, end), []), undone), extra), null);
  // Hoàn tác hiệp cuối của bài đang mở rồi ghi hiệp khác cho đủ. Khôi phục hiệp cũ thì thành 4/3.
  const c = live(3), full = R.finish(c, T0), other = R.finish(rep(R.undo(R.reopen(c, full), []), 9, T0 + 2), T0 + 3), old = structuredClone(full); old.items.find((i) => i.ex === 'lsit')!.done[2]!.x = 2;
  const over = settle('session', { data: other }, { data: old }).data as Session; assert.deepEqual(tally(over), [4, 7]); assert.equal(R.holds(other, over), false); assert.equal(R.adopt(R.reopen(c, other), over), null);
});
test('G7-4-13: 4.000 lần hai cửa sổ sửa ngẫu nhiên, đã trộn thì mọi màn hình cùng một số, không thì chặn', () => {
  let seed = 413; const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); }, seen = { ok: 0, stop: 0, mixed: 0, halt: 0 };
  const step = (a: Live, k: number): Live => {
    const open = R.open(a.s).filter((i) => !R.full(i)); const i = open[rnd(Math.max(1, open.length))];
    switch (rnd(6)) {
      case 0: case 1: case 2: return i ? R.record(R.openItem(a, i.id, []), { r: 1 + rnd(9), kg: 0, band: 0 }, T0 + k) : a;
      case 3: return R.undo(a, []);
      case 4: return i ? T.swapItem(a, i.id, [DIP, PULL, look('lsit')][rnd(3)]!, GOAL, []) : a;
      default: return i ? T.setSets(a, i.id, 1 + rnd(4)) : a;
    }
  };
  for (let n = 0; n < 4000; n++) {
    let a = live(rnd(3)); for (let k = 2 + rnd(8); k > 0; k--) a = step(a, k); if (!R.doneSets(a.s)) continue;
    const base = R.finish(a, T0 + 100); a = R.reopen(a, base); assert.equal(R.holds(base, a.s), true); if (rnd(2)) a = R.undo(a, []);
    for (let k = rnd(4); k > 0; k--) a = step(a, 200 + k);
    const mine = R.finish(a, T0 + 300); assert.equal(R.holds(mine, settle('session', { data: mine }, { data: base }).data), true, 'một cửa sổ thì không bao giờ bị chặn');
    // Mở lại lần hai khi chưa ghi được, tập thêm. Cửa sổ kia sửa bản cũ: 0 chỉ đổi số, 1 chỉ xóa ở mục còn mở, 2 gì cũng có.
    const from = R.reopen(a, mine); a = from; for (let k = rnd(3); k > 0; k--) a = step(a, 400 + k);
    const mode = [0, 1, 2, 2, 2, 2][rnd(6)]!, theirs = structuredClone(base), openNow = new Set(a.s.items.filter((i) => !i.closed && from.s.items.some((x) => x.id === i.id && !x.closed)).map((i) => i.id));
    for (const i of theirs.items) for (const x of i.done) { if (x.x % 2 || rnd(2)) continue; if (mode === 0 || (mode === 2 && !rnd(3))) { x.r = 50 + rnd(9); x.ed = T0 + 500; } else if (mode === 2 || openNow.has(i.id)) x.x += 1 + (mode === 2 ? rnd(2) : 0); }
    const dead = new Set(mine.items.flatMap((i) => i.done.filter((x) => x.x % 2).map((x) => x.id))); if (mode === 2 && rnd(2)) for (const i of theirs.items) for (const x of i.done) if (dead.has(x.id)) x.x = 2;
    const joint = settle('session', { data: mine }, { data: theirs }).data as Session, safe = R.holds(mine, joint), [done, all] = tally(joint);
    if (!safe) { seen.halt++; assert.equal(mode, 2); continue; }
    assert.equal(all, tally(mine)[1]); assert.ok(done! <= all!);
    const next = R.adopt(a, joint); if (!next) { seen.stop++; assert.equal(mode, 2); continue; }
    seen.ok++; if (mode === 2) seen.mixed++;
    const final = settle('session', { data: R.finish(next, T0 + 600) }, { data: joint }).data as Session;
    assert.equal(R.allSets(next.s), R.allSets(a.s)); assert.deepEqual(tally(final), [R.doneSets(next.s), R.allSets(next.s)]); assert.ok(R.doneSets(next.s) <= R.allSets(next.s));
    for (const i of a.s.items) for (const x of i.done) assert.ok(final.items.find((j) => j.id === i.id)!.done.some((y) => y.id === x.id));
  }
  for (const [k, v] of Object.entries(seen)) assert.ok(v >= 100, `${k} ${v}`);
});
test('G7-4-15: mở lại là phép ngược của kết thúc, giữ cả mục chỉ còn dấu xóa', () => {
  const b = T.swapItem(live(1), 'b', DIP, GOAL, []), one = R.finish(b, T0), undone = R.undo(R.reopen(b, one), []), two = R.finish(undone, T0 + 1), back = R.reopen(undone, two), three = R.finish(back, T0 + 2);
  const dead = (s: Session) => s.items.flatMap((i) => i.done.filter((x) => x.x % 2).map((x) => [i.ex, x.id, x.x]));
  assert.equal(dead(two).length, 1); assert.deepEqual(dead(back.s), dead(two)); assert.deepEqual(dead(three), dead(two)); assert.deepEqual(back.s.items.map((i) => i.id), undone.s.items.map((i) => i.id));
  assert.deepEqual(tally(three), [0, 7]); assert.deepEqual(tally(settle('session', { data: three }, { data: one }).data as Session), [0, 7]);
  // Mục chưa đóng mà đã rời khung chỉ tới từ nơi khác, như tệp sao lưu, và kho đã có. Đưa vào buổi thì nó thành một bài phải tập.
  const other = structuredClone(two); other.items.push({ ...structuredClone(other.items[0]!), id: 'ngoài', fin: two.fin - 1, closed: undefined, done: [{ id: 'cũ', n: 0, r: 5, kg: 0, band: 0, at: T0, ed: T0, x: 1 }] });
  assert.equal(R.reopen(undone, other).s.items.some((i) => i.id === 'ngoài'), false); assert.equal(R.allSets(R.reopen(undone, other).s), 7);
});
test('G7-4-15: 4.000 buổi ngẫu nhiên một cửa sổ, kết thúc nhiều lần rồi mới ghi được, không bao giờ bị chặn', () => {
  let seed = 415; const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); }, seen = { late: 0, dead: 0, again: 0 };
  const step = (a: Live, k: number): Live => {
    const open = R.open(a.s), i = open[rnd(open.length)]!;
    switch (rnd(9)) {
      case 0: case 1: case 2: return R.full(i) ? a : R.record(R.openItem(a, i.id, []), { r: 1 + rnd(9), kg: 0, band: 0 }, T0 + k);
      case 3: case 4: return R.undo(a, []);
      case 5: case 6: return T.swapItem(a, i.id, [DIP, PULL, look('lsit')][rnd(3)]!, GOAL, []);
      case 7: return T.moveItem(a, i.id, rnd(open.length), []);
      default: return rnd(2) ? T.setSets(a, i.id, 1 + rnd(4)) : T.skipItem(a, i.id, true, []);
    }
  };
  const sets = (s: Session) => s.items.flatMap((i) => i.done.filter((x) => x.x % 2 === 0).map((x) => [i.ex, x.id, x.r].join())).sort();
  for (let n = 0; n < 4000; n++) {
    let a = live(rnd(3)), k = 0; for (let m = 2 + rnd(8); m > 0; m--) a = step(a, ++k); if (!R.doneSets(a.s)) continue;
    let end = R.finish(a, T0 + ++k), store = end, missed = 0;
    for (let round = 2 + rnd(3); round > 0; round--) {
      a = R.reopen(a, end); assert.equal(R.holds(end, a.s), true);
      // Có chỗ ngay lúc mở lại: bản đang chờ vào kho, buổi đang tập nhận kết quả trộn.
      if (!rnd(4)) { const joint = settle('session', { data: end }, { data: store }).data as Session; assert.equal(R.holds(end, joint), true); const next = R.adopt(a, joint); assert.ok(next); assert.deepEqual(sets(next.s), sets(a.s)); store = joint; missed = 0; seen.again++; }
      if (rnd(2)) a = R.undo(a, []); for (let m = rnd(5); m > 0; m--) a = step(a, ++k);
      if (!R.doneSets(a.s)) break; end = R.finish(a, T0 + ++k); missed++;
    }
    if (!R.doneSets(a.s)) continue;
    const joint = settle('session', { data: end }, { data: store }).data as Session;
    assert.equal(R.holds(end, joint), true, `buổi ${n} tự chặn`); assert.deepEqual(sets(joint), sets(a.s)); assert.deepEqual(tally(joint), [R.doneSets(a.s), R.allSets(a.s)]);
    if (missed > 1) { seen.late++; if (store.items.some((i) => i.done.some((x) => x.x % 2 === 0 && !sets(joint).some((y) => y.includes(x.id))))) seen.dead++; }
  }
  for (const [k, v] of Object.entries(seen)) assert.ok(v >= 300, `${k} ${v}`);
});

test('G7-2-08, G7-2-09: mọi bài, cả vòng: cổ tay không gập quá, người không chạm xà, tay không rời dụng cụ', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js');
  // Bài chống tay trên sàn hoặc xà kép thì bàn tay vuông với cẳng tay là đúng, nên chỉ xét bài treo và bài cầm tạ.
  for (const [id, m] of Object.entries(MOVES)) {
    if (!m.bar && !m.dumbbells && !id.includes('cat')) continue; const end = m.keys.length - 1;
    for (let n = 0; n <= end * 8; n++) {
      const p = at(id, n / 8), t = `${id}, mốc ${n / 8}`; for (const w of p.wrist) assert.ok(w < 50, `${t}: cổ tay gập ${w.toFixed(0)} độ`);
      assert.ok(p.gap > 0.003, `${t}: cách xà ${(p.gap * 1000).toFixed(0)} mm`); for (const v of p.miss) assert.ok(v < 0.02, `${t}: tay rời dụng cụ ${(v * 1000).toFixed(0)} mm`);
    }
  }
  for (const id of ['weighted-pull-up', 'archer-pull-up']) { const p = at(id, MOVES[id]!.keys.length - 1); assert.ok(p.chin > 2.25, `${id}: nhãn ghi cằm qua xà mà cằm ở ${p.chin}`); }
});

test('G7-6: người không lọt vào chính mình: hai tay tách nhau, đùi không chìm vào bụng khi lộn, nách không kéo thành màng', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js');
  for (const [id, m] of Object.entries(MOVES)) for (let n = 0; n <= (m.keys.length - 1) * 4; n++) { const { hand_L: l, hand_R: r } = at(id, n / 4).joint; assert.ok(l!.distanceTo(r!) > 0.16, `${id}, mốc ${n / 4}: hai cổ tay cách nhau ${(l!.distanceTo(r!) * 1000).toFixed(0)} mm`); }
  // Ở mốc 12 gối ép sát ngực để chân luồn dưới xà, da hai bên được phép ép vào nhau nhiều nhất. Trước khi sửa là 40 đến 50% gần suốt vòng.
  for (const [x, max] of [[4, 10], [8, 15], [10, 22], [12, 35], [16, 12]] as const) { at('skin-the-cat', x); const s = at.sunk(/^thigh/); assert.ok(s < max, `Skin The Cat, mốc ${x}: ${s.toFixed(0)}% da đùi chìm vào thân`); }
  // Giữa cánh tay trên, da không được thòng xa trục xương. Trước khi sửa là hơn 10 cm.
  const p = at('dang-vai', 4).joint, P = at.points(), a = p.arm_L!, u = p.ulna_L!.clone().sub(a), len = u.length(), v = a.clone(); u.normalize(); let most = 0;
  for (let i = 0; i < P.length; i += 3) { v.fromArray(P, i).sub(a); const t = v.dot(u); const off = v.addScaledVector(u, -t).length(); if (t > len * 0.4 && t < len * 0.7 && off < 0.25) most = Math.max(most, off); } assert.ok(most > 0.03 && most < 0.07, `da cách trục cánh tay ${(most * 1000).toFixed(0)} mm`);
});

test('G7-6: cẳng tay giữ bề dày khi úp bàn tay, tay kéo của Archer không lún vào ngực', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js');
  /** Da quanh một khúc cẳng tay (0 là khuỷu, 1 là cổ tay) cách tâm của khúc đó trung bình bao nhiêu mét. */
  const thick = (id: string, x: number, s: string, part: number) => { const j = at(id, x).joint, P = at.points(), a = j[`ulna_${s}`]!, u = j[`hand_${s}`]!.clone().sub(a), len = u.length(), mid = a.clone().set(0, 0, 0), ring: (typeof a)[] = []; u.normalize(); at.main.forEach((b, i) => { if (!new RegExp(`^(ulna|radius\\d?)_${s}$`).test(b)) return; const v = a.clone().fromArray(P, i * 3).sub(a), t = v.dot(u); if (Math.abs(t / len - part) < 0.05) { v.addScaledVector(u, -t); ring.push(v); mid.add(v); } }); mid.divideScalar(ring.length); return ring.reduce((n, v) => n + v.distanceTo(mid), 0) / ring.length; };
  const PARTS = [0.3, 0.5, 0.7, 0.85], rest = PARTS.map((p) => thick('stand', 0, 'L', p)); for (const r of rest) assert.ok(r > 0.02, `lúc đứng ${rest}`);
  for (const [id, m] of Object.entries(MOVES)) for (let n = 0; n < m.keys.length; n++) for (const s of ['L', 'R']) PARTS.forEach((p, k) => { const r = thick(id, n, s, p) / rest[k]!; assert.ok(r > 0.8, `${id}, mốc ${n}, tay ${s}, khúc ${p}: cẳng tay còn ${(r * 100).toFixed(0)}% bề dày`); });
  const end = MOVES['archer-pull-up']!.keys.length - 1; for (let x = end - 3; x <= end; x += 0.5) { at('archer-pull-up', x); const s = at.sunk(/^(ulna|radius\d?)_L$/); assert.ok(s < 8, `Archer, mốc ${x}: ${s.toFixed(0)}% cẳng tay trong ngực`); }
});

test('G7-6: da cẳng tay không lật giữa hai khung hình khi bàn tay úp quá nửa vòng', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js');
  for (const [id, m] of Object.entries(MOVES)) { const end = m.keys.length - 1, skin = at.main.flatMap((b, i) => (/^(ulna|radius)/.test(b) && i % 5 === 0 ? [i] : [])); let was: number[] | null = null, old: Record<string, { distanceTo(v: unknown): number }> = {}; for (let n = 0; n <= end * 50; n++) { const now = at(id, n / 50).joint, P = Array.from(at.points()), move = was ? Math.max(...['L', 'R'].flatMap((s) => [`ulna_${s}`, `hand_${s}`]).map((j) => old[j]!.distanceTo(now[j]!))) : 0; old = now; if (was) for (const i of skin) { const d = Math.hypot(P[i * 3]! - was[i * 3]!, P[i * 3 + 1]! - was[i * 3 + 1]!, P[i * 3 + 2]! - was[i * 3 + 2]!); assert.ok(d < move * 1.5 + 0.012, `${id}, mốc ${n / 50}: da cẳng tay nhảy ${(d * 1000).toFixed(0)} mm, khớp chỉ đi ${(move * 1000).toFixed(0)} mm`); } was = P; } }
});

test('G7-6: chia cẳng tay chỉ đổi trọng số của cẳng tay, hai tay xoay đối xứng theo chiều úp', async () => {
  const at = await body(), fore = /^(ulna|radius\d?)_/, now = at.weights();
  at.raw.forEach((old, i) => { for (const n of new Set([...Object.keys(old), ...Object.keys(now[i]!)])) if (!fore.test(n)) assert.ok(Math.abs((old[n] ?? 0) - (now[i]![n] ?? 0)) < 0.01, `đỉnh ${i}, ${n}: ${old[n]} thành ${now[i]![n]}`); });
  at('ring-triceps-extension', 1); const turn = (n: string) => { const q = at.mesh.skeleton.bones.find((b) => b.name === n)!.quaternion; return [q.x, q.y, q.z, q.w]; };
  for (const k of ['1', '2', '3']) { const [l, r] = [turn(`radius${k}_L`), turn(`radius${k}_R`)]; [l[0]! - r[0]!, l[1]! + r[1]!, l[2]! + r[2]!, l[3]! - r[3]!].forEach((d) => assert.ok(Math.abs(d) < 0.01, `xương ${k}: ${l} và ${r}`)); }
});

test('G7-6: dựng lại sân khấu trên cùng mô hình thì da và số xương không đổi', async () => {
  const at = await body(), { bodyRig } = await import('../src/three/forearm.ts'), { MOVES } = await import('../src/three/moves.js'), pose = MOVES['ring-triceps-extension']!.keys[1]!;
  at('ring-triceps-extension', 1); const before = Array.from(at.points()), bones = at.mesh.skeleton.bones.length, again = bodyRig(at.mesh); assert.equal(at.mesh.skeleton.bones.length, bones);
  again.apply(pose); at.mesh.updateMatrixWorld(true); at.mesh.skeleton.update(); const now = at.points(); for (let i = 0; i < before.length; i++) assert.ok(Math.abs(before[i]! - now[i]!) < 1e-4, `đỉnh ${i}`);
});

test('G7-6: nhịp đều, không khựng rồi vọt giữa một giai đoạn, không khớp nào vung quá nhanh', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js');
  for (const [id, m] of Object.entries(MOVES)) for (const [i, [name, sec]] of m.phases.entries()) {
    const [a, b] = m.track[i]!, pace: number[] = []; let was: ReturnType<typeof at>['joint'] | undefined;
    for (let n = 0; n <= 80; n++) { const u = n / 80, now = at(id, a + (b - a) * (m.swing ? 0.5 - 0.5 * Math.cos(u * Math.PI * 2) : u * u * (3 - 2 * u))).joint; if (was) { const v = (Math.max(...JOINTS.map((j) => now[j]!.distanceTo(was![j]!))) * 80) / sec, w = (n - 0.5) / 80; assert.ok(v < 3, `${id}, ${name}: ${v.toFixed(1)} m/s`); pace.push(v / (6 * w * (1 - w))); } was = now; }
    if (m.swing) continue; const mid = pace.slice(8, 72); // đã chia cho nhịp nhanh chậm tự nhiên ở đầu và cuối giai đoạn
    for (let n = 1; n < mid.length - 1; n++) { const side = Math.min(Math.max(...mid.slice(0, n)), Math.max(...mid.slice(n + 1))); assert.ok(side < 0.4 || mid[n]! > side * 0.45, `${id}, ${name}: khựng còn ${((100 * mid[n]!) / side).toFixed(0)}%`); }
  }
});

test('CR-03 điểm 3: mọi cơ mà một bài nêu đều có chỗ tô thấy được, tô đúng phần cơ thể', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js');
  for (const [id, m] of Object.entries(MOVES)) for (const n of [...m.prime, ...m.assist]) {
    const on = at.painted(n); assert.ok(on.length > 20, `${id}: ${n} chỉ có ${on.length} đỉnh`);
    const hand = on.filter((b) => /^(hand|mc|[pmd]\d)/.test(b)).length, arm = on.filter((b) => /^(arm|ulna|radius)/.test(b)).length;
    assert.ok(hand < 10, `${n}: tô ${hand} đỉnh ở bàn tay`); if (/^(latissimus|rhomboid|teres_major|rectus_abdominis|serratus)/.test(n)) assert.ok(arm < on.length * 0.2, `${n}: tô ${arm} trên ${on.length} đỉnh ở cánh tay`);
  }
  assert.ok(at.painted('rectus_abdominis').length > 600, 'bụng phải là cả dải cơ, không phải một vệt');
});

test('G7-6: xoay vai, dang vai, đẩy vai và Skin The Cat đúng với lời ghi', async () => {
  const at = await body(), { MOVES } = await import('../src/three/moves.js'), all = (id: string) => Array.from({ length: (MOVES[id]!.keys.length - 1) * 8 + 1 }, (_, n) => at(id, n / 8));
  for (const p of all('xoay-vai')) for (const [k, s, g] of [[0, '_L', 1], [1, '_R', -1]] as const) { const a = p.joint[`arm${s}`]!, u = p.joint[`ulna${s}`]!; assert.ok(Math.abs(p.elbow[k]! - 90) < 8, `khuỷu ${p.elbow[k]}`); assert.ok(Math.abs((u.x - a.x) * g) < 0.05, 'khuỷu sát thân'); }
  const first = at('xoay-vai', 0).joint; assert.ok(first.hand_L!.x < first.ulna_L!.x && at('xoay-vai', 4).joint.hand_L!.x > 0.4, 'cẳng tay xoay từ trước bụng ra ngoài');
  const up = all('dang-vai'); for (const p of up) for (const e of p.elbow) assert.ok(e > 150 && e <= 180, `dang: khuỷu ${e}`); const top = up.at(-1)!.joint; assert.ok(Math.abs(top.hand_L!.y - top.arm_L!.y) < 0.08, 'nâng tới ngang vai'); for (const p of up) assert.ok(p.joint.hand_L!.y < p.joint.arm_L!.y + 0.03, 'không cao hơn vai');
  const press = all('day-vai'), low = press[0]!.joint; assert.ok(Math.abs(low.hand_L!.y - low.arm_L!.y) < 0.12, `tạ ngang vai ${low.hand_L!.y - low.arm_L!.y}`); for (const e of press.at(-1)!.elbow) assert.ok(e > 160, `đẩy: khuỷu ${e}`); for (const p of press) assert.ok(Math.abs(p.foot) < 0.01 && Math.abs(p.hip - press[0]!.hip) < 0.01, `ngồi yên, chân trên sàn ${p.foot}`);
  for (const id of ['skin-the-cat', 'ring-skin-the-cat']) {
    const c = all(id); for (const p of c) for (const e of p.elbow) assert.ok(e > 160, `${id}: khuỷu ${e}`); assert.ok(c[0]!.hip < c[0]!.shoulder && c[0]!.skull.y > c[0]!.hip, 'bắt đầu từ treo');
    assert.ok(c.some((p) => p.hip > p.shoulder + 0.3), 'lộn qua giữa hai tay'); for (const p of c) for (const b of ['foot_L', 'foot_R', 'leg_L', 'leg_R']) if (Math.abs(p.joint[b]!.z) < 0.12) assert.ok(p.joint[b]!.y < 2.25, `${id}: chân phải luồn dưới tay nắm, không đi qua phía trên`); const end = c.at(-1)!.joint; assert.ok(end.arm_L!.z > end.hand_L!.z && end.thigh_L!.z < end.hand_L!.z, `cuối vòng người ở sau tay ${end.arm_L!.z} ${end.thigh_L!.z}`);
  }
});
