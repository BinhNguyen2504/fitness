// Gửi và kéo tài liệu (D06A mục 4 đến 4.3). Viết lại từ spikes/offline-sync/public/store.js đã duyệt ở G6, trên kho của ứng dụng.
// Tệp này không biết đăng nhập hay giao diện: app.ts và ConnectedApp đưa vào qua Host và Link.
import { ledger, fits } from './data/check.js';
import { same, settle } from './data/merge.js';
import { samePlan } from './plan.ts';
import { holds } from './rules.ts';
import { EMPTY, UP, image, photosOf, transaction, type Remote, type Row } from './store.ts';
import { DATA_V, type Photo } from './types.ts';
import type { Live, Session } from './types.ts';

/** Vì sao cả lượt dừng. auth: phải đăng nhập lại. empty: nơi lưu trống mà máy có dữ liệu. storage: máy còn phần chưa ghi xuống. */
export type Problem = 'offline' | 'service' | 'auth' | 'empty' | 'storage';
export class Stop extends Error { readonly why: Problem; constructor(why: Problem) { super(why); this.why = why; } }
/** Vì sao riêng một mục nằm lại. frame: trộn xong thì tổng số hiệp sai (G7-4-13). photo: ảnh quá lớn hoặc sai loại. store: kho ảnh không nhận, không phải lỗi của ảnh. */
export type Reason = 'calc' | 'big' | 'frame' | 'photo' | 'store' | 'other';
/** Nơi lưu hoặc bước trộn không nhận chính mục này. Mục khác vẫn đi tiếp. */
export class Refused extends Error { readonly reason: Reason; constructor(reason: Reason) { super(reason); this.reason = reason; } }
class Moved extends Error {}

export interface Link {
  call(name: 'sync_info' | 'push_doc' | 'pull_docs', body: object): Promise<unknown>;
  /** Ảnh không bao giờ đổi nội dung, nên ảnh đã có ở nơi lưu cũng là gửi xong. */
  put(photo: Photo): Promise<void>;
  /** null là nơi lưu không có ảnh này. */
  get(id: string): Promise<Photo | null>;
}
export interface Host {
  /** Ghi nốt phần còn trong bộ nhớ tạm. Trả về false khi vẫn chưa ghi được. */
  flush(): Promise<boolean>;
  /** Kho vừa đổi vì có dữ liệu từ máy khác, hoặc vì một mục đã gửi xong. */
  changed(): void;
}
/** data: bản đang nằm lại, để gọi đúng tên mục. */
export interface Left { kind: string; id: string; data: unknown; reason: Reason }
export interface Status {
  busy: boolean;
  /** Lần gần nhất gửi và nhận xong hết. */
  at: number | null;
  problem: Problem | null;
  /** Mục của máy này không gửi được. */
  refused: Left[];
  /** Mục ở nơi lưu chưa nhận, vì cách tính khác với thứ đang có trên máy. */
  held: Left[];
  /** Có dữ liệu do bản ứng dụng mới hơn ghi (QC-17). */
  outdated: boolean;
  /** Buổi đang tập tiếp còn bản của máy khác chờ nhận. */
  later: boolean;
}
interface Info { epoch: string; empty: boolean }
type Pushed = { gone?: true; moved?: true } | ({ ok: boolean; epoch: string; mine: number; seq: number } & Remote);
interface Pulled { epoch: string; rows: (Remote & { kind: string; id: string; seq: number })[] }

const key = (x: { kind: string; id: string }) => `${x.kind}/${x.id}`;
const versionOf = (data: unknown) => (data as { v?: number }).v ?? 0;
const clean = (r: Remote) => ({ base: r.version, data: r.data, deleted: r.deleted, dirty: false, old: undefined, theirs: undefined, sent: undefined, apart: undefined });
/** Plan giống nhau khi cùng tên và cùng các dòng. Mỗi máy tự ghi tên máy vào plan, nên so cả tài liệu thì hai bản giống hệt vẫn bị hỏi. */
const join: typeof settle = (kind, mine, theirs) => (kind === 'plan' && (mine.deleted && theirs.deleted || !!mine.deleted === !!theirs.deleted && samePlan(mine.data, theirs.data)) ? theirs : settle(kind, mine, theirs));
const isDoc = (r: Partial<Remote>) => typeof r.version === 'number' && typeof r.deleted === 'boolean' && !!r.data && typeof r.data === 'object';

