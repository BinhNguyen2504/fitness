// Kho trên máy (D06A mục 3.3). Cấu trúc giữ đúng bản thử đồng bộ đã duyệt ở G6, để phần 5 thêm gửi và kéo mà không phải chuyển đổi.
import { settle } from './data/merge.js';
import { fits } from './data/check.js';
import type { Photo } from './types.ts';

export type Write =
  | { store: 'docs'; kind: string; id: string; data: unknown; deleted?: boolean }
  | { store: 'local' | 'meta' | 'img'; k: string; v: unknown }; // v là undefined thì xóa
interface Row { kind: string; id: string; data: unknown; deleted: boolean; base: number; dirty: boolean; op: string; old?: unknown }

const STORES = ['docs', 'meta', 'local', 'img'];
const WAIT = 4000; // iOS có lúc treo IndexedDB sau khi ở nền, không để nút bấm chờ mãi
const late = <T>(p: Promise<T>) => { let t: ReturnType<typeof setTimeout>; return Promise.race([p, new Promise<never>((_, no) => { t = setTimeout(() => no(new Error('kho trên máy không trả lời')), WAIT); })]).finally(() => clearTimeout(t)); };

let db: Promise<IDBDatabase> | null = null;
const connect = () => (db ??= late(new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open('tap', 1);
  r.onupgradeneeded = () => STORES.forEach((s) => r.result.createObjectStore(s));
  r.onsuccess = () => { r.result.onclose = () => { db = null; }; r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); };
  r.onerror = () => no(r.error);
})).catch((e) => { db = null; throw e; }));

/** Chỉ xong khi giao dịch đã ghi xong. Lỗi ở bất cứ bước nào, kể cả lỗi trong mã, đều hủy trọn giao dịch. */
async function tx<T>(mode: IDBTransactionMode, f: (s: (n: string) => IDBObjectStore, out: (v: T) => void, stop: (e: unknown) => void) => void): Promise<T> {
  const go = async () => {
    const d = await connect();
    return new Promise<T>((ok, no) => {
      const t = d.transaction(STORES, mode, { durability: 'strict' }); let r: T, why: unknown;
      t.oncomplete = () => ok(r); t.onabort = () => no(why ?? t.error ?? new Error('không ghi được'));
      const stop = (e: unknown) => { why ??= e; try { t.abort(); } catch { /* đã hủy rồi */ } };
      try { f((n) => t.objectStore(n), (v) => { r = v; }, stop); } catch (e) { stop(e); }
    });
  };
  // Kết nối bị hệ thống đóng lúc ở nền: mở lại một lần.
  try { return await go(); } catch (e) { if ((e as DOMException)?.name !== 'InvalidStateError') throw e; db = null; return go(); }
}

// Mọi lệnh ghi đều đi qua một bộ nhớ tạm (QC-10). Mỗi khóa giữ bản mới nhất, và chỉ rời đi khi giao dịch chứa nó đã xong.
const wait = new Map<string, { store: string; k: string; v: unknown }>();
let heard: (merged: Write[]) => void = () => {};
export const onSettle = (f: typeof heard) => { heard = f; };
export const pending = () => wait.size;

// Hai cửa sổ của cùng ứng dụng dùng chung một kho. Mỗi lần ghi hoặc bỏ buổi đang tập đều đổi dấu ở meta/live-rev.
// Dấu trong kho không phải do cửa sổ này đọc hay đặt nghĩa là cửa sổ khác đã ghi sau đó: hủy trọn giao dịch, không đè lên.
const LIVE = 'local|live', REV = 'live-rev';
let known = new Set<unknown>([undefined]);
class Clash extends Error {}
/** Màn hình đã nhận bản đọc được kèm dấu này. Không tự nhận lúc đọc: lần đọc quá hạn chờ vẫn có thể xong sau, khi màn hình còn giữ bản cũ. */
export const trust = (rev: unknown) => { known = new Set([rev]); };

