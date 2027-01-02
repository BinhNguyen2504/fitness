// Đo trên khung xương và lớp da thật của mô hình: tư thế, xuyên người, xuyên xà, nhịp, tô cơ. Chạy trong npm test.
// Tách khỏi rules.test.ts vì đo coverage của phần quy tắc không cần đếm từng tam giác của mô hình.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import type { Exercise } from '../src/types.ts';

test('3D: tệp chép từ spikes/3d-body còn nguyên, moves.js chỉ khác đúng những chỗ đã ghi', async () => {
  const at = (p: string) => new URL(p, import.meta.url), same = (a: string, b: string) => assert.ok(fs.readFileSync(at(a)).equals(fs.readFileSync(at(b))), a);
  same('../src/three/rig.js', '../../spikes/3d-body/src/rig.js');
  // Cơ thể có da thay cơ thể giải phẫu (CR-03) và không được nặng hơn.
  assert.ok(fs.statSync(at('../src/assets/body-skin.glb')).size < fs.statSync(at('../../spikes/3d-body/body-lite.glb')).size);
  const mine = (await import('../src/three/moves.js')).MOVES, old = (await import(at('../../spikes/3d-body/src/moves.js').href)).MOVES as typeof mine;
  // Khung nhìn: thấy đủ đầu ở Hít xà đeo tạ, đủ bàn chân ở Nhúng xà kép chữ L và Duỗi tay sau với vòng
  old['weighted-pull-up']!.view.y = 1.88; old['archer-pull-up']!.view.y = 1.88; Object.assign(old['l-sit-dip']!.view, { yaw: 32, dist: 3.8, wide: 1.18 }); Object.assign(old['ring-triceps-extension']!.view, { dist: 3.7, wide: 1.24 });
  old['passive-hang']!.view.yaw = 28; // nhìn từ trước mới thấy cẳng tay, cơ chính của bài
  // Nhãn: Nhúng xà kép chữ L không ghi độ sâu mà hình không có (G7-2-04), tư thế giữ nguyên
  old['l-sit-dip']!.phases[2]![0] = 'Điểm dừng';
  // Tư thế, các ca dưới đo trên khung xương thật. Chân (G7-2-03) và tay (G7-2-05) của Duỗi tay sau với vòng, hông của Nhúng xà kép chữ L, toàn bộ mốc của Chống đẩy chữ V ngược (G7-2-03) và hai bài kéo xà (G7-2-06, G7-2-08, G7-2-09)
  old['ring-triceps-extension']!.keys.forEach((k, n) => { (k.legs as { foot: number[] }).foot = [[.07, .176, -1.025], [.07, .182, -1.003]][n]!; k.arms = mine['ring-triceps-extension']!.keys[n]!.arms; });
  old['l-sit-dip']!.keys.forEach((k, n) => { (k.legs as { hip: number[] }).hip[0] = [90, 108][n]!; });
  for (const id of ['pike-push-up', 'archer-pull-up', 'weighted-pull-up']) { const { keys, track } = mine[id]!; Object.assign(old[id]!, { keys, track }); }
  // Bốn bài thêm ở G7-6, Lộn vai trên xà có cả xà và vòng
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

test('G7-2-03: Chống đẩy chữ V ngược trên khung xương thật. Tay thẳng ở đỉnh, đầu gần chạm sàn phía trước hai tay ở đáy, tay chân không trượt', async () => {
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

test('G7-2-04: Nhúng xà kép chữ L. Lưu ý ở S03, hướng dẫn ở S04 và nhãn 3D không ghi độ sâu mà hình không có, hình không bị hạ sâu thêm', async () => {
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

test('G7-2-05: Duỗi tay sau với vòng ghi “Khuỷu không loe ra”, nên cả vòng khuỷu hai bên nằm trong bề rộng vai và ở trước vai', async () => {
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

test('G7-2-06: Hít xà cung thủ ghi “Tay kia duỗi thẳng”, nên tay phải gần thẳng cả vòng, hai tay bám xà, chỉ tay trái kéo', async () => {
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

test('Nhúng xà kép chữ L ghi “Chân giữ ngang”, nên cổ chân ngang khớp hông cả vòng', async () => {
  const at = await body(), e = JSON.parse(fs.readFileSync(new URL('../src/exercises/lsit.json', import.meta.url), 'utf8')) as Exercise; assert.equal(e.cue![0], 'Chân giữ ngang');
  for (let n = 0; n <= 100; n++) { const j = at('l-sit-dip', n / 100).joint; for (const s of ['_L', '_R']) { const a = j[`thigh${s}`]!, b = j[`foot${s}`]!, v = (Math.atan2(a.y - b.y, b.z - a.z) * 180) / Math.PI; assert.ok(Math.abs(v) < 3, `điểm ${n}, ${s}: chân dốc ${v.toFixed(1)} độ`); } }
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
  for (const [x, max] of [[4, 10], [8, 15], [10, 22], [12, 35], [16, 12]] as const) { at('skin-the-cat', x); const s = at.sunk(/^thigh/); assert.ok(s < max, `Lộn vai trên xà, mốc ${x}: ${s.toFixed(0)}% da đùi chìm vào thân`); }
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

test('G7-6: xoay vai, dang vai, đẩy vai và Lộn vai trên xà đúng với lời ghi', async () => {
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
