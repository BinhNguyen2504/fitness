// Trộn hai bên của một danh sách bài so với bản chung. mine là bên đang lưu.
// - Cùng thông số bị đổi ở cả hai: lấy của mine. - Một bên thay bài: lấy trọn thông số của bài mới, hai bên cùng thay thì lấy mine.
// - Một bên bỏ, bên kia sửa: giữ lại. Cả hai cùng đổi thứ tự: theo mine.
const canon = (v) => (v && typeof v === 'object' ? (Array.isArray(v) ? v.map(canon) : Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, canon(v[k])]))) : v);
export const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b)); // không phụ thuộc thứ tự khóa
export function mergeItems(old, mine, theirs) {
  const by = (l) => new Map(l.map((i) => [i.id, i])), O = by(old), M = by(mine), T = by(theirs), ids = (l) => l.map((i) => i.id);
  const one = (o, m, t) => { if (o && m.ex !== o.ex) return m; if (o && t.ex !== o.ex) return t; const r = { ...t }; for (const k of new Set([...Object.keys(m), ...Object.keys(t)])) if (!same(m[k], o?.[k])) r[k] = m[k]; return r; };
  const keep = (id) => { const o = O.get(id), m = M.get(id), t = T.get(id); if (m && t) return one(o, m, t); if (m) return o && same(o, m) ? null : m; return o && same(o, t) ? null : t; };
  const moved = !same(ids(mine).filter((i) => O.has(i)), ids(old).filter((i) => M.has(i))), [a, b] = moved ? [mine, theirs] : [theirs, mine], order = ids(a);
  ids(b).forEach((id, n, l) => { if (!order.includes(id)) order.splice(n ? order.indexOf(l[n - 1]) + 1 : 0, 0, id); });
  return order.map(keep).filter(Boolean);
}
