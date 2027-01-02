// Sao lưu và nạp lại (S12, D06A mục 8). Kiểm tra hết trước, rồi ghi trong một giao dịch: trọn hoặc không gì cả.
import { tr } from './i18n.ts';
import { BadFile, NewerFile, clash, fits, readBackup, type Parsed } from './data/check.js';
import { same, takeFile } from './data/merge.js';
import { library } from './library.ts';
import { backup, current, pending, photosOf, transaction, type Row } from './store.ts';
import { DATA_V, type Live, type Plan, type Question, type Sketch } from './types.ts';

/** bad: không phải bản sao lưu hoặc trái với dữ liệu trên máy. newer: tệp của bản ứng dụng mới hơn. update: máy đang giữ mục của bản mới hơn. changed: máy vừa đổi sau lúc xem trước. writing: máy còn phần chưa ghi được. */
export type Why = 'bad' | 'newer' | 'update' | 'changed' | 'writing';
export class Unusable extends Error { readonly why: Why; constructor(why: Why, cause?: unknown) { super(why, { cause }); this.why = why; } }
interface Side { data: unknown; deleted: boolean }
/** stuck: chỉ giữ được bản đang có. big: gộp xong thì quá dài. live: buổi này đang được tập tiếp. */
export interface Change { key: string; kind: string; id: string; here: Side; file: Side; stuck?: 'big' | 'live' }
export interface Preview { parsed: Parsed; add: Parsed['docs']; diff: Change[]; drafts: number; questions: number; missing: number }

const key = (d: { kind: string; id: string }) => `${d.kind}/${d.id}`;
const versionOf = (d: Row) => (d.data as { v?: number }).v ?? 0;

/** So tệp với bản đang có, dùng chung cho lúc xem trước và ngay trong giao dịch ghi. */
function weigh(f: Parsed, rows: Row[], live: Live | undefined, now: number) {
  const here = new Map(rows.map((d) => [key(d), d])), add: Parsed['docs'] = [], diff: Change[] = [], took = new Map<string, unknown>();
  const odd = clash(f.docs, [...rows.filter((d) => versionOf(d) <= DATA_V), { kind: 'session', id: 'live', data: live?.s }, ...library()]); if (odd) throw new Unusable('bad', odd);
  for (const d of f.docs) {
    const k = key(d), c = here.get(k); if (!c) { add.push(d); continue; }
    if (versionOf(c) > DATA_V) throw new Unusable('update'); // QC-17: không lấy bản cũ đè lên dữ liệu mới hơn
    if (same([c.data, !!c.deleted], [d.data, d.deleted])) continue;
    const change: Change = { key: k, kind: d.kind, id: d.id, here: { data: c.data, deleted: !!c.deleted }, file: { data: d.data, deleted: d.deleted } }; diff.push(change);
    // Bản gộp có giờ sửa mới và dấu xóa của bản đang có, nên có thể dài hơn tệp.
    if (d.kind === 'session' && live?.id === d.id) change.stuck = 'live';
    else { const data = takeFile(d.kind, c.data, d.data, now); if (fits(data)) took.set(k, data); else change.stuck = 'big'; }
  }
  return { add, diff, took };
}

/** Tệp để tải về, kèm những gì nó giữ hộ. Đọc thử ngay bằng đúng bước kiểm tra lúc nạp: tệp không nạp lại được thì không được dùng để cho đăng xuất. */
export async function make() {
  const b = await backup(); let f: Parsed; try { f = readBackup(b.file, DATA_V); } catch (e) { if (e instanceof NewerFile) return b; throw e; }
  for (const x of f.local) try { whole({ ...f, local: [x] }); } catch { const d = x.data as Partial<Sketch & Question>; throw new Broken((d.p ?? d.mine)?.name || tr('chưa đặt tên')); }
  return b;
}
/** Một bản nháp không nạp lại được, ví dụ quá dài. */
export class Broken extends Error { readonly draft: string; constructor(draft: string) { super('draft'); this.draft = draft; } }