/** Cách tính của mọi thứ đang có trên máy, kể cả buổi đang tập, trừ một mục. Bản mới hơn ứng dụng có thể ghi theo dạng khác nên không so. */
function book(docs: Row[], live: Live | undefined, except?: string) {
  const b = ledger();
  for (const d of docs) if (key(d) !== except && !(versionOf(d.data) > DATA_V)) b.add(d);
  if (live) b.add({ kind: 'session', id: 'live', data: live.s });
  return b;
}
const liveOf = (r: IDBRequest) => (r.result as { data: Live } | undefined)?.data;

/** have: ảnh có trên máy. up: ảnh đã ở nơi lưu, kèm đợt lúc gửi. */
interface Local { epoch?: string; seq: number; rows: Row[]; empty: boolean; have: Set<string>; up: Record<string, string> }
const local = () => transaction<Local>('readonly', (s, out) => {
  const r: Local = { seq: 0, rows: [], empty: false, have: new Set(), up: {} }; out(r);
  s('img').getAllKeys().onsuccess = (e) => { r.have = new Set((e.target as IDBRequest<IDBValidKey[]>).result.map(String)); };
  s('meta').get(UP).onsuccess = (e) => { r.up = (e.target as IDBRequest).result ?? {}; };
  s('meta').get(EMPTY).onsuccess = (e) => { r.empty = !!(e.target as IDBRequest).result; };
  s('meta').get('epoch').onsuccess = (e) => { r.epoch = (e.target as IDBRequest).result; };
  s('meta').get('seq').onsuccess = (e) => { r.seq = (e.target as IDBRequest).result ?? 0; };
  s('docs').getAll().onsuccess = (e) => { r.rows = (e.target as IDBRequest).result; };
});
/** Nhớ rằng nơi lưu đang trống, để đăng xuất không xóa bản cuối cùng. */
const mark = (empty: boolean) => transaction<void>('readwrite', (s) => { if (empty) s('meta').put(true, EMPTY); else s('meta').delete(EMPTY); });
/** Ảnh đã có ở cả hai nơi. photo: ảnh vừa tải về, ghi cùng lúc. */
const keepPhoto = (id: string, epoch: string, photo?: Photo) => transaction<void>('readwrite', (s) => { if (photo) s('img').put(photo, id); s('meta').get(UP).onsuccess = (e) => { s('meta').put({ ...(e.target as IDBRequest).result, [id]: epoch }, UP); }; });
/** Ảnh nơi lưu không có, và lúc hỏi. Không hỏi lại ở mọi lượt. */
const absent = new Map<string, number>(), AGAIN = 600_000;
const rowOf = (k: string) => transaction<Row | undefined>('readonly', (s, out) => { s('docs').get(k).onsuccess = (e) => out((e.target as IDBRequest).result); });

/** f nhận bản đang có lúc ghi. fit: nội dung đó có khớp cách tính với phần còn lại của máy. active: buổi này đang được tập tiếp. */
const change = (x: Row, f: (c: Row, fit: (data: unknown) => boolean, active: boolean) => Row) => transaction<void>('readwrite', (s, _, stop) => {
  const k = key(x), live = s('local').get('live');
  s('docs').getAll().onsuccess = (e) => {
    try {
      const docs = (e.target as IDBRequest<Row[]>).result, c = docs.find((d) => key(d) === k), now = liveOf(live); if (!c) return;
      s('docs').put(f(c, (data) => same(data, c.data) || !book(docs, now, k).odd({ kind: x.kind, id: x.id, data }), x.kind === 'session' && now?.id === x.id), k);
    } catch (error) { stop(error); }
  };
});