async function flush() {
  const now = [...wait], merged = new Map<string, Write>();
  if (!now.length) return [];
  const changes: Write[] = [];
  await tx<void>('readwrite', (s, _, stop) => {
    if (!now.some(([n]) => n === LIVE)) return put(s, now, merged, stop);
    // So và ghi nằm trong cùng giao dịch, nên hai cửa sổ ghi sát nhau thì chỉ một bên qua được.
    s('meta').get(REV).onsuccess = (e) => {
      if (!known.has((e.target as IDBRequest).result)) return stop(new Clash('cửa sổ khác đã ghi buổi đang tập'));
      const rev = crypto.randomUUID(); known.add(rev);
      try { s('meta').put(rev, REV); put(s, now, merged, stop); } catch (x) { stop(x); }
    };
  });
  // Không công bố kết quả của một lần ghi muộn nếu đã có thao tác mới hơn cùng khóa.
  for (const [n, w] of now) if (wait.get(n) === w) {
    wait.delete(n);
    const change = merged.get(w.k);
    if (w.store === 'docs' && change) changes.push(change);
  }
  return changes;
}
function put(s: (n: string) => IDBObjectStore, now: [string, { store: string; k: string; v: unknown }][], merged: Map<string, Write>, stop: (e: unknown) => void) {
  for (const [, { store, k, v }] of now) {
    const o = s(store);
    if (store === 'docs') o.get(k).onsuccess = (e) => {
      try {
        const c = (e.target as IDBRequest<Row | undefined>).result, row = v as Row;
        // G7-4-01. Lệnh ghi có thể đã nằm trong hàng đợi từ trước khi cửa sổ
        // kia sửa hoặc kết thúc lại. Đọc, trộn và ghi trong cùng giao dịch.
        let value = row;
        if (c && row.kind === 'session') {
          const joint = settle('session', row, c);
          // Khi chính máy này kết thúc lại với 0 hiệp, giữ dấu xóa hiệp của CR-01.
          if (!row.deleted || c.deleted) value = { ...row, ...joint };
          if (!fits(value.data)) throw new Error('Buổi sau khi trộn quá lớn');
          merged.set(k, { store: 'docs', kind: 'session', id: row.id, data: value.data, deleted: value.deleted });
        }
        o.put({ ...value, base: c?.base || 0, dirty: true, old: c?.dirty ? c.old : c?.data }, k);
      } catch (error) { stop(error); }
    };
    else if (v === undefined) o.delete(k); else o.put(v, k);
  }
}
/** Phần chưa ghi được của buổi tập: buổi đang tập và các buổi vừa kết thúc. */
const ours = (n: string) => n === LIVE || n.startsWith('docs|session/');
export const held = () => [...wait].filter(([n]) => ours(n)).map(([, w]) => (w.v as { data: unknown } | undefined)?.data);
/** Bỏ phần đó, và câu hỏi lưu plan sinh ra cùng nó, để dùng bản trong kho. Cài đặt, plan và bản nháp đang chờ ghi thì giữ. */
export const drop = () => { for (const n of [...wait.keys()]) if (ours(n) || n.startsWith('local|ask:')) wait.delete(n); };

/** Ghi trọn cùng một giao dịch, gồm cả phần còn thiếu từ trước. 'wait' là chưa ghi được, 'clash' là cửa sổ khác đã ghi buổi đang tập: cả hai đều để phần đó trong bộ nhớ tạm. */
export async function write(list: Write[]): Promise<{ status: 'ok' | 'wait' | 'clash'; merged: Write[] }> {
  for (const w of list) if (w.store === 'docs' && !fits(w.data)) throw new Error('quá lớn');
  for (const w of list) {
    const [k, v] = w.store === 'docs' ? [`${w.kind}/${w.id}`, { kind: w.kind, id: w.id, data: w.data, deleted: !!w.deleted, op: crypto.randomUUID() }] : [w.k, w.v];
    wait.set(`${w.store}|${k}`, { store: w.store, k, v });
  }
  const p = flush();
  try {
    const merged = await late(p);
    return { status: wait.size ? 'wait' : 'ok', merged };
  } catch (e) {
    // Giao dịch có thể hoàn tất sau hạn chờ của giao diện.
    void p.then(heard, () => {});
    console.warn('Chưa ghi được xuống máy', e);
    return { status: e instanceof Clash ? 'clash' : 'wait', merged: [] };
  }
}

/** locals: bản nháp và câu hỏi lưu plan, mỗi mục là { id, data } như trong tệp sao lưu. */
export interface Loaded { docs: Row[]; live: unknown; locals: { id: string; data: unknown }[]; device: unknown; seeded: unknown; me: unknown; rev: unknown }
export const load = () => late(tx<Loaded>('readonly', (s, out) => {
  const r: Loaded = { docs: [], live: undefined, locals: [], device: undefined, seeded: undefined, me: undefined, rev: undefined }; out(r);
  s('docs').getAll().onsuccess = (e) => { r.docs = (e.target as IDBRequest).result; };
  s('local').getAll().onsuccess = (e) => { for (const x of (e.target as IDBRequest<Loaded['locals']>).result) if (x.id === 'live') r.live = x.data; else r.locals.push(x); };
  s('meta').get(REV).onsuccess = (e) => { r.rev = (e.target as IDBRequest).result; };
  for (const k of ['device', 'seeded', 'me'] as const) s('meta').get(k).onsuccess = (e) => { r[k] = (e.target as IDBRequest).result; };
}));
/** Ảnh chỉ đọc khi cần, không nạp cả kho lúc mở. Ảnh còn chờ ghi thì lấy từ bộ nhớ tạm. */
export const image = (id: string) => { const w = wait.get(`img|${id}`); return w ? Promise.resolve(w.v as Photo | undefined) : late(tx<Photo | undefined>('readonly', (s, out) => { s('img').get(id).onsuccess = (e) => out((e.target as IDBRequest).result); })); };
export const liveRow = (data: unknown): Write => ({ store: 'local', k: 'live', v: data === undefined ? undefined : { id: 'live', data } });
/** Bản nháp hoặc câu hỏi trên máy. data là undefined thì xóa. */
export const localRow = (k: string, data?: unknown): Write => ({ store: 'local', k, v: data === undefined ? undefined : { id: k, data } });
