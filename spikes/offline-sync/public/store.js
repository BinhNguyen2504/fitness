// Kho trên máy: mỗi tài liệu giữ dữ liệu, phiên bản gốc và mã lần ghi còn chờ gửi.
import { mergePlan, same, settle, stamp, takeFile } from './merge.js';
const APPV = 1; // số cấu trúc dữ liệu mà bản ứng dụng này hiểu
const open = () => new Promise((ok, no) => { const r = indexedDB.open('tap', 1); r.onupgradeneeded = () => ['docs', 'meta', 'local', 'img'].forEach((s) => r.result.createObjectStore(s)); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const db = await open(), STORES = ['docs', 'meta', 'local', 'img'];
// Chỉ trả về khi giao dịch đã ghi xong, nên màn hình không báo "đã ghi" trước khi thật sự ghi.
const tx = (mode, f) => new Promise((ok, no) => { const t = db.transaction(STORES, mode, { durability: 'strict' }), s = (n) => t.objectStore(n); let r; t.oncomplete = () => ok(r); t.onabort = t.onerror = () => no(t.error || new Error('không ghi được')); f(s('docs'), s('meta'), (v) => { r = v; }, s); });
const key = (k, id) => `${k}/${id}`, uuid = () => crypto.randomUUID();
const read = (store, k) => tx('readonly', (d, m, out, s) => { s(store).get(k).onsuccess = (e) => out(e.target.result); });
export const all = (store = 'docs') => tx('readonly', (d, m, out, s) => { s(store).getAll().onsuccess = (e) => out(e.target.result); });
export const meta = (k) => read('meta', k);

// Tài khoản: chủ của dữ liệu trên máy ghi một lần, phiên đăng nhập thì thay được.
let token = localStorage.token || new URLSearchParams(location.search).get('u'); if (token) localStorage.token = token;
if (token && !(await meta('owner'))) await tx('readwrite', (d, m) => m.put(token.split('~')[0], 'owner'));
export const login = async (email, pass) => {
  const r = await api('login', { email, pass }), owner = await meta('owner');
  if (owner && owner !== r.uid) throw new Error('khác chủ'); // phiên mới bị bỏ, chưa gửi hay kéo gì
  token = localStorage.token = r.token;
};

// Hết chỗ lưu: giữ phần chưa ghi trong bộ nhớ tạm, lần ghi sau hoặc Thử lại ghi hết một lượt.
const wait = new Map();
export const unsaved = () => wait.size;
export const flush = async () => {
  const now = [...wait]; if (!now.length) return;
  await tx('readwrite', (d) => { for (const [k, w] of now) d.get(k).onsuccess = (e) => { const o = e.target.result; d.put({ kind: w.kind, id: w.id, base: o?.base || 0, data: w.data, deleted: w.deleted, op: w.op, dirty: true, old: o?.dirty ? o.old : o?.data }, k); }; });
  for (const [k, w] of now) if (wait.get(k) === w) wait.delete(k);
};
export const get = async (kind, id) => { const d = await read('docs', key(kind, id)), w = wait.get(key(kind, id)); return w ? { ...d, ...w } : d; };
export const put = async (kind, id, data, deleted = false) => { if ((await read('docs', key(kind, id)))?.data?.v > APPV) throw new Error('cần cập nhật ứng dụng'); wait.set(key(kind, id), { kind, id, data, deleted, op: uuid() }); return flush(); };
// Chỉ có trên máy này: buổi đang tập, bản nháp, câu hỏi lưu plan. Không bao giờ gửi.
export const keep = (id, data) => tx('readwrite', (d, m, out, s) => (data === undefined ? s('local').delete(id) : s('local').put({ id, data }, id)));
export const addImg = (id, type, bytes) => tx('readwrite', (d, m, out, s) => s('img').put({ id, type, bytes }, id));

async function api(path, body) { const r = await fetch('/api/' + path, { method: body ? 'POST' : 'GET', headers: { 'x-user': token || '' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status === 401 ? 'cần đăng nhập lại' : r.status); return r.json(); }

export const conflicts = new Map(), outdated = new Set();
const change = (x, f) => tx('readwrite', (d) => { const k = key(x.kind, x.id); d.get(k).onsuccess = (e) => d.put({ kind: x.kind, id: x.id, ...f(e.target.result) }, k); });
const clean = (r) => ({ base: r.version, data: r.data, deleted: r.deleted, dirty: false });

async function push(x) {
  for (let turn = 0; turn < 5; turn++) {
    const k = key(x.kind, x.id), r = await api('push', { kind: x.kind, id: x.id, base: x.base, op: x.op, data: x.data, deleted: x.deleted });
    if (r.gone) throw new Error('nơi lưu trống');
    // Người dùng có thể sửa tiếp trong lúc gửi: chỉ xóa dấu chờ khi vẫn là lần ghi đó.
    if (r.ok) return change(x, (c) => (c.op === x.op ? clean(r) : { ...c, base: r.mine, old: x.data }));
    if (r.data.v > APPV) return outdated.add(k);
    let asked = false;
    await change(x, (c) => {
      const s = settle(x.kind, c, r); if (!s) { asked = true; return c; }
      return same([s.data, !!s.deleted], [r.data, !!r.deleted]) ? clean(r) : { base: r.version, data: s.data, deleted: s.deleted, op: uuid(), dirty: true, old: r.data };
    });
    if (asked) return conflicts.set(k, r);
    x = await read('docs', k); if (!x.dirty) return;
  }
}
let busy;
export const sync = () => (busy ??= (async () => {
  const owner = await meta('owner'); if (!token || owner !== token.split('~')[0]) throw new Error('khác chủ');
  const info = await api('info'), docs = await all(), known = await meta('epoch');
  if (info.empty && docs.some((d) => d.base > 0)) throw new Error('nơi lưu trống'); // S12 hiện Gửi lại tất cả
  // Nơi lưu đã được dựng lại và máy khác đã gửi lại trước: so lại toàn bộ, không tin số phiên bản cũ.
  if (known !== info.epoch) await tx('readwrite', (d, m) => { m.put(info.epoch, 'epoch'); m.put(0, 'seq'); if (known) for (const x of docs) d.put({ ...x, base: 0, old: undefined, op: uuid(), dirty: true }, key(x.kind, x.id)); });
  for (const x of (await all()).filter((d) => d.dirty && !conflicts.has(key(d.kind, d.id)))) await push(x);
  for (;;) {
    const after = (await meta('seq')) || 0, rows = await api('pull?after=' + after);
    if (!rows.length) break;
    await tx('readwrite', (d, m) => { for (const r of rows) { if (r.data.v > APPV) outdated.add(key(r.kind, r.id)); d.get(key(r.kind, r.id)).onsuccess = (e) => { const c = e.target.result; if (!c || (!c.dirty && r.version > c.base)) d.put({ kind: r.kind, id: r.id, ...clean(r) }, key(r.kind, r.id)); }; } m.put(rows.at(-1).seq, 'seq'); });
  }
})().finally(() => { busy = null; }));
export const resendAll = async () => { const { epoch } = await api('info'), docs = await all(); await tx('readwrite', (d, m) => { m.put(epoch, 'epoch'); m.put(0, 'seq'); for (const x of docs) d.put({ ...x, base: 0, old: undefined, op: uuid(), dirty: true }, key(x.kind, x.id)); }); return sync(); };
export const resolve = async (kind, id, how) => {
  const k = key(kind, id), r = conflicts.get(k), x = await get(kind, id), data = how === 'both' ? mergePlan(x.old, x.data, r.data) : how === 'mine' ? x.data : r.data;
  await tx('readwrite', (d) => d.put(how === 'theirs' ? { kind, id, ...clean(r) } : { kind, id, base: r.version, data, deleted: x.deleted, op: uuid(), dirty: true, old: r.data }, k)); conflicts.delete(k);
};

// Sao lưu: một tệp JSON, ảnh ở dạng base64. Buổi đang tập dở không nằm trong tệp.
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
export const backup = async () => JSON.stringify({ app: 'tap', v: APPV, docs: (await all()).map(({ kind, id, data, deleted }) => ({ kind, id, data, deleted: !!deleted })), local: (await all('local')).filter((x) => x.id !== 'live'), img: (await all('img')).map((i) => ({ ...i, bytes: b64(new Uint8Array(i.bytes)) })) });
export const preview = async (file) => {
  let f; try { f = JSON.parse(file); } catch { throw new Error('không phải bản sao lưu'); }
  if (f?.app !== 'tap' || !Array.isArray(f.docs) || !Array.isArray(f.local) || !Array.isArray(f.img)) throw new Error('không phải bản sao lưu');
  if (f.v > APPV) throw new Error('từ phiên bản mới hơn');
  const cur = new Map((await all()).map((d) => [key(d.kind, d.id), d])), add = [], diff = [];
  for (const d of f.docs) { const c = cur.get(key(d.kind, d.id)); if (!c) add.push(key(d.kind, d.id)); else if (!same([c.data, !!c.deleted], [d.data, d.deleted])) diff.push(key(d.kind, d.id)); }
  return { f, add, diff };
};
// Đọc và kiểm tra hết trước, rồi ghi trong một giao dịch: trọn hoặc không gì cả.
export const restore = async (file, take = []) => {
  const { f, add } = await preview(file), img = f.img.map((i) => ({ ...i, bytes: Uint8Array.from(atob(i.bytes), (c) => c.charCodeAt(0)).buffer })), now = Date.now();
  await tx('readwrite', (d, m, out, s) => {
    for (const x of f.docs) { const k = key(x.kind, x.id); if (add.includes(k)) d.put({ ...x, base: 0, op: uuid(), dirty: true }, k); else if (take.includes(k)) d.get(k).onsuccess = (e) => { const c = e.target.result; d.put({ ...c, data: takeFile(x.kind, c.data, x.data, now), deleted: x.deleted, op: uuid(), dirty: true, old: c.dirty ? c.old : c.data }, k); }; }
    for (const l of f.local) s('local').get(l.id).onsuccess = (e) => { if (!e.target.result) s('local').put(l, l.id); };
    for (const i of img) s('img').get(i.id).onsuccess = (e) => { if (!e.target.result) s('img').put(i, i.id); };
  });
};

const reg = await navigator.serviceWorker.register('/sw.js');
window.T = { get, all, put, keep, addImg, meta, sync, login, resolve, resendAll, conflicts, outdated, unsaved, flush, backup, preview, restore, mergePlan, stamp, reg, persist: () => navigator.storage.persist?.() };
await navigator.serviceWorker.ready; document.body.dataset.ready = 1;
