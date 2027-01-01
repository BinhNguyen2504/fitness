// Kho trên máy (D06A mục 3.3). Cấu trúc giữ đúng bản thử đồng bộ đã duyệt ở G6, để phần 5 thêm gửi và kéo mà không phải chuyển đổi.
import { same, settle, text } from './data/merge.js';
import { fits } from './data/check.js';
import { adopt, doneSets, holds, matchesFinish } from './rules.ts';
import { DATA_V } from './types.ts';
import type { Live, Photo, Question, Session } from './types.ts';

export type Write =
  /** seen: bản mà màn hình đã đọc trước khi người dùng sửa (R14). answers: bản của nơi lưu mà người dùng đã thấy khi trả lời H01. */
  | { store: 'docs'; kind: string; id: string; data: unknown; deleted?: boolean; seen?: Seen; answers?: Remote }
  | { store: 'local' | 'meta' | 'img'; k: string; v: unknown; expect?: Session }; // v là undefined thì xóa
// Kết quả của giao dịch, không ghi cờ hỏi lại vào tài liệu.
// blocked 'asked': câu trả lời H01 cho bản không còn là bản đang có, nên không ghi.
// blocked 'frame': buổi vừa được tập tiếp và kết thúc lại với khung khác. undone: việc bị bỏ, để báo đúng.
export type Resolution = Extract<Write, { store: 'docs' }> & { live?: Live; blocked?: 'active' | 'changed' | 'last' | 'frame' | 'asked'; undone?: string };
export interface Seen { base: number; data: unknown; deleted: boolean }
/** Bản của nơi lưu, kèm số phiên bản. */
export interface Remote { version: number; data: unknown; deleted: boolean }
/**
 * base: phiên bản gốc đã đồng bộ, 0 là chưa. op: mã của lần ghi. old: bản gốc chung để trộn. theirs: bản mới hơn ở nơi lưu, chờ trả lời H01.
 * sent: những bản plan đã gửi mà chưa nhận được trả lời. apart: lần ghi dựa trên bản cũ hơn bản trong kho (R14), phải hỏi H01 chứ không được nối vào bản vừa gửi.
 */
export interface Row { kind: string; id: string; data: unknown; deleted: boolean; base: number; dirty: boolean; op: string; old?: unknown; theirs?: Remote; sent?: { data: unknown; deleted: boolean }[]; apart?: boolean }

const STORES = ['docs', 'meta', 'local', 'img'];
const ACCOUNT = 'account';
export interface Account { id: string; email: string; lease: string }
let databaseName = 'tap', accountLease: string | null = null;
export const useAccountStore = (scope: string) => { databaseName = `tap:${scope}`; };
export const trustAccount = (account: Account) => { accountLease = account.lease; };
const WAIT = 4000; // iOS có lúc treo IndexedDB sau khi ở nền, không để nút bấm chờ mãi
const late = <T>(p: Promise<T>) => { let t: ReturnType<typeof setTimeout>; return Promise.race([p, new Promise<never>((_, no) => { t = setTimeout(() => no(new Error('kho trên máy không trả lời')), WAIT); })]).finally(() => clearTimeout(t)); };

let db: Promise<IDBDatabase> | null = null;
const connect = () => (db ??= late(new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open(databaseName, 1);
  r.onupgradeneeded = () => STORES.forEach((s) => r.result.createObjectStore(s));
  r.onsuccess = () => { r.result.onclose = () => { db = null; }; r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); };
  r.onerror = () => no(r.error);
})).catch((e) => { db = null; throw e; }));