/**
 * Sang đợt mới: mọi tài liệu từng đồng bộ gửi lại từ phiên bản 0 để nơi lưu so nội dung. Đọc ngay trong giao dịch nên không đè lên
 * lần sửa vừa ghi. Lần ghi còn chờ giữ nguyên mã, để lần gửi mất trả lời không bị ghi hai lần. Câu hỏi H01 của đợt cũ bị bỏ.
 */
const rebase = (epoch: string) => transaction<void>('readwrite', (s) => {
  // Dấu đã gửi của ảnh cũng bỏ: nơi lưu mất dữ liệu thì có thể mất cả ảnh, mà mã đợt chỉ đổi từ lần ghi đầu tiên. Ảnh còn ở đó thì gửi lại vẫn tính là xong.
  // Dấu nơi lưu trống chỉ bỏ cùng lúc với việc đánh dấu chờ gửi, để không có lúc nào máy tưởng mọi thứ đã an toàn.
  s('meta').put(epoch, 'epoch'); s('meta').put(0, 'seq'); s('meta').delete(UP); s('meta').delete(EMPTY);
  s('docs').getAll().onsuccess = (e) => { for (const x of (e.target as IDBRequest<Row[]>).result) if (x.base > 0 || x.theirs) s('docs').put({ ...x, base: 0, old: undefined, theirs: undefined, sent: undefined, apart: undefined, op: x.dirty ? x.op : crypto.randomUUID(), dirty: true }, key(x)); };
});
/** Chính máy này mở đợt mới khi ghi mục đầu tiên. Chỉ nhận đợt đó khi không còn tài liệu nào mang số của đợt cũ, còn thì lần sau so lại toàn bộ. */
const adopt = (epoch: string) => transaction<void>('readwrite', (s) => { s('docs').getAll().onsuccess = (e) => { if ((e.target as IDBRequest<Row[]>).result.some((x) => x.base > 0)) return;
  // Ảnh vừa gửi ngay trước mục đầu tiên thì thuộc luôn đợt này.
  const was = s('meta').get('epoch'); s('meta').get(UP).onsuccess = (x) => { const up = (x.target as IDBRequest<Record<string, string> | undefined>).result ?? {}; s('meta').put(Object.fromEntries(Object.entries(up).map(([k, v]) => [k, v === was.result ? epoch : v])), UP); s('meta').put(epoch, 'epoch'); };
}; });

/** Một lượt gửi rồi kéo. */
class Pass {
  readonly refused = new Map<string, Left>();
  readonly held = new Map<string, Left>();
  outdated = false;
  /** Có bản của máy khác đang chờ buổi đang tập kết thúc. */
  later = false;
  changed = false;
  private readonly link: Link;
  constructor(link: Link) { this.link = link; }

  async run(resend: boolean) {
    const info = await this.link.call('sync_info', {}) as Info; if (typeof info?.epoch !== 'string') throw new Stop('service');
    let mine = await local();
    const empty = !resend && info.empty && mine.rows.some((d) => d.base > 0); if (empty) { if (!mine.empty) await mark(true); throw new Stop('empty'); }
    if (resend || mine.epoch !== info.epoch) { await rebase(info.epoch); mine = await local(); } else if (mine.empty) await mark(false);
    for (const x of mine.rows) if (x.dirty && !x.theirs) {
      try { await this.push(x); } catch (e) { if (!(e instanceof Refused)) throw e; this.refused.set(key(x), { kind: x.kind, id: x.id, data: x.data, reason: e.reason }); }
    }
    // Bài đã gửi từ trước mà ảnh thì chưa, ví dụ sau khi nạp bản sao lưu hoặc sang đợt mới.
    for (const x of mine.rows) if (!x.dirty) try { await this.photos(x); } catch (e) { if (!(e instanceof Refused)) throw e; this.refused.set(key(x), { kind: x.kind, id: x.id, data: x.data, reason: e.reason }); }
    await this.pull();
    await this.fetch();
  }

