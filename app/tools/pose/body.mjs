// Khung xương và da thật của ứng dụng chạy trong Node, để giải và đo tư thế mà không cần trình duyệt.
// Mét và độ, y hướng lên, z hướng trước mặt, x dương là bên trái của người.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import * as T from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
/** APP=<thư mục app khác> để đo một bản khác, ví dụ bản trước khi sửa. */
export const ROOT = path.resolve(process.env.APP ?? path.join(import.meta.dirname, '../..'));
const from = (f) => import(pathToFileURL(path.join(ROOT, f)).href), { mix } = await from('src/three/rig.js'), { bodyRig } = await from('src/three/forearm.ts'); export const { MOVES } = await from('src/three/moves.js'); export { mix, T }; export const { buildKit } = await from('src/three/kit.ts');
const file = fs.readFileSync(path.join(ROOT, 'src/assets/body-skin.glb')), gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
let mesh; gltf.scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
const geo = mesh.geometry, tri = geo.index.array, sk = geo.attributes.skinIndex; export const rig = bodyRig(mesh), COUNT = sk.count;
/** Xương chính của từng đỉnh da. */
export const main = Array.from({ length: COUNT }, (_, i) => mesh.skeleton.bones[sk.getX(i)].name);
export const pick = (re) => main.flatMap((n, i) => (re.test(n) ? [i] : []));
export const PARTS = { 'đùi': /^thigh/, 'thân': /^(pelvis|[lt]\d+$|scapula|clav)/, 'ống chân': /^(leg|patella|foot|hallux|toes)/, 'đầu': /^(head|c\d$)/, 'tay': /^(arm|ulna|radius)/ };
/** Các khớp dùng để đo quãng đường và tốc độ. */
export const JOINTS = ['arm', 'ulna', 'hand', 'thigh', 'leg', 'foot'].flatMap((n) => [`${n}_L`, `${n}_R`]).concat('head');
const HAND = /^(hand|mc|[pmd]\d|ulna|radius)/, deg = (r) => (r * 180) / Math.PI;
/** Chỉ đặt khung xương. Nhanh, dùng khi giải. */
export const pose = (p) => { const info = rig.apply(p); gltf.scene.updateMatrixWorld(true); mesh.skeleton.update(); return info; };
export const at = (n) => rig.pos(n);
const angle = (a, b, c) => deg(at(a).sub(at(b)).angleTo(at(c).sub(at(b))));
export const elbow = (s) => angle(`arm_${s}`, `ulna_${s}`, `hand_${s}`), knee = (s) => angle(`thigh_${s}`, `leg_${s}`, `foot_${s}`);
export const wrist = (s) => deg(at(`hand_${s}`).sub(at(`ulna_${s}`)).angleTo(at(`p3_${s}`).sub(at(`hand_${s}`))));
/** Tư thế tại mốc x, x lẻ là giữa hai mốc. */
export const between = (keys, x) => { const k = Math.min(keys.length - 2, Math.max(0, Math.floor(x))); return mix(keys[k], keys[k + 1], x - k); };
/** Mốc x tại phần f của cả vòng, đúng nhịp như stage.ts. */
export function keyAt(m, f) { const all = m.phases.reduce((a, p) => a + p[1], 0); let i = 0, r = (f * all) % all; while (i < m.phases.length - 1 && r >= m.phases[i][1]) r -= m.phases[i++][1]; const u = Math.min(1, r / m.phases[i][1]), [a, b] = m.track[i]; return a + (b - a) * (m.swing ? 0.5 - 0.5 * Math.cos(u * Math.PI * 2) : u * u * (3 - 2 * u)); }

