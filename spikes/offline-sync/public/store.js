// Kho trên máy: mỗi tài liệu giữ dữ liệu, phiên bản gốc và mã lần ghi còn chờ gửi.
import { mergePlan, same, settle, shown, stamp, takeFile } from './merge.js';
import { BadFile, NewerFile, readBackup } from './check.js';
const APPV = 1; // số cấu trúc dữ liệu mà bản ứng dụng này hiểu
const open = () => new Promise((ok, no) => { const r = indexedDB.open('tap', 1); r.onupgradeneeded = () => ['docs', 'meta', 'local', 'img'].forEach((s) => r.result.createObjectStore(s)); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const db = await open(), STORES = ['docs', 'meta', 'local', 'img'];
// Chỉ trả về khi giao dịch đã ghi xong, nên màn hình không báo "đã ghi" trước khi thật sự ghi.
// Lỗi ở bất cứ bước nào cũng hủy cả giao dịch. Lệnh đã xếp hàng trước chỗ lỗi không tự bị hủy, phải gọi abort.
const tx = (mode, f) => new Promise((ok, no) => { const t = db.transaction(STORES, mode, { durability: 'strict' }), s = (n) => t.objectStore(n); let r, why; t.oncomplete = () => ok(r); t.onabort = () => no(why || t.error || new Error('không ghi được')); try { f(s('docs'), s('meta'), (v) => { r = v; }, s); } catch (e) { why = e; t.abort(); } });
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

// Hết chỗ lưu: giữ phần chưa ghi trong bộ nhớ tạm, lần ghi sau hoặc Thử lại ghi hết một lượt. Mọi kho đều đi qua đây:
// tài liệu, buổi đang tập, bản nháp, ảnh. Mỗi khóa chỉ giữ bản mới nhất, vì bản mới đã chứa mọi hiệp trước đó.
const wait = new Map(), hold = (store, k, v) => wait.set(`${store}|${k}`, { store, k, v });
export const unsaved = () => wait.size;
export const flush = async () => {
  const now = [...wait]; if (!now.length) return;
  await tx('readwrite', (d, m, out, s) => { for (const [, { store, k, v }] of now) {
    if (store === 'docs') d.get(k).onsuccess = (e) => { const o = e.target.result; d.put({ ...v, base: o?.base || 0, dirty: true, old: o?.dirty ? o.old : o?.data }, k); };
    else if (v === undefined) s(store).delete(k); else s(store).put(v, k);
  } });
  // Chỉ bỏ khỏi bộ nhớ tạm sau khi giao dịch đã xong, và chỉ khi trong lúc đó chưa có bản mới hơn.
  for (const [n, w] of now) if (wait.get(n) === w) wait.delete(n);
};
// Bản đang thấy: trên máy, đè bằng phần chưa ghi được. Sao lưu và xem trước dùng bản này, đồng bộ chỉ gửi bản đã ghi.
const current = async (store) => { const m = new Map((await all(store)).map((x) => [store === 'docs' ? key(x.kind, x.id) : x.id, x])); for (const w of wait.values()) if (w.store === store) { if (w.v === undefined) m.delete(w.k); else m.set(w.k, { ...m.get(w.k), ...w.v }); } return [...m.values()]; };
export const get = async (kind, id) => { const d = await read('docs', key(kind, id)), w = wait.get(`docs|${key(kind, id)}`); return w ? { ...d, ...w.v } : d; };
const writable = async (kind, id) => { if ((await read('docs', key(kind, id)))?.data?.v > APPV) throw new Error('cần cập nhật ứng dụng'); };
const doc = (kind, id, data, deleted = false) => hold('docs', key(kind, id), { kind, id, data, deleted, op: uuid() });
export const put = async (kind, id, data, deleted) => { await writable(kind, id); doc(kind, id, data, deleted); return flush(); };
// Chỉ có trên máy này: buổi đang tập, bản nháp, câu hỏi lưu plan. Không bao giờ gửi.
const local = (id, data) => hold('local', id, data === undefined ? undefined : { id, data });
export const keep = (id, data) => { local(id, data); return flush(); };
export const kept = async (id) => (await current('local')).find((x) => x.id === id)?.data;
// Kết thúc buổi: thêm vào lịch sử và bỏ buổi đang tập trong cùng một giao dịch, nên không có lúc nào mất cả hai hay còn cả hai.
export const finish = async (id, data) => { await writable('session', id); doc('session', id, data); local('live'); return flush(); };
export const addImg = (id, type, bytes) => { hold('img', id, { id, type, bytes }); return flush(); };

async function api(path, body) { const r = await fetch('/api/' + path, { method: body ? 'POST' : 'GET', headers: { 'x-user': token || '' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status === 401 ? 'cần đăng nhập lại' : r.status); return r.json(); }

export const conflicts = new Map(), outdated = new Set();
const change = (x, f) => tx('readwrite', (d) => { const k = key(x.kind, x.id); d.get(k).onsuccess = (e) => d.put({ kind: x.kind, id: x.id, ...f(e.target.result) }, k); });
const clean = (r) => ({ base: r.version, data: r.data, deleted: r.deleted, dirty: false });

// Đợt (epoch) đổi mỗi khi nơi lưu bắt đầu lại từ trống. Số phiên bản và seq chỉ so được trong cùng một đợt.
const MOVED = new Error('nơi lưu đã sang đợt khác');
// Sang đợt mới: mọi tài liệu từng đồng bộ phải gửi lại từ phiên bản 0 để máy chủ so nội dung. Đọc ngay trong giao dịch,
// nên không đè lên lần sửa vừa ghi. Lần ghi còn chờ giữ nguyên mã, để lần gửi mất trả lời không bị ghi hai lần.
const rebase = async (epoch) => {
  await tx('readwrite', (d, m) => { m.put(epoch, 'epoch'); m.put(0, 'seq'); d.getAll().onsuccess = (e) => { for (const x of e.target.result) if (x.base > 0) d.put({ ...x, base: 0, old: undefined, op: x.dirty ? x.op : uuid(), dirty: true }, key(x.kind, x.id)); }; });
  conflicts.clear(); // xung đột của đợt cũ mang số phiên bản cũ, lần gửi tới sẽ hỏi lại theo bản đang có
};
// Chính máy này mở đợt mới khi ghi mục đầu tiên. Chỉ nhận đợt đó nếu máy không còn tài liệu nào mang số của đợt cũ,
// còn không thì giữ đợt cũ để lần sau so lại toàn bộ.
const adopt = (epoch) => tx('readwrite', (d, m) => { d.getAll().onsuccess = (e) => { if (!e.target.result.some((x) => x.base > 0)) m.put(epoch, 'epoch'); }; });

async function push(x) {
  for (let turn = 0; turn < 5; turn++) {
    const k = key(x.kind, x.id), epoch = await meta('epoch'), r = await api('push', { kind: x.kind, id: x.id, base: x.base, op: x.op, data: x.data, deleted: x.deleted, epoch });
    if (r.gone) throw new Error('nơi lưu trống');
    if (r.moved) throw MOVED;
    if (r.epoch !== epoch) await adopt(r.epoch);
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
async function once() {
  await flush(); // còn phần chưa ghi được thì chưa đồng bộ, để bản kéo về không chen vào giữa bản cũ trên máy và bản mới trong bộ nhớ
  const info = await api('info');
  if (info.empty && (await all()).some((d) => d.base > 0)) throw new Error('nơi lưu trống'); // S12 hiện Gửi lại tất cả
  if ((await meta('epoch')) !== info.epoch) await rebase(info.epoch);
  for (const x of (await all()).filter((d) => d.dirty && !conflicts.has(key(d.kind, d.id)))) await push(x);
  for (;;) {
    const after = (await meta('seq')) || 0, { epoch, rows } = await api('pull?after=' + after);
    if (epoch !== (await meta('epoch'))) throw MOVED; // không nhận dòng nào của đợt khác theo số phiên bản cũ
    if (!rows.length) break;
    await tx('readwrite', (d, m) => { for (const r of rows) { if (r.data.v > APPV) outdated.add(key(r.kind, r.id)); d.get(key(r.kind, r.id)).onsuccess = (e) => { const c = e.target.result; if (!c || (!c.dirty && r.version > c.base)) d.put({ kind: r.kind, id: r.id, ...clean(r) }, key(r.kind, r.id)); }; } m.put(rows.at(-1).seq, 'seq'); });
  }
}
let busy;
export const sync = () => (busy ??= (async () => {
  const owner = await meta('owner'); if (!token || owner !== token.split('~')[0]) throw new Error('khác chủ');
  for (let turn = 0; ; turn++) try { return await once(); } catch (e) { if (e !== MOVED || turn > 3) throw e; } // đợt đổi giữa chừng thì làm lại từ đầu
})().finally(() => { busy = null; }));
export const resendAll = async () => { await busy?.catch(() => {}); await rebase((await api('info')).epoch); return sync(); };
export const resolve = async (kind, id, how) => {
  const k = key(kind, id), r = conflicts.get(k); if (!r) throw new Error('cần đồng bộ lại'); const x = await get(kind, id), data = how === 'both' ? mergePlan(x.old, x.data, r.data) : how === 'mine' ? x.data : r.data;
  await tx('readwrite', (d) => d.put(how === 'theirs' ? { kind, id, ...clean(r) } : { kind, id, base: r.version, data, deleted: x.deleted, op: uuid(), dirty: true, old: r.data }, k)); conflicts.delete(k);
};

// Sao lưu: một tệp JSON, ảnh ở dạng base64. Buổi đang tập dở không nằm trong tệp.
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
export const backup = async () => JSON.stringify({ app: 'tap', v: APPV, docs: (await current('docs')).map(({ kind, id, data, deleted }) => ({ kind, id, data, deleted: !!deleted })), local: (await current('local')).filter((x) => x.id !== 'live'), img: (await current('img')).map((i) => ({ ...i, bytes: b64(new Uint8Array(i.bytes)) })) });
const calcOf = (x) => x.kind === 'exercise' && x.data.calc;
export const preview = async (file) => {
  let f; try { f = readBackup(file, APPV); } catch (e) { if (e instanceof NewerFile) throw new Error('từ phiên bản mới hơn'); if (e instanceof BadFile) throw new Error('không phải bản sao lưu', { cause: e }); throw e; }
  const cur = new Map((await current('docs')).map((d) => [key(d.kind, d.id), d])), add = [], diff = [];
  for (const d of f.docs) {
    const k = key(d.kind, d.id), c = cur.get(k); if (!c) { add.push(k); continue; }
    if (c.data.v > APPV) throw new Error('cần cập nhật ứng dụng'); // QC-17: không lấy bản cũ đè lên dữ liệu mới hơn
    if (!same(calcOf(c), calcOf(d))) throw new Error('không phải bản sao lưu', { cause: 'cách tính khác trên cùng mã ' + k });
    if (!same([c.data, !!c.deleted], [d.data, d.deleted])) diff.push(k);
  }
  return { f, add, diff };
};
// Đọc và kiểm tra hết trước, rồi ghi trong một giao dịch: trọn hoặc không gì cả. Phần đang chờ ghi phải xuống máy trước.
export const restore = async (file, take = []) => {
  const { f } = await preview(file), now = Date.now(); await flush();
  await tx('readwrite', (d, m, out, s) => {
    const fresh = (store, k, v) => { s(store).get(k).onsuccess = (e) => { if (!e.target.result) s(store).put(v, k); }; };
    for (const x of f.docs) { const k = key(x.kind, x.id); d.get(k).onsuccess = (e) => { const c = e.target.result;
      if (!c) d.put({ ...x, base: 0, op: uuid(), dirty: true }, k);
      else if (take.includes(k)) d.put({ ...c, data: takeFile(x.kind, c.data, x.data, now), deleted: x.deleted, op: uuid(), dirty: true, old: c.dirty ? c.old : c.data }, k); }; }
    for (const l of f.local) fresh('local', l.id, l);
    for (const i of f.img) fresh('img', i.id, i);
  });
};

const reg = await navigator.serviceWorker.register('/sw.js');
window.T = { tx, get, all, put, keep, kept, finish, addImg, meta, shown, sync, login, resolve, resendAll, conflicts, outdated, unsaved, flush, backup, preview, restore, mergePlan, stamp, reg, persist: () => navigator.storage.persist?.() };
await navigator.serviceWorker.ready; document.body.dataset.ready = 1;