  /** Ảnh phải tới nơi trước tài liệu dẫn tới nó, để máy kia không nhận một bài thiếu ảnh. */
  private async photos(x: Row) {
    const ids = photosOf(x); if (!ids.length) return;
    const { epoch, up } = await local();
    for (const id of ids) if (up[id] !== epoch) { const p = await image(id); if (p) { await this.link.put(p); await keepPhoto(id, epoch!); } }
  }
  private async fetch() {
    const { epoch, rows, have } = await local();
    for (const id of new Set(rows.flatMap(photosOf))) if (!have.has(id) && !(Date.now() - (absent.get(id) ?? 0) < AGAIN)) {
      const p = await this.link.get(id); if (p) { await keepPhoto(id, epoch!, p); this.changed = true; } else absent.set(id, Date.now());
    }
  }

  private async push(x: Row) {
    for (let turn = 0; turn < 5; turn++) {
      await this.photos(x);
      const { epoch } = await local();
      // Nhớ bản plan sắp gửi. Mất trả lời rồi sửa tiếp thì vẫn nhận ra bản ở nơi lưu là của chính máy này, không hỏi H01 với chính mình.
      if (x.kind === 'plan') await change(x, (c) => (c.op === x.op ? { ...c, sent: [...(c.sent ?? []).filter((d) => !same(d, { data: x.data, deleted: !!x.deleted })), { data: x.data, deleted: !!x.deleted }].slice(-5) } : c));
      const r = await this.link.call('push_doc', { p_kind: x.kind, p_id: x.id, p_base: x.base, p_op: x.op, p_data: x.data, p_deleted: !!x.deleted, p_epoch: epoch ?? null }) as Pushed;
      if ('gone' in r && r.gone) { await mark(true); throw new Stop('empty'); }
      if ('moved' in r && r.moved) throw new Moved();
      if (!('ok' in r) || !isDoc(r)) throw new Stop('service');
      if (r.epoch !== epoch) await adopt(r.epoch);
      this.changed = true;
      // Người dùng có thể sửa tiếp trong lúc gửi: chỉ xóa dấu chờ khi vẫn là lần ghi đó. Trả lời trễ có thể kèm bản mới hơn của máy khác:
      // không khớp cách tính, hoặc buổi đang được tập tiếp, thì chỉ ghi nhận lần gửi, để bước kéo xét bản đó.
      if (r.ok) return change(x, (c, fit, active) => (c.op !== x.op ? (c.apart ? c : { ...c, base: r.mine, old: x.data, sent: undefined }) : r.version === r.mine || (!active && versionOf(r.data) <= DATA_V && fit(r.data)) ? { ...c, ...clean(r) } : { ...c, ...clean(r), base: r.mine, data: x.data, deleted: x.deleted }));
      if (versionOf(r.data) > DATA_V) { this.outdated = true; return; }
      let next: 'send' | 'done' = 'done', no: unknown;
      await change(x, (c, fit, active) => {
        if (active) { this.later = true; return c; } // kết thúc buổi rồi mới trộn, để không đổi hiệp ngay dưới tay người đang tập
        if (c.sent?.some((d) => same([d.data, d.deleted], [r.data, r.deleted]))) { next = 'send'; return { ...c, base: r.version, old: r.data, sent: undefined, apart: undefined }; }
        let s: ReturnType<typeof settle> | null;
        try { s = join(x.kind, c, r); } catch { no = new Refused('calc'); return c; }
        if (!s) return { ...c, theirs: { version: r.version, data: r.data, deleted: r.deleted } };
        if (!fits(s.data)) { no = new Refused('big'); return c; }
        if (!fit(s.data)) { no = new Refused('calc'); return c; }
        if (x.kind === 'session' && !s.deleted) {
          const a = c.data as Session, b = r.data as Session;
          if (!holds(a.fin > b.fin ? a : b, s.data as Session)) { no = new Refused('frame'); return c; }
        }
        if (same([s.data, !!s.deleted], [r.data, r.deleted])) return { ...c, ...clean(r) };
        next = 'send';
        return { ...c, base: r.version, data: s.data, deleted: !!s.deleted, op: crypto.randomUUID(), dirty: true, old: r.data, theirs: undefined, sent: undefined, apart: undefined };
      });
      if (no) throw no;
      if ((next as string) === 'done') return;
      const now = await rowOf(key(x)); if (!now?.dirty) return; x = now;
    }
  }

