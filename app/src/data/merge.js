// Quy tắc trộn khi hai máy cùng sửa, theo QC-10 của D05 và mục 4 của D06. Chỉ là hàm thuần, không đọc giờ hay kho.
const canon = (v) => (v && typeof v === 'object' ? (Array.isArray(v) ? v.map(canon) : Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, canon(v[k])]))) : v);
export const text = (v) => JSON.stringify(canon(v)) ?? '';
export const same = (a, b) => text(a) === text(b); // không phụ thuộc thứ tự khóa

// Giờ sửa của lần sửa mới luôn lớn hơn giờ của bản đang thấy, kể cả khi đồng hồ máy chạy chậm.
export const stamp = (now, seen = 0) => Math.max(now, seen + 1);
// Lần sửa sau cùng thắng. Trùng giờ thì so nội dung, để máy nào trộn cũng ra một kết quả.
const later = (a, b) => (a.ed !== b.ed ? (a.ed > b.ed ? a : b) : text(a) >= text(b) ? a : b);

// Hiệp: { id, n: vị trí, r, l, kg, band, ed: giờ sửa cuối, x: số lần xóa và khôi phục }. x lẻ là đang xóa.
export const alive = (s) => s.x % 2 === 0;
const mergeSet = (a, b) => { const { x: xa, ...va } = a, { x: xb, ...vb } = b; return { ...later(va, vb), x: Math.max(xa, xb) }; };
const byPlace = (a, b) => a.n - b.n || (a.id < b.id ? -1 : 1);
const union = (a, b, f) => { const m = new Map(a.map((i) => [i.id, i])); for (const i of b) m.set(i.id, m.has(i.id) ? f(m.get(i.id), i) : i); return [...m.values()].sort(byPlace); };

// Buổi đã tập: hiệp trộn theo mã. Khung của buổi (giờ kết thúc, bài, số hiệp hôm nay, cờ bỏ qua) lấy từ lần kết thúc sau cùng,
// vì chỉ máy đã tập buổi đó mới mở lại và kết thúc lại được. fin là số lần đã kết thúc.
export function mergeSession(a, b) {
  const frame = ({ items, ...o }) => o, top = (x, y) => (x.fin !== y.fin ? (x.fin > y.fin ? x : y) : text(x) >= text(y) ? x : y), h = top(frame(a), frame(b));
  // Hiệp đã ghi không được đổi sang bài hay cách tính khác. Mục chưa có hiệp thì đổi bài được.
  const item = (p, q) => { const { done: d, ...x } = p, { done: e, ...y } = q, t = top(x, y); for (const [i, l] of [[x, d], [y, e]]) if (l.length && !same([i.ex, i.calc], [t.ex, t.calc])) throw new Error('cách tính khác nhau trên cùng một mục'); return { ...t, done: union(d, e, mergeSet) }; };
  const items = union(a.items, b.items, item), calcs = new Map(), sets = new Set();
  // Hai mục khác mã không đi qua item ở trên, nên phải xét cả buổi: mỗi mã bài một cách tính, mỗi mã hiệp ở đúng một mục.
  for (const i of items) {
    if (calcs.has(i.ex) && !same(calcs.get(i.ex), i.calc)) throw new Error('cách tính khác nhau trên cùng một bài'); calcs.set(i.ex, i.calc);
    for (const s of i.done) { if (sets.has(s.id)) throw new Error('một hiệp nằm ở hai mục'); sets.add(s.id); }
  }
  return { ...h, items };
}
// Mục ngoài khung của lần kết thúc sau cùng chỉ hiện khi còn hiệp chưa xóa. Dấu xóa vẫn nằm trong dữ liệu để trộn.
// Lọc lúc hiện, không lọc lúc trộn: bỏ ngay khi trộn thì ba máy có thể ra kết quả khác nhau tùy bản nào tới trước.
export const shown = (s) => s.items.filter((i) => i.fin === s.fin || i.done.some(alive));

// Bài tự thêm, bản sửa hướng dẫn, tạ và dây đang có: { calc, f: { tên ô: { v, ed } } }. calc không đổi được nên không trộn.
export function mergeFields(a, b) {
  if (!same(a.calc, b.calc)) throw new Error('cách tính khác nhau trên cùng một mã');
  const f = { ...a.f }; for (const [k, v] of Object.entries(b.f)) f[k] = f[k] ? later(f[k], v) : v; return { ...a, f };
}