/** Chỉ xong khi giao dịch đã ghi xong. Lỗi ở bất cứ bước nào, kể cả lỗi trong mã, đều hủy trọn giao dịch. */
async function tx<T>(mode: IDBTransactionMode, f: (s: (n: string) => IDBObjectStore, out: (v: T) => void, stop: (e: unknown) => void) => void, accountOperation = false, signal?: AbortSignal): Promise<T> {
  const go = async () => {
    const d = await connect();
    return new Promise<T>((ok, no) => {
      const t = d.transaction(STORES, mode, { durability: 'strict' }); let r: T, why: unknown;
      const stop = (e: unknown) => { why ??= e; try { t.abort(); } catch { /* đã hủy rồi */ } };
      const cancel = () => stop(signal?.reason);
      const cleanup = () => signal?.removeEventListener('abort', cancel);
      t.oncomplete = () => { cleanup(); ok(r); };
      t.onabort = () => { cleanup(); no(why ?? t.error ?? new Error('không ghi được')); };
      if (signal?.aborted) return cancel();
      signal?.addEventListener('abort', cancel, { once: true });
      const store = (n: string) => t.objectStore(n);
      const run = () => { try { f(store, (v) => { r = v; }, stop); } catch (e) { stop(e); } };
      if (accountOperation || databaseName === 'tap') run();
      else {
        const request = store('meta').get(ACCOUNT);
        request.onsuccess = () => {
          const account = request.result as Account | undefined;
          if (accountLease && account?.lease === accountLease) run();
          else stop(new Error('Phiên lưu dữ liệu trên máy đã đổi'));
        };
      }
    });
  };
  // Kết nối bị hệ thống đóng lúc ở nền: mở lại một lần.
  try { return await go(); } catch (e) { if ((e as DOMException)?.name !== 'InvalidStateError') throw e; db = null; return go(); }
}

/** Cho sync.ts. Cùng quy tắc giao dịch và cùng hạn chờ với mọi lệnh khác của kho. */
export const transaction = <T>(mode: IDBTransactionMode, f: (s: (n: string) => IDBObjectStore, out: (v: T) => void, stop: (e: unknown) => void) => void) => late(tx<T>(mode, f));

export const readAccount = () => late(tx<Account | undefined>('readonly', (s, out) => {
  const request = s('meta').get(ACCOUNT);
  request.onsuccess = () => out(request.result);
}, true));

export const saveAccount = (previous: Account | undefined, id: string, email: string, key: string, session: string, signal: AbortSignal) =>
  tx<Account | null>('readwrite', (s, out) => {
    const meta = s('meta'), request = meta.get(ACCOUNT);
    request.onsuccess = () => {
      const current = request.result as Account | undefined;
      if (current?.lease !== previous?.lease || (current && current.id !== id)) return out(null);
      const next = { id, email, lease: current?.lease ?? crypto.randomUUID() };
      meta.put(next, ACCOUNT);
      meta.put(session, key);
      out(next);
    };
  }, true, signal);

/** Supabase's session lives with the account binding, so both disappear in the same transaction. */
export const sessionStorage = {
  getItem: (key: string) => late(tx<string | null>('readonly', (s, out) => {
    const request = s('meta').get(key);
    request.onsuccess = () => out(request.result ?? null);
  })),
  setItem: (key: string, value: string) => late(tx<void>('readwrite', s => { s('meta').put(value, key); })),
  removeItem: (key: string) => late(tx<void>('readwrite', s => { s('meta').delete(key); })),
};