  /** Có dòng chưa nhận thì vị trí lưu lại dừng ngay trước dòng đầu tiên như vậy, để lượt sau xét lại. Lượt này vẫn đọc tiếp các trang sau. */
  private async pull() {
    let { epoch, seq: after } = await local(), stopAt = Infinity;
    for (;;) {
      const p = await this.link.call('pull_docs', { p_after: after }) as Pulled;
      if (!p || !Array.isArray(p.rows) || !p.rows.every(isDoc)) throw new Stop('service');
      if (p.epoch !== epoch) throw new Moved(); // không nhận dòng nào của đợt khác theo số phiên bản cũ
      if (!p.rows.length) return;
      const last = p.rows.at(-1)!.seq;
      await transaction<void>('readwrite', (s, _, stop) => {
        const live = s('local').get('live');
        s('docs').getAll().onsuccess = (e) => {
          try {
            const docs = (e.target as IDBRequest<Row[]>).result, now = liveOf(live), have = new Map(docs.map((c) => [key(c), c])), b = book(docs, now);
            const later = (seq: number) => { stopAt = Math.min(stopAt, seq - 1); };
            for (const r of p.rows) {
              const k = key(r), c = have.get(k), newer = versionOf(r.data) > DATA_V, put = (row: Row) => { s('docs').put(row, k); this.changed = true; };
              if (newer) this.outdated = true;
              if (c?.dirty && this.refused.has(k)) later(r.seq); // bỏ bản đang nằm lại đi thì phải nhận được dòng này
              if (c?.theirs && r.version > c.theirs.version && !newer) { put(join(r.kind, c, r) ? { ...c, ...clean(r) } : { ...c, theirs: { version: r.version, data: r.data, deleted: r.deleted } }); continue; }
              if (newer && c?.dirty && r.version > c.base) later(r.seq); // trả lời H01 xong vẫn phải gặp lại bản này
              if (c && (c.dirty || r.version <= c.base)) continue;
              if (r.kind === 'session' && now?.id === r.id) { this.later = true; later(r.seq); continue; } // đang được tập tiếp: kết thúc rồi mới nhận
              if (!newer && b.odd(r) !== null) { this.held.set(k, { kind: r.kind, id: r.id, data: r.data, reason: 'calc' }); later(r.seq); continue; }
              put({ kind: r.kind, id: r.id, op: c?.op ?? '', ...clean(r) }); // các dòng ở nơi lưu đã khớp nhau từ lúc ghi, nên chỉ cần so với máy
            }
            s('meta').put(Math.min(stopAt, last), 'seq');
          } catch (error) { stop(error); }
        };
      });
      after = last;
    }
  }
}

