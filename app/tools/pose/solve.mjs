// Đồ nghề để giải các mốc của một bài: nghĩ theo cổ tay, vai và góc khớp, rồi đổi ra các trường của moves.js.
import fs from 'node:fs'; import path from 'node:path'; import { JOINTS, ROOT, T, at, between, pose } from './body.mjs';
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), D = Math.PI / 180;
export const STAND = { pelvis: [0, 1.009, 0], legs: { hip: [0, 4, 0], knee: 2, point: 0 } };
export const upper = () => at('arm_L').distanceTo(at('ulna_L')), fore = () => at('ulna_L').distanceTo(at('hand_L'));
/** arms.hand là tâm dụng cụ trong lòng bàn tay, không phải cổ tay. Trả về hand để cổ tay nằm đúng ở wrist. */
export function gripFor(wrist, fingers, palm, curl = 78) {
  // Khoảng cách này không đổi theo chỗ đặt tay, nên thử vài chỗ trong tầm với rồi lấy chỗ tay tới được.
  let best; for (const c of [[0.2, 1.6, -0.03], [0.35, 1.35, 0.3], [0.45, 1.5, 0.1], [0.3, 1.2, 0.2], [0.35, 1.7, 0.2]]) for (const k of [0.5, 0.1]) { const hand = c.map((v, i) => v + fingers[i] * k), { miss } = pose({ ...STAND, arms: { hand, pole: [0.3, -0.5, -1], fingers, palm, curl, shoulder: [0, 0, 0] } }).L; if (!best || miss < best.miss) best = { miss, off: V(...hand).sub(at('hand_L')) }; if (best.miss < 5e-4) break; }
  if (best.miss > 0.003) throw new Error(`gripFor: không thử được hướng tay ${fingers}`); return wrist.clone().add(best.off).toArray();
}
/** Dời hông để vai trái nằm đúng chỗ muốn. Dùng cho bài treo: tính vai từ cổ tay và góc tay, người đi theo vai. */
export function shoulderAt(p, want, s = 'L') { for (let k = 0; k < 6; k++) { pose(p); const d = want.clone().sub(at(`arm_${s}`)); p.pelvis = p.pelvis.map((v, i) => v + d.getComponent(i)); if (d.length() < 1e-4) break; } return p; }
const finite = (n) => { if (!Number.isFinite(n)) throw new Error(`số hỏng trong tư thế: ${n}`); return +n.toFixed(3) || 0; };
export const round = (a) => (Array.isArray(a) ? a.map(round) : typeof a === 'number' ? finite(a) : a && typeof a === 'object' ? Object.fromEntries(Object.entries(a).map(([k, v]) => [k, round(v)])) : a);
/**
 * Dò ngẫu nhiên khi chỉnh tay không thỏa mọi điều kiện cùng lúc. rows: các hàng số (góc hoặc mét), step: bước dò của từng cột, 0 là giữ nguyên.
 * hold: chỉ số các hàng không đổi. cost(rows) càng nhỏ càng tốt, phải xét cả giữa các mốc. Chạy vài seed song song rồi chọn bằng mắt.
 */
export function search({ rows, step, hold = [], cost, seconds = 60, seed = 1 }) {
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296), free = rows.map((_, i) => i).filter((i) => !hold.includes(i)); let best = rows, low = cost(rows); const end = Date.now() + seconds * 1000;
  for (let n = 0; Date.now() < end; n++) { const i = free[Math.floor(rnd() * free.length)], scale = n % 3 ? 0.4 : 1, next = best.map((r, k) => (k === i ? r.map((v, c) => v + (rnd() < 0.5 ? (rnd() * 2 - 1) * step[c] * scale : 0)) : r)), c = cost(next); if (c < low) { low = c; best = next; } }
  return { rows: best, cost: low };
}
/** Chèn một hàng vào giữa hai hàng góc. Chia hàng góc trước rồi mới giải từng mốc thì tay thẳng vẫn thẳng. Chia các mốc đã giải thì vai đi theo dây cung và khuỷu co lại. */
export const halve = (rows) => rows.flatMap((r, k) => (k === rows.length - 1 ? [r] : [r, r.map((v, i) => (v + rows[k + 1][i]) / 2)]));
const WATCH = [...JOINTS, 'pelvis'];
/** Chia lại các mốc từ a đến b thành count đoạn có quãng đường bằng nhau, để nhịp không khựng. Đường đi bị bo ở mốc cũ: 8 đoạn chia lại thành 8 lệch khoảng 1 cm, chia ít đoạn hơn thì lệch nhiều hơn hẳn. Đo lại bằng check.mjs sau khi chia. */
export function even(keys, a, b, count) {
  const fine = Array.from({ length: (b - a) * 40 + 1 }, (_, n) => a + n / 40), road = [0]; let was;
  for (const x of fine) { pose(between(keys, x)); const now = WATCH.map((j) => at(j)); if (was) road.push(road.at(-1) + Math.max(...now.map((p, k) => p.distanceTo(was[k])))); was = now; }
  const mid = Array.from({ length: count + 1 }, (_, n) => { const want = (road.at(-1) * n) / count; let i = road.findIndex((v) => v >= want - 1e-9); if (i < 1) i = 1; const u = (want - road[i - 1]) / (road[i] - road[i - 1] || 1); return between(keys, fine[i - 1] + (fine[i] - fine[i - 1]) * u); });
  return [...keys.slice(0, a), ...mid, ...keys.slice(b + 1)];
}
/** Ghi dãy mốc vào moves.js. Bài phải có sẵn khung với keys: [...] viết ngay trong bài. Chỉ đụng tới bài đó, không chắc thì báo lỗi và không ghi. Nhớ sửa track theo số mốc mới. */
export function put(id, keys) {
  const f = path.join(ROOT, 'src/three/moves.js'), t = fs.readFileSync(f, 'utf8'), no = (why) => { throw new Error(`put ${id}: ${why}, không ghi gì`); }, lit = (v) => (Array.isArray(v) ? `[${v.map(lit).join(', ')}]` : typeof v === 'number' ? String(v || 0) : `{ ${Object.entries(v).map(([k, x]) => `${k}: ${lit(x)}`).join(', ')} }`);
  const a = t.search(new RegExp(`^  '?${id}'?: \\{`, 'm')); if (a < 0) no('không có bài này trong moves.js'); const stop = t.indexOf('\n  },', a), b = t.indexOf('\n    keys: [', a); if (stop < 0 || b < 0 || b > stop) no('không thấy dòng keys: [ trong bài');
  if (!Array.isArray(keys) || keys.length < 2) no('cần ít nhất 2 mốc'); if (t.includes(`MOVES['${id}'].keys =`)) no('dãy mốc của bài này được gán lại ở cuối tệp, sửa ở bài gốc');
  let e = b + '\n    keys: '.length, deep = 0; do { if (t[e] === '[') deep++; else if (t[e] === ']') deep--; e++; } while (deep && e < stop); if (deep || !/^,\s*(\/\/.*)?\n/.test(t.slice(e))) no('keys không phải một dãy viết thẳng'); if (/[/'"`]/.test(t.slice(b, e))) no('trong keys có chú thích hoặc chuỗi');
  fs.writeFileSync(f, `${t.slice(0, b)}\n    keys: [\n${round(keys).map((k) => `      ${lit(k)},`).join('\n')}\n    ]${t.slice(e)}`);
}