/** Bản nháp và câu hỏi lưu plan phải đủ ruột, nếu không S01 và S06 không mở được. Plan bên trong xét bằng đúng quy tắc của plan. */
function whole(f: Parsed) {
  const plans: unknown[] = [];
  for (const { id, data } of f.local) {
    const x = data as Partial<Sketch & Question>;
    if (id.startsWith('ask')) { if (typeof x.plan !== 'string' || !x.plan || !Number.isFinite(x.at)) throw new BadFile(`câu hỏi ${id}`); plans.push(x.base, x.mine); }
    else { if (typeof x.id !== 'string' || !x.id) throw new BadFile(`bản nháp ${id}`); plans.push(...(x.base === null ? [] : [x.base])); const p = x.p as Plan | undefined; if (p?.name) plans.push(p); else plans.push({ ...p, name: 'x' }); } // nháp của buổi mới có thể chưa đặt tên
  }
  readBackup(JSON.stringify({ app: 'tap', v: DATA_V, docs: plans.map((data, n) => ({ kind: 'plan', id: String(n), data: data ?? null, deleted: false })), local: [], img: [] }), DATA_V);
}

export async function preview(file: string): Promise<Preview> {
  let f: Parsed; try { f = readBackup(file, DATA_V); whole(f); } catch (e) { if (e instanceof NewerFile) throw new Unusable('newer'); if (e instanceof BadFile) throw new Unusable('bad', e); throw e; }
  const { docs, local, photos } = await current(), { add, diff } = weigh(f, docs, local.find((x) => x.id === 'live')?.data as Live | undefined, Date.now());
  const fresh = f.local.filter((x) => !local.some((y) => y.id === x.id)), asks = fresh.filter((x) => x.id.startsWith('ask')).length, have = new Set([...photos, ...f.img.map((i) => i.id)]);
  return { parsed: f, add, diff, drafts: fresh.length - asks, questions: asks, missing: new Set(f.docs.flatMap(photosOf).filter((id) => !have.has(id))).size };
}

/** take: các mục lấy bản trong tệp. Giao dịch so lại theo bản đang có lúc đó: có gì khác với lúc xem trước thì không ghi, để người dùng xem lại. */
export async function restore(p: Preview, take: ReadonlySet<string>): Promise<void> {
  if (pending()) throw new Unusable('writing');
  const f = p.parsed, now = Date.now(), shownDiff = new Map(p.diff.map((d) => [d.key, d])), shownAdd = new Set(p.add.map(key));
  await transaction<void>('readwrite', (s, _, stop) => {
    const live = s('local').get('live');
    s('docs').getAll().onsuccess = (e) => {
      try {
        const rows = (e.target as IDBRequest<Row[]>).result, here = new Map(rows.map((d) => [key(d), d])), { add, diff, took } = weigh(f, rows, (live.result as { data: Live } | undefined)?.data, now);
        if (diff.length !== p.diff.length || add.length !== shownAdd.size || add.some((d) => !shownAdd.has(key(d))) || diff.some((d) => { const was = shownDiff.get(d.key); return !was || was.stuck !== d.stuck || !same(was.here, d.here); })) throw new Unusable('changed');
        for (const d of add) s('docs').put({ ...d, base: 0, op: crypto.randomUUID(), dirty: true }, key(d));
        for (const d of diff) if (take.has(d.key) && took.has(d.key)) { const c = here.get(d.key)!; s('docs').put({ ...c, data: took.get(d.key), deleted: d.file.deleted, op: crypto.randomUUID(), dirty: true, old: c.dirty ? c.old : c.data }, d.key); }
        // Bản nháp, câu hỏi và ảnh đang có trên máy thì giữ nguyên.
        const fresh = (store: string, k: string, v: unknown) => { s(store).getKey(k).onsuccess = (x) => { if ((x.target as IDBRequest).result === undefined) s(store).put(v, k); }; };
        for (const x of f.local) fresh('local', x.id, x);
        for (const i of f.img) fresh('img', i.id, i);
      } catch (error) { stop(error); }
    };
  });
}