/** Chỗ ở meta ghi lần tải bản sao lưu gần nhất. Hai chỗ sau do sync.ts ghi: dấu nơi lưu đang trống, và ảnh đã gửi kèm đợt lúc gửi. */
const BACKUP = 'backup';
export const EMPTY = 'empty', UP = 'up';
/** Mã ảnh của một bài tự thêm còn dùng. */
export const photosOf = (d: { kind: string; data: unknown; deleted?: boolean }) => { const p = d.kind === 'exercise' && !d.deleted ? (d.data as { f: Record<string, { v: unknown } | undefined> }).f['pics']?.v : null; return Array.isArray(p) ? p as string[] : []; };
/** Bản sao lưu đã tải chứa những gì chỉ có trên máy này: dấu nội dung của tài liệu, nội dung bản nháp và câu hỏi, mã ảnh. */
export interface Cover { at: number; docs: Record<string, string>; local: Record<string, string>; img: string[] }
/** Kho, đè bằng phần còn chờ ghi. */
function over<T>(store: string, entries: [string, T][]) {
  const m = new Map<string, unknown>(entries);
  for (const w of wait.values()) if (w.store === store) { if (w.v === undefined) m.delete(w.k); else m.set(w.k, store === 'docs' ? { ...m.get(w.k) as Row, ...w.v as Row, dirty: true } : w.v); }
  return m as Map<string, T>;
}
interface Item { id: string; data: unknown }
/** Dấu của nội dung, 53 bit. Theo nội dung chứ không theo mã lần ghi: hai cửa sổ trộn vào nhau vẫn có thể giữ nguyên mã. */
const print = (r: Row) => { const t = text([r.data, !!r.deleted]); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return `${t.length}/${(4294967296 * (2097151 & b) + (a >>> 0)).toString(36)}`; };
const keyed = (rows: Row[]) => rows.map((r): [string, Row] => [`${r.kind}/${r.id}`, r]), named = <T extends { id: string }>(l: T[]) => l.map((x): [string, T] => [x.id, x]);
/** Mọi thứ đang có trên máy, kể cả phần chưa ghi được. */
export const current = () => late(tx<{ docs: Row[]; local: Item[]; photos: string[] }>('readonly', (s, out) => {
  const docs = s('docs').getAll(), local = s('local').getAll(), img = s('img').getAllKeys();
  img.onsuccess = () => out({ docs: [...over<Row>('docs', keyed(docs.result)).values()], local: [...over<Item>('local', named(local.result)).values()], photos: [...over('img', img.result.map((k): [string, unknown] => [String(k), k])).keys()] });
}));

const base64 = (b: ArrayBuffer) => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
/** Một tệp JSON, ảnh ở dạng base64. Buổi đang tập dở không nằm trong tệp. Kèm theo là những gì tệp này đã giữ hộ. */
export const backup = () => late(tx<{ file: string; cover: Cover }>('readonly', (s, out) => {
  const docs = s('docs').getAll(), local = s('local').getAll(), img = s('img').getAll();
  img.onsuccess = () => {
    const d = over<Row>('docs', keyed(docs.result)), l = over<Item>('local', named(local.result)), p = over<Photo>('img', named(img.result)); l.delete('live');
    out({ file: JSON.stringify({ app: 'tap', v: DATA_V, docs: [...d.values()].map(({ kind, id, data, deleted }) => ({ kind, id, data, deleted: !!deleted })), local: [...l.values()], img: [...p.values()].map((i) => ({ ...i, bytes: base64(i.bytes) })) }),
      cover: { at: Date.now(), docs: Object.fromEntries([...d].map(([k, r]) => [k, print(r)])), local: Object.fromEntries([...l].map(([k, x]) => [k, text(x.data)])), img: [...p.keys()] } });
  };
}));
export const saveCover = (cover: Cover) => late(tx<void>('readwrite', (s) => { s('meta').put(cover, BACKUP); }));
export const lastBackup = () => late(tx<number | null>('readonly', (s, out) => { const r = s('meta').get(BACKUP); r.onsuccess = () => out((r.result as Cover | undefined)?.at ?? null); }));

/** Những gì chỉ có trên máy này và chưa nằm trong bản sao lưu đã tải. covered: số mục đã nằm trong đó. */
export interface SignOutBlockers { live: boolean; pending: number; sessions: number; photos: number; drafts: number; questions: number; covered: number }
export const signOutBlockers = () => late(tx<SignOutBlockers>('readonly', (s, out) => inspectSignOut(s, out)));

