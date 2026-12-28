// Kho trên máy: mỗi tài liệu giữ dữ liệu, phiên bản gốc và mã lần ghi còn chờ gửi.
const user = new URLSearchParams(location.search).get('u') || localStorage.u; localStorage.u = user;
const open = () => new Promise((ok, no) => { const r = indexedDB.open('tap', 1); r.onupgradeneeded = () => { r.result.createObjectStore('docs'); r.result.createObjectStore('meta'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const db = await open();
// Chỉ trả về khi giao dịch đã ghi xong, nên màn hình không báo "đã ghi" trước khi thật sự ghi.
const tx = (mode, f) => new Promise((ok, no) => { const t = db.transaction(['docs', 'meta'], mode, { durability: 'strict' }); let r; f(t.objectStore('docs'), t.objectStore('meta'), (v) => { r = v; }); t.oncomplete = () => ok(r); t.onabort = t.onerror = () => no(t.error); });
const key = (k, id) => `${k}/${id}`;
export const get = (k, id) => tx('readonly', (d, m, out) => { d.get(key(k, id)).onsuccess = (e) => out(e.target.result); });
export const all = () => tx('readonly', (d, m, out) => { d.getAll().onsuccess = (e) => out(e.target.result); });
export const put = (kind, id, data, deleted = false) => tx('readwrite', (d) => { d.get(key(kind, id)).onsuccess = (e) => { const o = e.target.result; d.put({ kind, id, base: o?.base || 0, data, deleted, op: crypto.randomUUID(), dirty: true, old: o?.dirty ? o.old : o?.data }, key(kind, id)); }; });
const api = async (path, body) => { const r = await fetch('/api/' + path, { method: body ? 'POST' : 'GET', headers: { 'x-user': user }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status); return r.json(); };

// Trộn hai bên của một plan so với bản chung. Cùng thông số bị đổi ở cả hai thì lấy của máy này.
export function mergePlan(old, mine, theirs) {
  const by = (p) => new Map((p?.items || []).map((i) => [i.id, i])), O = by(old), M = by(mine), T = by(theirs), canon = (v) => (v && typeof v === 'object' ? (Array.isArray(v) ? v.map(canon) : Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, canon(v[k])]))) : v), same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b)); // không phụ thuộc thứ tự khóa
  const one = (o, m, t) => { if (o && m.ex !== o.ex) return m; if (o && t.ex !== o.ex) return t; const r = { ...t }; for (const k of new Set([...Object.keys(m), ...Object.keys(t)])) if (!same(m[k], o?.[k])) r[k] = m[k]; return r; };
  const keep = (id) => { const o = O.get(id), m = M.get(id), t = T.get(id); if (m && t) return one(o, m, t); if (m) return o && same(o, m) ? null : m; return o && same(o, t) ? null : t; };
  const ids = (p) => (p?.items || []).map((i) => i.id), moved = !same(ids(mine).filter((i) => O.has(i)), ids(old).filter((i) => M.has(i)));
  const [a, b] = moved ? [mine, theirs] : [theirs, mine], order = ids(a);
  ids(b).forEach((id, n, l) => { if (!order.includes(id)) order.splice(n ? order.indexOf(l[n - 1]) + 1 : 0, 0, id); });
  return { ...theirs, name: mine.name !== old?.name ? mine.name : theirs.name, items: order.map(keep).filter(Boolean) };
}
export const conflicts = new Map();
let busy;
export const sync = () => (busy ??= (async () => {
  for (const x of (await all()).filter((d) => d.dirty && !conflicts.has(key(d.kind, d.id)))) {
    const r = await api('push', { kind: x.kind, id: x.id, base: x.base, op: x.op, data: x.data, deleted: x.deleted });
    if (!r.ok) { conflicts.set(key(x.kind, x.id), r); continue; }
    // Người dùng có thể sửa tiếp trong lúc gửi: chỉ xóa dấu chờ khi vẫn là lần ghi đó.
    await tx('readwrite', (d) => { d.get(key(x.kind, x.id)).onsuccess = (e) => { const c = e.target.result; d.put(c.op === x.op ? { ...c, base: r.version, dirty: false, old: undefined } : { ...c, base: r.version, old: x.data }, key(x.kind, x.id)); }; });
  }
  for (;;) {
    const after = await tx('readonly', (d, m, out) => { m.get('seq').onsuccess = (e) => out(e.target.result || 0); }), rows = await api('pull?after=' + after);
    if (!rows.length) break;
    await tx('readwrite', (d, m) => { for (const r of rows) d.get(key(r.kind, r.id)).onsuccess = (e) => { const c = e.target.result; if (!c || (!c.dirty && r.version > c.base)) d.put({ kind: r.kind, id: r.id, base: r.version, data: r.data, deleted: r.deleted, dirty: false }, key(r.kind, r.id)); }; m.put(rows.at(-1).seq, 'seq'); });
  }
})().finally(() => { busy = null; }));
export const resolve = async (kind, id, how) => {
  const k = key(kind, id), r = conflicts.get(k), x = await get(kind, id), data = how === 'both' ? mergePlan(x.old, x.data, r.data) : how === 'mine' ? x.data : r.data;
  await tx('readwrite', (d) => d.put({ kind, id, base: r.version, data, deleted: how === 'theirs' ? r.deleted : x.deleted, op: crypto.randomUUID(), dirty: how !== 'theirs' }, k)); conflicts.delete(k);
};
const reg = await navigator.serviceWorker.register('/sw.js');
window.T = { get, all, put, sync, resolve, conflicts, mergePlan, reg, persist: () => navigator.storage.persist?.() };
await navigator.serviceWorker.ready; document.body.dataset.ready = 1;