export const P = new Float64Array(COUNT * 3), N = new Float64Array(COUNT * 3);
/** Đặt tư thế và tính vị trí P, hướng ra ngoài N của mọi đỉnh da. */
export function skin(p) {
  const info = pose(p), v = new T.Vector3(); for (let i = 0; i < COUNT; i++) { mesh.getVertexPosition(i, v); mesh.localToWorld(v).toArray(P, i * 3); } N.fill(0); stale = true;
  for (let t = 0; t < tri.length; t += 3) { const [a, b, c] = [tri[t] * 3, tri[t + 1] * 3, tri[t + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; for (const k of [a, b, c]) { N[k] += uy * vz - uz * vy; N[k + 1] += uz * vx - ux * vz; N[k + 2] += ux * vy - uy * vx; } }
  return info;
}
const CELL = 0.02, SIDE = 200, grid = new Map(); let stale = true;
/** Số lớp da quấn quanh một điểm: 0 ngoài người, 1 trong người, 2 là hai phần lọt vào nhau. Bắn tia theo x, cộng trừ theo chiều mặt da bị cắt. Lưới ô theo y, z dựng một lần cho mỗi tư thế. */
export function layers(x, y, z) {
  if (stale) { stale = false; grid.clear(); for (let t = 0; t < tri.length; t += 3) { const ys = [0, 1, 2].map((k) => P[tri[t + k] * 3 + 1]), zs = [0, 1, 2].map((k) => P[tri[t + k] * 3 + 2]), y1 = Math.floor(Math.max(...ys) / CELL), z0 = Math.floor(Math.min(...zs) / CELL), z1 = Math.floor(Math.max(...zs) / CELL); for (let i = Math.floor(Math.min(...ys) / CELL); i <= y1; i++) for (let j = z0; j <= z1; j++) { const k = i * SIDE + j, l = grid.get(k); if (l) l.push(t); else grid.set(k, [t]); } } }
  let n = 0; for (const t of grid.get(Math.floor(y / CELL) * SIDE + Math.floor(z / CELL)) ?? []) {
    const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3, ay = P[a + 1] - y, az = P[a + 2] - z, by = P[b + 1] - y, bz = P[b + 2] - z, cy = P[c + 1] - y, cz = P[c + 2] - z, u = by * cz - bz * cy, v = cy * az - cz * ay, w = ay * bz - az * by, d = u + v + w;
    if (d === 0 || !((u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0))) continue; if ((u * P[a] + v * P[b] + w * P[c]) / d > x) n += Math.sign(d);
  } return n;
}
/** Phần trăm đỉnh của một phần chìm vào phần khác. Gọi sau skin(). */
export function sunk(re, take = 400) { const all = pick(re), step = Math.max(1, Math.floor(all.length / take)); let bad = 0, n = 0; for (let q = 0; q < all.length; q += step) { const i = all[q] * 3, l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; n++; if (layers(P[i] - (N[i] / l) * 0.003, P[i + 1] - (N[i + 1] / l) * 0.003, P[i + 2] - (N[i + 2] / l) * 0.003) > 1.5) bad++; } return (100 * bad) / n; }
/** Chỗ gần xà nhất, trừ hai tay, tính từ mặt xà. Xà nằm theo x ở độ cao y. Âm là xuyên vào xà. Gọi sau skin(). */
export function barGap(y, r = 0.015) { let d = 9, name = ''; for (let i = 0; i < COUNT; i++) { if (HAND.test(main[i]) || Math.abs(P[i * 3]) > 0.85) continue; const e = Math.hypot(P[i * 3 + 1] - y, P[i * 3 + 2]) - r; if (e < d) { d = e; name = main[i]; } } return { d, name }; }
/** Đỉnh thấp nhất của người. Gọi sau skin(). */
export function lowest() { let y = 9, name = ''; for (let i = 0; i < COUNT; i++) if (P[i * 3 + 1] < y) { y = P[i * 3 + 1]; name = main[i]; } return { y, name }; }
const names = Object.entries(mesh.userData.structures ?? geo.userData.structures);
/** Xương chính của các đỉnh được tô khi bài nêu một cơ. Rỗng là tên cơ sai hoặc không thấy từ ngoài. */
export const painted = (muscle) => { const ids = new Set(names.filter(([, n]) => n.startsWith(muscle)).map(([i]) => +i)), near = geo.attributes._structure, deep = geo.attributes._deep; return main.filter((_, i) => ids.has(near.getX(i)) || ids.has(deep.getX(i))); };
export const muscles = names.map(([, n]) => n);
/** Dụng cụ của một bài, đúng như ứng dụng vẽ. Trả về hàm đo phần trăm mặt của từng dụng cụ nằm trong người. Gọi sau skin(). Bỏ qua chỗ bàn tay nắm, cán tạ và đai quấn hông. */
export function kitProbe(m) {
  const kit = buildKit(m), list = [], [a, b, c, p] = [0, 1, 2, 3].map(() => new T.Vector3());
  kit.all.traverse((o) => { if (!o.isMesh || ['', 'cán tạ', 'đai'].includes(o.name)) return; const at = o.geometry.attributes.position, ix = o.geometry.index, pts = []; // rải điểm cách nhau không quá 1,5 cm trên mặt dụng cụ
    for (let t = 0; t < ix.count; t += 3) { [a, b, c].forEach((v, k) => v.fromBufferAttribute(at, ix.getX(t + k))); const n = Math.min(120, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.015) || 1); for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { const u = (i + 1 / 3) / n, v = (j + 1 / 3) / n; pts.push(new T.Vector3().addScaledVector(a, 1 - u - v).addScaledVector(b, u).addScaledVector(c, v)); } }
    const seen = new Set(), few = pts.filter((v) => { const k = v.toArray().map((n) => Math.round(n / 0.01)).join(); return seen.has(k) ? false : seen.add(k); }); list.push({ o, pts: few }); });
  const bells = list.filter((l) => l.o.name === 'tạ'), names = [...new Set(list.map((l) => l.o.name)), ...(bells.length ? ['hai tạ'] : [])];
  return Object.assign((pose) => { kit.follow(pose, rig.pos); kit.all.updateMatrixWorld(true); const hands = ['L', 'R'].map((s) => at(`hand_${s}`).lerp(at(`p3_${s}`), 0.86)), out = {};
    for (const { o, pts } of list) { let bad = 0, n = 0; for (const q of pts) { o.localToWorld(p.copy(q)); if (!o.name.startsWith('tạ') && hands.some((h) => h.distanceTo(p) < 0.12)) continue; n++; if (layers(p.x, p.y, p.z) > 0) bad++; } out[o.name] = Math.max(out[o.name] ?? 0, n ? (100 * bad) / n : 0); }
    // Hai quả tạ lồng vào nhau: điểm của quả này nằm trong hình trụ của quả kia.
    if (bells.length) { let most = 0; for (const u of bells) for (const w of bells) { if (u.o.parent === w.o.parent) continue; const { radiusTop: r, height: h } = w.o.geometry.parameters; let n = 0; for (const q of u.pts) { w.o.worldToLocal(u.o.localToWorld(p.copy(q))); if (Math.abs(p.y) < h / 2 && Math.hypot(p.x, p.z) < r) n++; } most = Math.max(most, (100 * n) / u.pts.length); } out['hai tạ'] = most; }
    return out; }, { names });
}