function inspectSignOut(s: (n: string) => IDBObjectStore, done: (value: SignOutBlockers) => void) {
  const docs = s('docs').getAll(), local = s('local').getAll(), img = s('img').getAllKeys(), cover = s('meta').get(BACKUP), up = s('meta').get(UP), epoch = s('meta').get('epoch'), empty = s('meta').get(EMPTY);
  empty.onsuccess = () => {
    const c = cover.result as Cover | undefined, l = over<Item>('local', named(local.result)), live = l.delete('live');
    // Nơi lưu đang trống thì mọi tài liệu chỉ còn trên máy này, kể cả mục từng gửi xong.
    const stored = new Map(keyed(docs.result)), every = [...over<Row>('docs', [...stored])], only = every.filter(([, r]) => r.dirty || empty.result);
    // Còn chờ ghi mà bản trong kho là bản khác, ví dụ cửa sổ kia vừa lưu: tệp phải chứa cả hai thì mới tính là đã giữ hộ.
    const safe = (k: string, r: Row) => { const d = c?.docs[k], x = stored.get(k); return d === print(r) && (!x || !(x.dirty || empty.result) || d === print(x)); }, rows = only.filter(([k, r]) => !safe(k, r)).map(([, r]) => r);
    // Câu hỏi của plan không còn nữa thì không màn hình nào hỏi được, nên không có gì để giữ.
    for (const [k, x] of l) if (k.startsWith('ask:')) { const p = every.find(([id]) => id === `plan/${(x.data as Question).plan}`); if (!p || p[1].deleted) l.delete(k); }
    const notes = [...l].filter(([k, x]) => c?.local[k] !== text(x.data)).map(([k]) => k), questions = notes.filter((k) => k.startsWith('ask:')).length;
    // Ảnh đã ở nơi lưu, hoặc không bài nào dùng nữa, thì không có gì để giữ.
    const used = new Set(every.flatMap(([, r]) => photosOf(r))), sent = (up.result ?? {}) as Record<string, string>;
    const all = [...over('img', img.result.map((k): [string, unknown] => [String(k), k])).keys()].filter((k) => used.has(k) && (empty.result || !epoch.result || sent[k] !== epoch.result)), photos = all.filter((k) => !c?.img.includes(k)).length;
    done({ live, pending: rows.length, sessions: rows.filter((r) => r.kind === 'session').length, photos, drafts: notes.length - questions, questions,
      covered: only.length - rows.length + l.size - notes.length + all.length - photos });
  };
}

export const blocksSignOut = (v: SignOutBlockers) => v.live || v.pending + v.photos + v.drafts + v.questions > 0;

export const clearAccount = (key: string) => tx<{ blockers: SignOutBlockers } | { session: string | undefined }>('readwrite', (s, out) => {
  const session = s('meta').get(key);
  inspectSignOut(s, blockers => {
    if (blocksSignOut(blockers)) return out({ blockers });
    STORES.forEach(name => s(name).clear());
    out({ session: session.result });
  });
});

// Mọi lệnh ghi đều đi qua một bộ nhớ tạm (QC-10). Mỗi khóa giữ bản mới nhất, và chỉ rời đi khi giao dịch chứa nó đã xong.
/** after: các bản đã chờ ghi cùng chỗ kể từ câu trả lời H01. Có nó thì đây là lần sửa sau câu trả lời, không phải chính câu trả lời. */
type Pending = { store: string; k: string; v: unknown; expect?: Session; seen?: Seen; answers?: Remote; after?: unknown[] };
const wait = new Map<string, Pending>();
let heard: (merged: Resolution[]) => void = () => {};
export const onSettle = (f: typeof heard) => { heard = f; };
export const pending = () => wait.size;

// Hai cửa sổ của cùng ứng dụng dùng chung một kho. Mỗi lần ghi hoặc bỏ buổi đang tập đều đổi dấu ở meta/live-rev.
// Dấu trong kho không phải do cửa sổ này đọc hay đặt nghĩa là cửa sổ khác đã ghi sau đó: hủy trọn giao dịch, không đè lên.
const FIELDS = new Set(['exercise', 'override', 'settings']);
const LIVE = 'local|live', REV = 'live-rev';
let known = new Set<unknown>([undefined]);
class Clash extends Error {}
/** Dòng đang có do bản ứng dụng mới hơn ghi (QC-17). Không ghi đè, vì bản này không hiểu hết nội dung đó. */
class Newer extends Error { readonly key: string; constructor(key: string) { super('dữ liệu của bản ứng dụng mới hơn'); this.key = key; } }
/** Màn hình đã nhận bản đọc được kèm dấu này. Không tự nhận lúc đọc: lần đọc quá hạn chờ vẫn có thể xong sau, khi màn hình còn giữ bản cũ. */
export const trust = (rev: unknown) => { known = new Set([rev]); };

