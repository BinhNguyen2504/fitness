// Trộn hai bên của một danh sách bài so với bản chung. Cùng thông số bị đổi ở cả hai thì lấy của mine.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function mergeItems(old, mine, theirs) {
  const by = (l) => new Map(l.map((i) => [i.id, i])), O = by(old), M = by(mine), T = by(theirs), ids = (l) => l.map((i) => i.id);
  const one = (o, m, t) => { const r = { ...t }; for (const k of new Set([...Object.keys(m), ...Object.keys(t)])) if (!same(m[k], o?.[k])) r[k] = m[k]; return r; };
  const keep = (id) => { const o = O.get(id), m = M.get(id), t = T.get(id); if (m && t) return one(o, m, t); if (m) return o && same(o, m) ? null : m; return o && same(o, t) ? null : t; };
  const moved = !same(ids(mine).filter((i) => O.has(i)), ids(old).filter((i) => M.has(i))), [a, b] = moved ? [mine, theirs] : [theirs, mine], order = ids(a);
  ids(b).forEach((id, n, l) => { if (!order.includes(id)) order.splice(n ? order.indexOf(l[n - 1]) + 1 : 0, 0, id); });
  return order.map(keep).filter(Boolean);
}