// ---------- khi nào chạy
const FIRST = 5000, MOST = 300_000, SAVED = 800;
/** scope phân biệt hai nơi lưu khác nhau trên cùng trình duyệt. */
export function createSync(link: Link, host: Host, scope: string) {
  let status: Status = { busy: false, at: null, problem: null, refused: [], held: [], outdated: false, later: false };
  let running: Promise<void> | null = null, again = false, wait = 0, timer: ReturnType<typeof setTimeout> | undefined, on = true;
  const subs = new Set<() => void>(), others = new BroadcastChannel(`tap-sync:${scope}`);
  const patch = (p: Partial<Status>) => { status = { ...status, ...p }; for (const f of subs) f(); };
  const readAt = () => transaction<number | undefined>('readonly', (s, out) => { s('meta').get('synced').onsuccess = (e) => out((e.target as IDBRequest).result); }).then((at) => patch({ at: at ?? null }), () => {});
  const plan = (ms: number) => { clearTimeout(timer); if (on) timer = setTimeout(() => void sync(), ms); };

  async function work(resend: boolean) {
    if (!navigator.onLine) throw new Stop('offline');
    if (!await host.flush()) throw new Stop('storage'); // bản kéo về không được chen vào giữa bản cũ trong kho và bản mới trong bộ nhớ tạm
    // Hai cửa sổ dùng chung kho, nên mỗi lúc chỉ một cửa sổ gửi và kéo.
    await navigator.locks.request(`tap-sync:${scope}`, { signal: AbortSignal.timeout(60_000) }, async () => {
      for (let turn = 0; ; turn++) {
        const pass = new Pass(link);
        try {
          await pass.run(resend && !turn);
          const left = { refused: [...pass.refused.values()], held: [...pass.held.values()], outdated: pass.outdated || (await local()).rows.some((d) => versionOf(d.data) > DATA_V), later: pass.later };
          if (left.refused.length || left.held.length || left.outdated || left.later) return patch(left);
          const at = Date.now(); await transaction<void>('readwrite', (s) => { s('meta').put(at, 'synced'); }); return patch({ ...left, at });
        } catch (e) {
          if (!(e instanceof Moved) || turn > 3) throw e; // đợt đổi giữa chừng thì làm lại từ đầu
        } finally { if (pass.changed) { host.changed(); others.postMessage(null); } }
      }
    });
  }
  function sync(resend = false): Promise<void> {
    if (!on) return Promise.resolve();
    if (running) { again = true; return running; }
    clearTimeout(timer); timer = undefined; patch({ busy: true });
    return (running = work(resend).then(() => { wait = 0; patch({ busy: false, problem: null }); }, (e) => {
      if (!on) return;
      const problem = e instanceof Stop ? e.why : 'service'; if (!(e instanceof Stop)) console.warn('Chưa đồng bộ được', e);
      patch({ busy: false, problem });
      // Hết phiên và nơi lưu trống phải chờ người dùng. Mất mạng và ở nền thì đã có sự kiện gọi lại.
      if (problem !== 'auth' && problem !== 'empty' && navigator.onLine && !document.hidden) { wait = Math.min(MOST, wait * 2 || FIRST); plan(wait); }
    }).finally(() => { running = null; if (on) { const { busy: _, ...rest } = status; others.postMessage(rest); } if (again) { again = false; if (!status.problem) plan(0); } }));
  }
  const now = () => { wait = 0; absent.clear(); return sync(); };
  const seen = () => { if (!document.hidden) void now(); };
  const lost = () => patch({ problem: 'offline' });
  addEventListener('online', now); addEventListener('offline', lost); document.addEventListener('visibilitychange', seen);
  /** null là kho vừa đổi. Còn lại là kết quả của lượt mà cửa sổ kia vừa chạy xong. */
  others.onmessage = (e: MessageEvent<Omit<Status, 'busy'> | null>) => {
    if (!e.data) return host.changed();
    patch(e.data); if (e.data.problem && e.data.problem !== 'auth' && e.data.problem !== 'empty' && !document.hidden && !timer) plan(MOST); // cửa sổ kia có thể đóng trước khi nó kịp thử lại
  };
  void readAt();
  return {
    snapshot: () => status,
    subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
    /** Gửi ngay, mở ứng dụng, đăng nhập lại xong. */
    now,
    /** Vừa lưu: gom các lần lưu sát nhau. */
    saved: () => { if (!status.problem || status.problem === 'storage') plan(SAVED); },
    /** Gửi lại tất cả (S12), khi nơi lưu bị làm trống. */
    resendAll: async () => { await running; wait = 0; return sync(true); },
    stop: () => { on = false; clearTimeout(timer); removeEventListener('online', now); removeEventListener('offline', lost); document.removeEventListener('visibilitychange', seen); others.close(); },
  };
}
export type Sync = ReturnType<typeof createSync>;
