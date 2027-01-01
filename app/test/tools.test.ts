// Công cụ dựng 3D (tools/pose): cấy lỗi vào một bản sao của moves.js, công cụ phải báo. Không đụng tới moves.js thật.
import assert from 'node:assert/strict'; import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import test from 'node:test';
const APP = path.resolve(import.meta.dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pose-')); test.after(() => fs.rmSync(dir, { recursive: true }));

/** Một ứng dụng giả: mọi thứ trỏ về bản thật, riêng moves.js là bản sao. */
function copy(name: string, moves: (text: string) => string) {
  const to = path.join(dir, name); fs.mkdirSync(path.join(to, 'src/three'), { recursive: true });
  for (const f of ['node_modules', 'tools', 'package.json']) fs.symlinkSync(path.join(APP, f), path.join(to, f)); for (const f of ['exercises', 'assets']) fs.symlinkSync(path.join(APP, 'src', f), path.join(to, 'src', f));
  for (const f of fs.readdirSync(path.join(APP, 'src/three'))) fs.copyFileSync(path.join(APP, 'src/three', f), path.join(to, 'src/three', f));
  const file = path.join(to, 'src/three/moves.js'); fs.writeFileSync(file, moves(fs.readFileSync(file, 'utf8'))); return { to, file };
}
const run = (app: string, args: string[]) => new Promise<{ code: number | null; text: string }>((ok) => { let text = ''; const c = spawn(process.execPath, args, { cwd: APP, env: { ...process.env, APP: app } }); for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { text += d; }); c.on('close', (code) => ok({ code, text })); });

const FAULTS: [name: string, id: string, edit: string, says: RegExp][] = [
  ['tay dưới xà 20 cm', 'passive-hang', 'for (const k of m.keys) { k.pelvis[1] -= .2; k.arms.hand[1] -= .2; }', /không tay nào nằm trên xà/],
  ['xà kép cao hơn tay', 'l-sit-dip', 'm.bars += .25;', /không tay nào nằm trên xà/],
  ['tạ trong đùi', 'dang-vai', 'for (const k of m.keys) k.arms.hand = [.11, .85, .03];', /tạ lún vào người/],
  ['ghế trong bụng', 'day-vai', 'm.seat = .75;', /ghế lún vào người/],
  ['track quên mốc mới', 'dang-vai', 'm.track = m.track.map((t) => t.map((k) => Math.min(k, 1)));', /track không đi tới mốc 2, 3, 4/],
  ['track ngắn hơn phases', 'dang-vai', 'm.track.pop();', /phases có \d giai đoạn, track có \d/],
  ['không có mốc', 'dang-vai', 'm.keys = [];', /cần ít nhất 2 mốc/],
  ['số hỏng', 'dang-vai', 'm.keys[1].arms.hand[0] = NaN;', /mốc 1, arms\.hand: cần 3 số/],
  ['gõ sai tên trường ở mọi mốc', 'dang-vai', 'for (const k of m.keys) { k.arms.sholder = k.arms.shoulder; delete k.arms.shoulder; }', /arms\.sholder: rig\.js không có/],
  ['gối gập ngược', 'dang-vai', 'for (const k of m.keys) { delete k.legs.foot; k.legs.hip = [0, 4, 0]; k.legs.knee = -60; }', /legs\.knee là -60/],
  ['cổ quay ra sau', 'dang-vai', 'for (const k of m.keys) k.neck = [0, 180, 0];', /neck là 180/],
  ['người lơ lửng', 'pike-push-up', 'for (const k of m.keys) { k.pelvis[1] += .3; k.arms.hand[1] += .3; k.legs.foot[1] += .3; }', /cả vòng không chạm sàn/],
  ['chân không với tới', 'pike-push-up', 'for (const k of m.keys) k.legs.foot[2] -= .4;', /chân không với tới legs\.foot/],
  ['hai tạ lồng vào nhau', 'dang-vai', 'for (const k of m.keys) { k.arms.hand = [.1, 1.2, .5]; k.arms.fingers = [0, 0, 1]; k.arms.palm = [0, -1, 0]; }', /hai tạ lồng vào nhau/],
  ['lần lượt từng tay đổi chỗ nắm thì không phải lỗi, chỉ cần nhìn', 'passive-hang', "const k = m.keys[0], off = (s) => ({ ...structuredClone(k), [s]: { ...k.arms, hand: [k.arms.hand[0], k.arms.hand[1] - .1, .1] } }), both = () => ({ ...structuredClone(k), armL: { ...k.arms }, armR: { ...k.arms } }); m.keys = [both(), { ...both(), armL: off('armL').armL }, both(), { ...both(), armR: off('armR').armR }, both()]; m.track = [[0, 4], [4, 0]]; m.phases = [['A', 8], ['B', 8]];", /ĐẠT[^]*tay trái rời xà[^]*tay phải rời xà/],
  ['mũi chân trượt', 'pike-push-up', 'm.keys.at(-1).legs.foot[2] -= .15;', /mũi chân trái trượt/],
  ['chân vung qua xà giữa hai mốc', 'passive-hang', "m.bar = .05; m.keys = m.keys.map((k, n) => ({ ...k, pelvis: [0, .95, 0], tilt: [0, 0, 0], arms: { ...k.arms, hand: [.3, .9, .3] }, legs: { hip: [n ? 100 : -35, 2, 0], knee: 2, point: 0 } }));", /cách xà -\d+ mm/],
];
test('G7-6: check.mjs báo đủ các lỗi được cấy, và bài không sửa thì đạt', async () => {
  const jobs = [...FAULTS, ['không sửa', 'dang-vai', '', /ĐẠT/] as (typeof FAULTS)[number]];
  const left = jobs.map((j, n) => ({ j, n })), one = async () => { for (let it = left.shift(); it; it = left.shift()) { const [name, id, edit, says] = it.j, { to } = copy(`loi${it.n}`, (t) => `${t}\n{ const m = MOVES['${id}'] = structuredClone(MOVES['${id}']); ${edit} }\n`); const r = await run(to, [path.join(APP, 'tools/pose/check.mjs'), id]); assert.match(r.text, says, `${name}:\n${r.text}`); if (!/trượt/.test(name)) assert.equal(r.code, edit && !/không phải lỗi/.test(name) ? 1 : 0, name); } };
  await Promise.all(Array.from({ length: Math.max(1, os.availableParallelism()) }, one));
});