// Trộn hai bên của một plan so với bản chung. Cùng thông số bị đổi ở cả hai thì lấy của máy này.
export function mergePlan(old, mine, theirs) {
  const by = (p) => new Map((p?.items || []).map((i) => [i.id, i])), O = by(old), M = by(mine), T = by(theirs);
  const one = (o, m, t) => { if (o && m.ex !== o.ex) return m; if (o && t.ex !== o.ex) return t; const r = { ...t }; for (const k of new Set([...Object.keys(m), ...Object.keys(t)])) if (!same(m[k], o?.[k])) r[k] = m[k]; return r; };
  const keep = (id) => { const o = O.get(id), m = M.get(id), t = T.get(id); if (m && t) return one(o, m, t); if (m) return o && same(o, m) ? null : m; return o && same(o, t) ? null : t; };
  const ids = (p) => (p?.items || []).map((i) => i.id), moved = !same(ids(mine).filter((i) => O.has(i)), ids(old).filter((i) => M.has(i)));
  const [a, b] = moved ? [mine, theirs] : [theirs, mine], order = ids(a);
  ids(b).forEach((id, n, l) => { if (!order.includes(id)) order.splice(n ? order.indexOf(l[n - 1]) + 1 : 0, 0, id); });
  return { ...theirs, name: mine.name !== old?.name ? mine.name : theirs.name, items: order.map(keep).filter(Boolean) };
}

// Hai bản của cùng một tài liệu mà không cần hỏi. Plan khác nhau thì trả về null, phải hỏi H01.
export function settle(kind, mine, theirs) {
  if (kind === 'plan') return same(mine.data, theirs.data) && !!mine.deleted === !!theirs.deleted ? theirs : null;
  // Trộn thử cả khi một bên đã xóa: bản mâu thuẫn thì không được dùng để xóa buổi đúng.
  if (kind === 'session') { const data = mergeSession(mine.data, theirs.data); return mine.deleted || theirs.deleted ? { data: theirs.data, deleted: true } : { data, deleted: false }; }
  if (mine.deleted && theirs.deleted) return theirs;
  // Một máy xóa, máy kia sửa: giữ bản sửa. Bản còn lại không có gì mới hơn lúc xóa thì chỉ là bản cũ gửi trễ, vẫn xóa.
  if (mine.deleted || theirs.deleted) { const [gone, left] = mine.deleted ? [mine, theirs] : [theirs, mine]; return same(mergeFields(gone.data, left.data), gone.data) ? { data: gone.data, deleted: true } : { data: left.data, deleted: false }; }
  return { data: mergeFields(mine.data, theirs.data), deleted: false };
}

// "Lấy bản trong tệp" khi nạp sao lưu là một lần sửa mới của người dùng, nên phải thắng bản đang có ở mọi máy.
export function takeFile(kind, cur, file, now) {
  if (kind === 'plan') return file;
  // Ô chỉ có ở bản đang có thì đặt về null (chưa đặt) kèm giờ mới, vì thiếu ô thì bản cũ ở máy khác sẽ đưa nó trở lại.
  if (kind !== 'session') return { ...file, f: Object.fromEntries([...new Set([...Object.keys(cur.f), ...Object.keys(file.f)])].map((k) => [k, { ...(file.f[k] || { v: null }), ed: stamp(now, Math.max(file.f[k]?.ed || 0, cur.f[k]?.ed || 0)) }])) };
  // Mục thuộc khung cuối của tệp nhận fin, mục khác nhận fin - 1. Cả hai đều lớn hơn mọi số ở bản đang có, nên thông số trong tệp thắng,
  // mà mục đã rời khung không quay lại khung.
  const fin = Math.max(cur.fin, file.fin) + 2, sets = (l) => new Map(l.flatMap((i) => i.done.map((s) => [s.id, s]))), C = sets(cur.items), F = sets(file.items);
  const flip = (s, want) => (alive(s) === want ? s.x : s.x + 1);
  const items = file.items.map((i) => ({ ...i, fin: i.fin === file.fin ? fin : fin - 1, done: i.done.map((s) => { const c = C.get(s.id); return { ...s, ed: stamp(now, Math.max(s.ed, c?.ed || 0)), x: flip(c && c.x > s.x ? c : s, alive(s)) }; }) }));
  // Hiệp chỉ có ở bản đang có thì thành đã xóa, để bản cũ ở máy khác không đưa nó trở lại. Dấu xóa phải ở lại đúng bài của nó:
  // gắn sang bài khác thì mọi máy sẽ từ chối chính tệp gốc (G6-09). clash đã chặn trước, đây là lớp thứ hai.
  for (const i of cur.items) { const gone = i.done.filter((s) => !F.has(s.id)).map((s) => ({ ...s, x: flip(s, false) })); if (!gone.length) continue; const t = items.find((j) => j.id === i.id); if (t && !same([t.ex, t.calc], [i.ex, i.calc])) throw new Error('hiệp đã ghi thuộc bài khác'); if (t) t.done = [...t.done, ...gone].sort(byPlace); else items.push({ ...i, done: gone }); }
  return { ...file, fin, items: items.sort(byPlace) };
}