async function flush() {
  const now = [...wait], merged = new Map<string, Resolution>();
  if (!now.length) return [];
  const changes: Resolution[] = [];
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
function put(s: (n: string) => IDBObjectStore, now: [string, Pending][], merged: Map<string, Resolution>, stop: (e: unknown) => void) {
  // Đặt lệnh đọc trước các lệnh ghi, để thấy buổi đang tập ngay trước giao dịch.
  const live = now.some(([n]) => n.startsWith('docs|session/')) ? s('local').get('live') : null;
  // Xử lý tài liệu trước để local/live cũng nhận kết quả trộn nếu mở lại
  // trong lúc cả lần kết thúc lẫn lần mở đang chờ ghi.
  const ordered = now.slice().sort(([a],[b]) => Number(a === LIVE) - Number(b === LIVE));
  for (const [, { store, k, v, expect, seen, answers, after }] of ordered) {
    const o = s(store);
    if (store === 'docs') o.get(k).onsuccess = (e) => {
      try {
        const c = (e.target as IDBRequest<Row | undefined>).result, row = v as Row;
        // G7-4-01. Lệnh ghi có thể đã nằm trong hàng đợi từ trước khi cửa sổ
        // kia sửa hoặc kết thúc lại. Đọc, trộn và ghi trong cùng giao dịch.
        let value = row;
        if (c && ((c.data as { v?: number }).v ?? 0) > DATA_V) return stop(row.kind === 'session' ? new Clash('dữ liệu của bản ứng dụng mới hơn') : new Newer(`docs|${k}`));
        if (c && row.kind === 'session') {
          const active = (live?.result?.data as Live | undefined)?.id === row.id;
          const data = row.data as Session;
          const ending = now.some(([n]) => n === LIVE) && data.fin > (c.data as Session).fin;
          // Từ chối xóa không được làm mất những sửa đổi khác đang chờ cùng khóa.
          const refuse = (blocked: NonNullable<Resolution['blocked']>) => {
            const undone = new Set<'xóa' | 'khôi phục'>();
            const saved = c.data as Session;
            const prev = new Map(saved.items.flatMap(i => i.done.map(x => [x.id,x] as const)));
            const edits: Session = { ...data, items: data.items.map(i => ({ ...i, done: i.done.map(x => {
              const old = prev.get(x.id);
              if (!old || x.x <= old.x || !(x.x % 2 || blocked === 'active' || blocked === 'frame')) return x;
              if (x.x % 2 !== old.x % 2) undone.add(x.x % 2 ? 'xóa' : 'khôi phục');
              // A rejected restore must not advance the stored edit timestamp.
              if (!(x.x % 2) && old.x % 2) return old;
              return { ...x, x: old.x };
            }) })) };
            const kept = settle('session', { data: edits }, c).data;
            if (!same(kept, saved)) {
              if (!fits(kept)) throw new Error('Buổi sau khi trộn quá lớn');
              o.put({ ...row, data: kept, deleted: false, base: c.base, dirty: true, old: c.dirty ? c.old : saved }, k);
            }
            merged.set(k, { store: 'docs', kind: 'session', id: row.id, data: kept, deleted: false, undone: [...undone].join(' và ') || undefined, blocked: h05 || undone.size ? blocked : undefined });
          };
          // H05 chỉ xác nhận bản đã xem. Khi tập tiếp, buổi đã rời lịch sử.
          // CR-01 (kết thúc lại khi không còn hiệp) là lệnh riêng từ S03.
          const h05 = row.deleted && doneSets(data) > 0;
          if (h05 && !c.deleted) {
            if (active) return refuse('active');
            if (!same(data, c.data)) return refuse('changed');
          }
          // Bản S10 cũ không được xóa hay khôi phục một hiệp mà S03 đang dùng để tiếp tục tập.
          if (active && !ending && !c.deleted && data.items.some(i => i.done.some(x =>
            (c.data as Session).items.find(j => j.id === i.id)?.done.some(y => y.id === x.id && y.x < x.x)
          ))) return refuse('active');
          if (ending && c.deleted && !row.deleted) return stop(new Clash('buổi đã bị xóa'));
          let joint: ReturnType<typeof settle>;
          try { joint = settle('session', row, c); } catch (error) { if (ending) return stop(new Clash('không trộn được')); throw error; }
          // G7-4-13. Khung lấy từ lần kết thúc sau cùng. Hiệp nhận thêm làm khung đó sai tổng thì không ghi gì.
          // S10 may have just read the latest finish. In a tie the stored
          // frame, not the proposed edit, defines each item's contribution.
          const saved = c.data as Session, frame = data.fin > saved.fin ? data : saved;
          if (!joint.deleted && !holds(frame, joint.data)) {
            if (ending) return stop(new Clash('hiệp đã đổi làm sai tổng'));
            return refuse(active ? 'active' : 'frame');
          }
          // Hai lần xóa hiệp khác nhau có thể cùng nhắm vào hiệp cuối.
          if (!joint.deleted && !doneSets(joint.data)) {
            if (ending) return stop(new Clash('các hiệp đã đổi'));
            return refuse(active ? 'active' : 'last');
          }
          if (h05) s('local').delete('ask:' + row.id);
          // Khi chính máy này kết thúc lại với 0 hiệp, giữ dấu xóa hiệp của CR-01.
          if (!row.deleted || c.deleted) value = { ...row, ...joint };
          if (!fits(value.data)) throw new Error('Buổi sau khi trộn quá lớn');
          merged.set(k, { store: 'docs', kind: 'session', id: row.id, data: value.data, deleted: value.deleted });
        }
        let stale = false;
        if (c && answers) {
          const at = c.theirs, off = !at || at.version !== answers.version || !same([at.data, at.deleted, c.data, !!c.deleted], [answers.data, answers.deleted, seen?.data, !!seen?.deleted]);
          // Lần sửa sau câu trả lời thì không được bỏ. Câu trả lời đã xuống kho trễ thì ghi tiếp lên nó, còn không thì để lần gửi tới hỏi lại.
          if (off && after) stale = true;
          else if (off) {
            merged.set(k, { store: 'docs', kind: row.kind, id: row.id, data: c.data, deleted: !!c.deleted, blocked: 'asked' }); return;
          }
          // Chọn đúng bản của nơi lưu thì không có gì để gửi. Gửi lại sẽ thành một bản mới, và máy kia bị hỏi về chính bản của nó.
          else if (same([row.data, !!row.deleted], [at.data, at.deleted])) { o.put({ kind: row.kind, id: row.id, op: c.op, data: at.data, deleted: at.deleted, base: at.version, dirty: false } as Row, k); return; }
        }
        let from: Partial<Row> = { base: c?.base || 0, old: c?.dirty ? c.old : c?.data, ...(c?.dirty ? { sent: c.sent, apart: c.apart } : {}) };
        // R14. Dữ liệu của máy khác có thể vừa về, sau lúc màn hình đọc. Bài, hướng dẫn, tạ và dây trộn theo từng ô.
        if (c && FIELDS.has(row.kind)) {
          const joint = { ...row, ...settle(row.kind, row, c) };
          if (!fits(joint.data)) from = { base: 0, old: seen?.data };
          else if (!same([joint.data, !!joint.deleted], [row.data, row.deleted])) { value = joint; merged.set(k, { store: 'docs', kind: row.kind, id: row.id, data: joint.data, deleted: !!joint.deleted }); }
        }
        // Đã trả lời H01: lần gửi tới thay đúng bản đã thấy. Nơi lưu có bản mới hơn nữa thì hỏi lại.
        if (answers && c && stale) { if (c.theirs || c.base !== answers.version || !after!.some((d) => same(d, c.data))) from = { base: 0, old: answers.data, apart: true }; }
        else if (answers) from = { base: c ? answers.version : 0, old: answers.data };
        // Plan không tự trộn. Ghi như thể chưa từng thấy bản vừa về: bản đó vẫn nguyên ở nơi lưu, và lần gửi tới sẽ hỏi H01.
        else if (c && row.kind === 'plan' && seen && c.base !== seen.base && !same([c.data, !!c.deleted], [seen.data, seen.deleted])) from = { base: 0, old: seen.data, apart: true };
        o.put({ ...value, ...from, dirty: true } as Row, k);
      } catch (error) { stop(error); }
    };
    else if (v === undefined) o.delete(k);
    else {
      if (store === 'local' && k === 'live') {
        // H05 có thể vừa ghi giữa lúc S08 đọc lại và lúc S03 mở lại.
        const a = (v as { data: Live }).data;
        if (a.s.fin) {
          const key = 'session/' + a.id;
          const queued = now.find(([n]) => n === 'docs|' + key)?.[1].v as Row | undefined;
          s('docs').get(key).onsuccess = e => {
            try {
              const current = (e.target as IDBRequest<Row | undefined>).result;
              const ownEnd = queued && !queued.deleted && same(queued.data, expect);
              if (current?.deleted || (expect && !ownEnd && (!current || !matchesFinish(expect, current.data as Session))))
                return stop(new Clash('buổi vừa thay đổi'));
              const joint = merged.get(key);
              if (!ownEnd || !joint || same(joint.data, expect)) {
                o.put(v,k);
                return;
              }
              if (joint.deleted || joint.blocked) return stop(new Clash('buổi vừa thay đổi'));
              let aligned: Live | null = null;
              try { aligned = adopt(a, joint.data as Session); } catch { /* mâu thuẫn thì cũng chặn */ }
              if (!aligned) return stop(new Clash('hiệp đã đổi làm sai tổng'));
              joint.live = aligned;
              o.put({ id: 'live', data: aligned },k);
            } catch (error) { stop(error); }
          };
          continue;
        }
      }
      o.put(v, k);
    }
  }
}
/** Phần chưa ghi được của buổi tập: buổi đang tập và các buổi vừa kết thúc. */
const ours = (n: string) => n === LIVE || n.startsWith('docs|session/');
export const held = () => [...wait].filter(([n]) => ours(n)).map(([, w]) => (w.v as { data: unknown } | undefined)?.data);
/** Bỏ phần đó, và câu hỏi lưu plan sinh ra cùng nó, để dùng bản trong kho. Cài đặt, plan và bản nháp đang chờ ghi thì giữ. */
export const drop = () => { for (const n of [...wait.keys()]) if (ours(n) || n.startsWith('local|ask:')) wait.delete(n); };

/** Ghi trọn cùng một giao dịch, gồm cả phần còn thiếu từ trước. 'wait' là chưa ghi được, 'clash' là cửa sổ khác đã ghi buổi đang tập: cả hai đều để phần đó trong bộ nhớ tạm. */
export async function write(list: Write[]): Promise<{ status: 'ok' | 'wait' | 'clash' | 'newer'; merged: Resolution[]; /** Một lệnh ghi treo từ trước đã bị bỏ vì dữ liệu do bản mới hơn ghi. */ dropped?: boolean }> {
  for (const w of list) if (w.store === 'docs' && !fits(w.data)) throw new Error('quá lớn');
  const prior = new Map<string, Pending | undefined>();
  for (const w of list) {
    const [k, v] = w.store === 'docs' ? [`${w.kind}/${w.id}`, { kind: w.kind, id: w.id, data: w.data, deleted: !!w.deleted, op: crypto.randomUUID() }] : [w.k, w.v];
    const key = `${w.store}|${k}`;
    // Dấu so sánh chỉ thuộc hàng chờ, giữ qua lần ghi hiệp tiếp theo nếu mở lại chưa xuống kho.
    const expect = key === LIVE && v && w.store === 'local' ? w.expect ?? wait.get(key)?.expect : undefined;
    // Lần ghi trước chưa xuống kho thì bản gốc vẫn là bản mà lần đó đã thấy.
    const before = wait.get(key), seen = w.store === 'docs' ? (before ? before.seen : w.seen) : undefined;
    if (!prior.has(key)) prior.set(key, before);
    wait.set(key, { store: w.store, k, v, expect, seen, ...(w.store === 'docs' && (w.answers ? { answers: w.answers } : before?.answers ? { answers: before.answers, after: [...before.after ?? [], (before.v as Row).data] } : {})) });
  }
  for (let dropped = false; ;) {
    const p = flush();
    try {
      const merged = await late(p);
      return { status: wait.size ? 'wait' : 'ok', merged, dropped };
    } catch (e) {
      // Giao dịch có thể hoàn tất sau hạn chờ của giao diện.
      void p.then(heard, () => {});
      if (e instanceof Newer && !prior.has(e.key) && wait.delete(e.key)) { dropped = true; continue; } // lỗi của lệnh cũ, không được kéo lệnh này theo
      if (e instanceof Newer) { // bỏ trọn lệnh này, để bản nháp và câu hỏi đi kèm còn nguyên, và để nó không chặn những lệnh ghi sau
        for (const [key, was] of prior) if (was) wait.set(key, was); else wait.delete(key);
        wait.delete(e.key); return { status: 'newer', merged: [] };
      }
      console.warn('Chưa ghi được xuống máy', e);
      return { status: e instanceof Clash ? 'clash' : 'wait', merged: [], dropped };
    }
  }
}

/** locals: bản nháp và câu hỏi lưu plan, mỗi mục là { id, data } như trong tệp sao lưu. */
export interface Loaded { docs: Row[]; live: unknown; locals: { id: string; data: unknown }[]; device: unknown; seeded: unknown; me: unknown; rev: unknown; /** Mã các ảnh có trên máy. */ photos: string[] }
export const load = () => late(tx<Loaded>('readonly', (s, out) => {
  const r: Loaded = { docs: [], live: undefined, locals: [], device: undefined, seeded: undefined, me: undefined, rev: undefined, photos: [] }; out(r);
  s('img').getAllKeys().onsuccess = (e) => { r.photos = (e.target as IDBRequest<IDBValidKey[]>).result.map(String); };
  s('docs').getAll().onsuccess = (e) => { r.docs = (e.target as IDBRequest).result; };
  s('local').getAll().onsuccess = (e) => { for (const x of (e.target as IDBRequest<Loaded['locals']>).result) if (x.id === 'live') r.live = x.data; else r.locals.push(x); };
  s('meta').get(REV).onsuccess = (e) => { r.rev = (e.target as IDBRequest).result; };
  for (const k of ['device', 'seeded', 'me'] as const) s('meta').get(k).onsuccess = (e) => { r[k] = (e.target as IDBRequest).result; };
}));
/** Ảnh chỉ đọc khi cần, không nạp cả kho lúc mở. Ảnh còn chờ ghi thì lấy từ bộ nhớ tạm. */
export const image = (id: string) => { const w = wait.get(`img|${id}`); return w ? Promise.resolve(w.v as Photo | undefined) : late(tx<Photo | undefined>('readonly', (s, out) => { s('img').get(id).onsuccess = (e) => out((e.target as IDBRequest).result); })); };
export const liveRow = (data: Live | undefined, expect?: Session): Write => ({ store: 'local', k: 'live', expect, v: data === undefined ? undefined : { id: 'live', data } });
/** Bản nháp hoặc câu hỏi trên máy. data là undefined thì xóa. */
export const localRow = (k: string, data?: unknown): Write => ({ store: 'local', k, v: data === undefined ? undefined : { id: k, data } });