test('G7-6: put() chỉ ghi bài được nêu, không chắc thì không ghi', async () => {
  const frame = (keys: string) => `  'bai-moi': {\n    name: 'Bài mới', phases: [['A', 1]],\n    keys: ${keys},\n    track: [[0, 1]],\n  },\n`, solve = JSON.stringify(path.join(APP, 'tools/pose/solve.mjs')), rest = "const rest = (M) => JSON.stringify(Object.entries(M).filter(([k]) => k !== 'bai-moi'));";
  await Promise.all([['rỗng', '[]'], ['một dòng', '[{ pelvis: [0, 1, 0] }, { pelvis: [0, 2, 0] }]'], ['nhiều dòng', '[\n      { pelvis: [0, 1, 0] },\n    ]'], ['tham chiếu', 'CHUNG']].map(async ([name, keys]) => {
    const { to, file } = copy(`put-${name}`, (t) => { const at = t.indexOf("  'day-vai': {"); assert.ok(at > 0); return `const CHUNG = [];\n${t.slice(0, at)}${frame(keys!)}${t.slice(at)}`; }), before = fs.readFileSync(file, 'utf8');
    const r = await run(to, ['--input-type=module', '-e', `import { put } from ${solve}; import { MOVES as A } from ${JSON.stringify(file)}; ${rest} put('bai-moi', [{ pelvis: [0, 1.5, 0] }, { pelvis: [0, 1.25, 0] }]); const { MOVES: B } = await import(${JSON.stringify(`${file}?lai`)}); console.log(rest(A) === rest(B), JSON.stringify(B['bai-moi'].keys), JSON.stringify(B['bai-moi'].track));`]);
    if (name === 'tham chiếu') { assert.equal(r.code, 1); assert.match(r.text, /không ghi gì/); assert.equal(fs.readFileSync(file, 'utf8'), before); } else assert.equal(r.text.trim(), 'true [{"pelvis":[0,1.5,0]},{"pelvis":[0,1.25,0]}] [[0,1]]', name);
    const bad = await run(to, ['--input-type=module', '-e', `import { put } from ${solve}; put('bai-moi', [{ pelvis: [0, NaN, 0] }]);`]); assert.equal(bad.code, 1, 'số hỏng thì không ghi');
  }));
  // Bài dùng chung mốc và người đứng: trước đây báo đã ghi mà mốc không tới.
  const { to, file } = copy('put-dung-chung', (t) => t), before = fs.readFileSync(file, 'utf8');
  for (const id of ['ring-skin-the-cat', 'stand', 'khong-co']) { const r = await run(to, ['--input-type=module', '-e', `import { put } from ${solve}; put('${id}', [{ pelvis: [0, 1, 0] }, { pelvis: [0, 2, 0] }]);`]); assert.equal(r.code, 1, id); assert.match(r.text, /không ghi gì/, id); }
  assert.match((await run(to, ['--input-type=module', '-e', `import { put } from ${solve}; put('dang-vai', []);`])).text, /không ghi gì/); assert.equal(fs.readFileSync(file, 'utf8'), before);
});

test('G7-6: hai tay khác nhau (armR) thì tạ và vòng đi theo đúng từng tay', async () => {
  const [{ buildKit }, { MOVES }, T] = await Promise.all([import('../src/three/kit.ts'), import('../src/three/moves.js'), import('three')]), base = MOVES['dang-vai']!, pose = structuredClone(base.keys[0]!), zero = () => new T.Vector3();
  pose.arms.hand = [0.3, 0.8, 0.1]; pose.armR = { hand: [0.4, 1.4, 0.5] };
  for (const [what, move] of [['tạ', base], ['vòng', { ...base, dumbbells: false, rings: [0.3, 2.9, 0] as [number, number, number] }]] as const) {
    const kit = buildKit(move); kit.follow(pose, zero); const at = kit.all.children.filter((g) => g.children.some((o) => o.name === what)).map((g) => g.position.toArray().map((n) => +n.toFixed(3))).sort((a, b) => b[0]! - a[0]!); assert.deepEqual(at, [[0.3, 0.8, 0.1], [-0.4, 1.4, 0.5]], what); kit.dispose();
  }
});
