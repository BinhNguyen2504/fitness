// Đo một bài trên da và khung xương thật, cả giữa các mốc. node tools/pose/check.mjs <mã động tác ...>, để trống là mọi bài.
// HỎNG là lỗi chắc chắn, thoát mã 1. XEM là chỗ phải nhìn hình rồi tự quyết.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { JOINTS, MOVES, PARTS, ROOT, T, at, barGap, between, elbow, keyAt, kitProbe, knee, lowest, painted, pose, skin, sunk, wrist } from './body.mjs';
const all = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(MOVES).filter((k) => k !== 'stand');
// Nhiều bài thì mỗi bài một tiến trình, chạy song song theo số nhân máy.
if (all.length > 1) { const queue = [...all], one = async () => { while (queue.length) { const id = queue.shift(), code = await new Promise((ok) => { let text = ''; const c = spawn(process.execPath, [import.meta.filename, id]); c.stdout.on('data', (d) => { text += d; }); c.stderr.on('data', (d) => { text += d; }); c.on('close', (n) => { process.stdout.write(text); ok(n); }); }); if (code) process.exitCode = 1; } }; await Promise.all(Array.from({ length: Math.max(1, os.availableParallelism() - 1) }, one)); process.exit(); }
const ids = all, mm = (v) => `${(v * 1000).toFixed(0)} mm`; let failed = 0;
const ARM = { hand: 3, pole: 3, fingers: 3, palm: 3, shoulder: 3, curl: 1 }, LEG = { hip: 3, knee: 1, point: 1, foot: 3, pole: 3, out: 1, pitch: 1, toes: 1 };
/** Các trường rig.js hiểu, kèm số giá trị. Tên khác bị rig.js bỏ qua mà không báo. */
const KNOWN = { pelvis: 3, tilt: 3, lumbar: 3, thoracic: 3, neck: 3, arms: ARM, armL: ARM, armR: ARM, legs: LEG, legL: LEG, legR: LEG };
/** Khoảng góc mà người thường tới được, tính bằng độ. Ngoài khoảng là gõ nhầm dấu hoặc nhầm trường. */
const RANGE = { 'lumbar.0': [-35, 65], 'lumbar.1': [-25, 25], 'lumbar.2': [-35, 35], 'thoracic.0': [-35, 50], 'thoracic.1': [-45, 45], 'thoracic.2': [-35, 35], 'neck.0': [-70, 65], 'neck.1': [-80, 80], 'neck.2': [-50, 50], 'hip.0': [-35, 140], 'hip.1': [-35, 65], 'hip.2': [-55, 55], knee: [-3, 160], point: [-35, 70], toes: [-80, 50] };
/** Lỗi gõ trong một mốc: số hỏng, tên lạ, thiếu số, góc không thể có. */
function typos(o, known, at = '') {
  return Object.entries(o).flatMap(([k, v]) => { const want = known[k], name = at + k; if (want === undefined) return [`${name}: rig.js không có trường này`]; if (typeof want === 'object') return typos(v, want, `${name}.`);
    const list = want === 1 ? [v] : v; if (!Array.isArray(list) || list.length !== want || !list.every(Number.isFinite)) return [`${name}: cần ${want} số`]; return list.flatMap((n, c) => { const r = RANGE[want === 1 ? k : `${k}.${c}`]; return r && (n < r[0] || n > r[1]) ? [`${name} là ${n}, ngoài khoảng ${r.join(' đến ')}`] : []; }); });
}
/** Các trường có giá trị mặc định khác nhau giữa hai mốc thì mix nhảy thẳng sang giá trị mới. */
const fields = (o, at = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? fields(v, `${at}${k}.`) : [at + k])).sort().join();
for (const id of ids) {
  const m = MOVES[id], bad = [], look = []; if (!m) { console.log(`${id}: không có trong moves.js`); failed++; continue; } const end = m.keys.length - 1, held = m.bar || m.rings || m.dumbbells;
  // Khung sai thì đo tiếp không có nghĩa.
  if (end < 1) bad.push(`cần ít nhất 2 mốc, đang có ${end + 1}`); if (m.phases.length !== m.track.length) bad.push(`phases có ${m.phases.length} giai đoạn, track có ${m.track.length}`);
  for (const [n, k] of m.keys.entries()) { bad.push(...typos(k, KNOWN).map((s) => `mốc ${n}, ${s}`)); for (const f of ['pelvis', 'arms', 'legs']) if (!k[f]) bad.push(`mốc ${n} thiếu ${f}`); for (const f of ['hand', 'pole', 'fingers', 'palm']) if (k.arms && !k.arms[f]) bad.push(`mốc ${n} thiếu arms.${f}`); }
  for (const [n, [a, b]] of m.track.entries()) { if (Math.max(a, b) > end) bad.push(`track ${n} tới mốc ${Math.max(a, b)}, chỉ có mốc 0 đến ${end}`); const next = m.track[(n + 1) % m.track.length]; if (!m.swing && m.track.length > 1 && b !== next[0]) bad.push(`track ${n} dừng ở mốc ${b}, giai đoạn sau bắt đầu ở mốc ${next[0]}`); }
  if (bad.length) { console.log(`\n${id}: HỎNG, chưa đo`); for (const s of bad) console.log(`  HỎNG  ${s}`); failed++; continue; }
  const unused = m.keys.flatMap((_, k) => (m.track.some(([a, b]) => k >= Math.min(a, b) && k <= Math.max(a, b)) ? [] : [k])); if (unused.length) bad.push(`track không đi tới mốc ${unused.join(', ')}`);
  if (new Set(m.keys.map((k) => fields(k))).size > 1) bad.push('các mốc không ghi cùng bộ trường');
  const worst = (o, v, x, less = true) => { if (o.v === undefined || (less ? v < o.v : v > o.v)) { o.v = v; o.x = x; } }, W = {}, R = {}; for (const k of ['bar', 'hands', 'floor', 'air', 'miss', 'foot', 'wrist', ...Object.keys(PARTS)]) W[k] = {}; const span = (k, v) => { R[k] = [Math.min(R[k]?.[0] ?? v, v), Math.max(R[k]?.[1] ?? v, v)]; };
  // Bước đo theo quãng đường: giữa hai lần đo không khớp nào đi quá 1 cm, nên chân vung qua xà không lọt lưới. Ít nhất 8 lần mỗi đoạn.
  const steps = []; for (let k = 0; k < end; k++) { let road = 0, was; for (let n = 0; n <= 16; n++) { pose(between(m.keys, k + n / 16)); const now = JOINTS.map((j) => at(j)); if (was) road += Math.max(...now.map((p, j) => p.distanceTo(was[j]))); was = now; } const count = Math.max(8, Math.ceil(road / 0.01)); for (let n = 0; n < count; n++) steps.push(k + n / count); } steps.push(end);
  const probe = kitProbe(m), K = Object.fromEntries(probe.names.map((n) => [n, {}])), free = { L: 0, R: 0, both: 0 }, slide = {}, side = (s, k) => (s === 'L' ? 1 : -1) * k, name = { L: 'trái', R: 'phải' }; let since = 1, seen = 1;
  const track = (k, v) => { const l = (slide[k] ??= [v.clone(), v.clone()]); l[0].min(v); l[1].max(v); };
  for (const [n, at8] of steps.entries()) {
    const x = +at8.toFixed(3), p = between(m.keys, at8), i = skin(p), before = free.L + free.R; worst(W.miss, Math.max(i.L.miss, i.R.miss), x, false); worst(W.wrist, Math.max(wrist('L'), wrist('R')), x, false); worst(W.hands, at('hand_L').distanceTo(at('hand_R')), x);
    for (const s of ['L', 'R']) {
      span('khuỷu', elbow(s)); span('gối', knee(s)); const arm = { ...p.arms, ...p[`arm${s}`] }, leg = { ...p.legs, ...p[`leg${s}`] }, hold = new T.Vector3(side(s, arm.hand[0]), arm.hand[1], arm.hand[2]);
      if (leg.foot) worst(W.foot, at(`foot_${s}`).distanceTo(new T.Vector3(side(s, leg.foot[0]), leg.foot[1], leg.foot[2])), x, false);
      // Tay phải nằm trên thanh xà, không chỉ với tới arms.hand.
      if (m.bar || m.bars) { const off = m.bar ? Math.hypot(hold.y - m.bar, hold.z) : Math.hypot(Math.abs(hold.x) - 0.28, hold.y - m.bars); if (off > 0.02) free[s]++; else track(`tay ${name[s]}`, hold); }
      if (m.floor && !m.dumbbells && hold.y < 0.12) track(`tay ${name[s]}`, hold); if (m.floor && at(`toes_${s}`).y < 0.12) track(`mũi chân ${name[s]}`, at(`toes_${s}`));
    }
    if (free.L + free.R - before === 2) free.both++;
    if (m.bar) { const g = barGap(m.bar); worst(W.bar, g.d, `${x} (${g.name})`); } if (m.floor) { const l = lowest(); worst(W.floor, l.y, `${x} (${l.name})`); worst(W.air, l.y, x, false); }
    // Phần chậm: dụng cụ 8 lần, thân người 4 lần mỗi đoạn mốc.
    if (n === 0 || n === steps.length - 1 || Math.floor(at8 * 8) !== Math.floor(seen * 8)) { seen = at8; for (const [k, v] of Object.entries(probe(p))) worst(K[k], v, x, false); }
    if (n === 0 || n === steps.length - 1 || Math.floor(at8 * 4) !== Math.floor(since * 4)) { since = at8; for (const [k, re] of Object.entries(PARTS)) worst(W[k], sunk(re), x, false);}
  }
  // Tốc độ thật của khớp nhanh nhất, theo đúng nhịp của ứng dụng. Giữa một giai đoạn mà chậm hẳn rồi nhanh lại là các mốc cách nhau không đều.
  const total = m.phases.reduce((a, p) => a + p[1], 0), stalls = []; let t0 = 0, top = 0, topAt = 0;
  for (const [name, sec] of m.phases) { const v = []; let was; for (let n = 0; n <= 80; n++) { const f = (t0 + (sec * n) / 80.001) / total; pose(between(m.keys, keyAt(m, f))); const now = JOINTS.map((j) => at(j)); if (was) { const s = Math.max(...now.map((p, k) => p.distanceTo(was[k]))) / (sec / 80); v.push(s); if (s > top) { top = s; topAt = f; } } was = now; }
    // Chia cho độ nhanh chậm tự nhiên ở đầu và cuối giai đoạn, còn lại là nhịp do các mốc gây ra.
    const r = m.swing ? [] : v.map((s, n) => { const u = (n + 0.5) / 80; return s / (6 * u * (1 - u)); }).slice(8, 72); let dip; for (let n = 1; n < r.length - 1; n++) { const side = Math.min(Math.max(...r.slice(0, n)), Math.max(...r.slice(n + 1))); if (side > 0.4 && r[n] < side * 0.45 && (!dip || r[n] / side < dip.q)) dip = { q: r[n] / side, n: n + 8 }; }
    if (dip) stalls.push(`nhịp khựng trong “${name}” ở ${((t0 + (sec * dip.n) / 80) / total).toFixed(3)} vòng, còn ${(dip.q * 100).toFixed(0)}% so với hai bên`); t0 += sec; }
  const say = (to, when, text) => { if (when) to.push(text); };
  say(bad, W.miss.v > 0.02, `tay không với tới arms.hand, thiếu ${mm(W.miss.v)} ở mốc ${W.miss.x}`); say(bad, W.foot.v > 0.02, `chân không với tới legs.foot, thiếu ${mm(W.foot.v ?? 0)} ở mốc ${W.foot.x}`);
  if (m.bar || m.bars) for (const s of ['L', 'R']) say(look, free[s] && !free.both, `tay ${name[s]} rời xà ở ${free[s]} trong ${steps.length} lần đo`);
  say(bad, free.both, `không tay nào nằm trên xà ở ${free.both} trong ${steps.length} lần đo`);
  for (const [k, [a, b]] of Object.entries(slide)) say(look, a.distanceTo(b) > 0.02, `${k} trượt ${mm(a.distanceTo(b))}`);
  say(bad, held && W.wrist.v > 50, `cổ tay gập ${W.wrist.v.toFixed(0)} độ ở mốc ${W.wrist.x}`); say(bad, W.hands.v < 0.16, `hai cổ tay cách nhau ${mm(W.hands.v)} ở mốc ${W.hands.x}`);
  if (m.bar) { say(bad, W.bar.v < 0.003, `cách xà ${mm(W.bar.v)} ở mốc ${W.bar.x}`); say(look, W.bar.v >= 0.003 && W.bar.v < 0.012, `sát xà ${mm(W.bar.v)} ở mốc ${W.bar.x}`); } if (m.floor) { say(bad, W.floor.v < -0.015, `lún sàn ${mm(-W.floor.v)} ở mốc ${W.floor.x}`); say(W.floor.v > 0.05 ? bad : look, W.floor.v > 0.015, `cả vòng không chạm sàn, hở ${mm(W.floor.v)}`); say(look, W.floor.v <= 0.015 && W.air.v > 0.03, `rời sàn ${mm(W.air.v)} ở mốc ${W.air.x}`); }
  say(bad, top > 4, `khớp giật ${top.toFixed(1)} m/s ở ${topAt.toFixed(3)}`); say(look, top > 2 && top <= 4, `nhanh ${top.toFixed(1)} m/s ở ${topAt.toFixed(3)} vòng`); look.push(...stalls); for (const k of Object.keys(PARTS)) { say(bad, W[k].v > 35, `${k} chìm ${W[k].v.toFixed(0)}% vào phần khác ở mốc ${W[k].x}`); say(look, W[k].v > 12 && W[k].v <= 35, `${k} ép ${W[k].v.toFixed(0)}% vào phần khác ở mốc ${W[k].x}`); }
  for (const [k, o] of Object.entries(K)) { if (k === 'hai tạ') { say(bad, o.v > 0, `hai tạ lồng vào nhau ở mốc ${o.x}`); continue; } const chain = k === 'dây tạ', limit = chain ? 15 : 2; say(chain || o.v <= limit ? look : bad, o.v > (chain ? limit : 0), `${k} lún vào người, ${o.v?.toFixed(1)}% mặt của nó ở mốc ${o.x}`); }
  for (const n of [...m.prime, ...m.assist]) { const on = painted(n); say(bad, on.length <= 20, `cơ ${n}: chỉ ${on.length} đỉnh được tô`); } for (const c of m.care) { try { at(c); } catch { bad.push(`khớp ${c} không có trong khung xương`); } }
  // Nối vào ứng dụng
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), lib = fs.readdirSync(path.join(ROOT, 'src/exercises')).map((f) => JSON.parse(read(`src/exercises/${f}`))).filter((e) => e.move === id);
  say(bad, !read('src/three/stage.ts').match(/const STILL[^;]*/)[0].includes(`'${id}'`), 'thiếu tư thế chính trong STILL của stage.ts'); const pics = read('tools/images.mjs'); say(bad, !pics.includes(`['${id}', '`), 'thiếu ảnh lớn trong tools/images.mjs'); say(bad, !pics.includes(`thumb('${id}', '`), 'thiếu ảnh nhỏ (thumb) trong tools/images.mjs'); say(bad, !lib.length, 'chưa bài nào trong src/exercises trỏ tới');
  for (const e of lib) for (const k of ['pic', 'still']) say(bad, !e[k] || !fs.existsSync(path.join(ROOT, `src/assets/img/${e[k]}.webp`)), `${e.id}: thiếu ảnh ${k}`);
  console.log(`\n${id}: ${m.keys.length} mốc. ${bad.length ? 'HỎNG' : 'ĐẠT'}${m.bar ? `, cách xà ${mm(W.bar.v)}` : ''}, cổ tay ${W.wrist.v.toFixed(0)}°, khuỷu ${R['khuỷu'].map((v) => v.toFixed(0)).join('–')}°, gối ${R['gối'].map((v) => v.toFixed(0)).join('–')}°, chìm ${Object.keys(PARTS).map((k) => `${k} ${W[k].v.toFixed(0)}%`).join(', ')}`);
  for (const t of bad) console.log(`  HỎNG  ${t}`); for (const t of look) console.log(`  XEM   ${t}`); failed += bad.length ? 1 : 0;
}
process.exitCode = failed ? 1 : 0;
