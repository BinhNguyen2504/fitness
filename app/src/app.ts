// Trạng thái của ứng dụng và mọi hành động. Màn hình chỉ đọc trạng thái và gọi hành động.
// Thứ tự bắt buộc của mỗi thay đổi (QC-10): tính bằng quy tắc, ghi xuống máy, rồi mới đổi màn hình.
import { onLang, tr } from './i18n.ts';
import { useSyncExternalStore } from 'react';
import { same } from './data/merge.js';
import { beep, keepAwake, wakeSound } from './device.ts';
import { clock, result } from './fmt.ts';
import { exercise, type Word } from './library.ts';
import { warm } from './model.ts';
import { samePlan, type Trail } from './plan.ts';
import * as R from './rules.ts';
import { SAMPLE_ID, upper1 } from './sample.ts';
import * as store from './store.ts';
import type { Write } from './store.ts';
import { toPlan } from './today.ts';
import { DATA_V } from './types.ts';
import type { Device, Doc, Draft, Item, Live, Past, Plan, Question, Run, Session, Sketch, Load } from './types.ts';
import * as update from './update.ts';

export type Route = { s: 'home' } | { s: 'plan'; id: string } | { s: 'tap' } | { s: 'done' } | { s: 'set' } | { s: 'lib' } | { s: 'history'; month: string } | { s: 'record'; id: string }
  /** S06 và S07. Nội dung đang nhập nằm ở edit và form, không nằm trong lịch sử của trình duyệt. */
  | { s: 'edit' } | { s: 'form' }
  /** tap: mở từ S03, buổi tập vẫn nằm ngay bên dưới. Giá trị là mã buổi, để mục cũ trong lịch sử không mở nhầm sang buổi khác. */
  | { s: 'guide'; ex: string; tap?: string; log?: boolean };
/** Ô tìm và bộ lọc của S05. Rỗng là không lọc. */
export interface Filter { q: string; group: string; gear: string; d3: boolean }
export const NO_FILTER: Filter = { q: '', group: '', gear: '', d3: false };
/** swap là B01b, open là mục đang mở ra. pick là B03: thay mục item, không có item thì thêm bài. into plan là chọn bài cho S06. */
export type Sheet = { k: 'list' } | { k: 'num'; item: string; set: string | null } | { k: 'swap'; open: string | null } | { k: 'pick'; item?: string } | { k: 'pick'; into: 'plan' };
/** S06 đang mở. key là khóa của bản nháp trên máy, base là plan lúc mở, null là buổi mới. */
export interface Edit { key: string; id: string; base: Plan | null; p: Plan; open: string | null; err: 'name' | 'items' | null; trail?: Trail }
/** S07 đang mở. ex là null khi thêm bài mới. */
export interface Form { ex: string | null; own: boolean; was: FormData; d: FormData; err: { name?: string; pics?: string } }
export interface FormData { name: string; by: 'rep' | 'giây'; side: boolean; load: Load; group: string; words: Record<Word, string>; pics: string[] }
/** Hộp thoại về plan và bài tập. h01 lấy hai bản từ bản nháp hoặc câu hỏi có khóa key. */
export type Dlg = { k: 'deleteSession'; instance: string; id: string; seen: Session; changed?: boolean } | { k: 'draft'; id: string | null } | { k: 'discard' } | { k: 'del'; instance: string; id: string; seen: Plan; base: number; changed?: boolean } | { k: 'h01'; instance: string; key: string; seen: Plan; changed?: boolean } | { k: 'gone'; key: string } | { k: 'queue'; instance: string; id: string; seen: Doc; changed?: boolean } | { k: 'restore'; ex: string } | { k: 'delex'; ex: string } | { k: 'used'; name: string };
/** Câu hỏi về buổi đang dở. id là mã buổi được hỏi: buổi dở đã là buổi khác thì câu trả lời không còn giá trị. */
export type Ask = { id: string } & ({ k: 'old' } | { k: 'busy'; plan: string } | { k: 'again' });
export type Way = 'in' | 'out' | 'tab' | '';
export interface State {
  boot: 'loading' | 'ok' | 'fail';
  docs: Doc[];
  live: Live | null;
  /** Bản nháp của S06 và câu hỏi lưu plan, theo khóa trong kho. */
  locals: Record<string, unknown>;
  /** Mã của máy này. */
  me: string;
  edit: Edit | null;
  form: Form | null;
  dlg: Dlg | null;
  run: Run | null;
  device: Device;
  route: Route;
  /** Cách màn hình đang hiện vừa vào: mở tiếp, quay lại, đổi thẻ, hoặc '' khi trình duyệt đã tự vẽ chuyển cảnh. Chỉ dùng cho chuyển động. */
  way: Way;
  lib: Filter;
  sheet: Sheet | null;
  ask: Ask | null;
  /** Buổi vừa kết thúc đang hiện ở S08. */
  /** gone: buổi vừa kết thúc đã bị xóa ở nơi khác (G7-5-01). */
  ended: { a: Live; s: Session; gone?: boolean } | null;
  toast: string;
  undoToast?: () => void;
  /** Câu cho trình đọc màn hình. */
  say: string;
  /** Còn phần chưa ghi được xuống máy. */
  unsaved: boolean;
  /** Cửa sổ khác đã ghi buổi đang tập, thao tác vừa rồi không được ghi. Chứa các kết quả chưa lưu, để người tập ghi lại được. */
  clash: string[] | null;
  /** Buổi đang dở do bản ứng dụng mới hơn tạo (QC-17). */
  newer: boolean;
  /** Đã tải đủ để tập khi mất mạng. */
  ready: boolean | null;
  /** Ảnh có trên máy. */
  photos: string[];
}
export const SAMPLE = import.meta.env.MODE === 'thu';

let S: State = { boot: 'loading', docs: [], live: null, locals: {}, me: '', edit: null, form: null, dlg: null, run: null, device: { count: 5, sound: true, awake: true }, route: { s: 'home' }, way: '', lib: NO_FILTER, sheet: null, ask: null, ended: null, toast: '', say: '', unsaved: false, clash: null, newer: false, ready: null, photos: [] };
const subs = new Set<() => void>();
const set = (p: Partial<State>) => { S = { ...S, ...p }; for (const f of subs) f(); };
export const useApp = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => S);

// ---------- đọc
export const look = (ex: string) => exercise(ex, S.docs);
export const plansOf = (s: State) => s.docs.filter((d): d is Doc<Plan> => d.kind === 'plan' && !d.deleted && (d.data as Plan).v <= DATA_V).sort((a, b) => a.data.made - b.data.made);
/** Tên hiện theo bài trong thư viện. Bài đã bị xóa thì dùng tên đã chép vào buổi. */
export const title = (i: Pick<Item, 'ex' | 'name'>) => look(i.ex)?.name ?? i.name;
export const planOf = (s: State, id: string) => plansOf(s).find((d) => d.id === id)?.data ?? null;
/** Lịch sử, mới nhất trước. Buổi được mở lại để tập tiếp thì không nằm trong lịch sử. */
export const pastOf = (s: State): Past[] => s.docs.filter((d): d is Doc<Session> => d.kind === 'session' && !d.deleted && d.id !== s.live?.id && (d.data as Session).v <= DATA_V).map((d) => ({ id: d.id, s: d.data })).sort((a, b) => b.s.start - a.s.start);
const levels = (k: 'kgs' | 'bands', s: State, none: number[]) => { const v = (s.docs.find((d) => d.kind === 'settings' && !d.deleted)?.data as { f?: Record<string, { v: unknown }> } | undefined)?.f?.[k]?.v; return Array.isArray(v) ? (v as number[]) : none; };
/** Tạ và dây đang có, sửa ở S12. */
export const gear = (s: State) => ({ kgs: levels('kgs', s, [3, 8]), bands: levels('bands', s, [10, 30]) });

// ---------- khóa chạm lặp (QC-01) và hàng việc
let lockTo = 0, busy = false, queue: Promise<unknown> = Promise.resolve();
const lock = () => { lockTo = Date.now() + 1000; };
class Clash extends Error {} // hộp thoại đã báo, chỉ cần dừng hành động
const later = (f: () => unknown) => (queue = queue.then(f).catch((e) => { if (e instanceof Clash) return; console.error(e); toast(tr('Không làm được việc này. Thử lại.')); }));
/** Hành động nằm trong danh sách khóa của QC-01. */
const guarded = <A extends unknown[]>(f: (...a: A) => unknown) => (...a: A) => {
  if (busy || Date.now() < lockTo) return;
  busy = true; void later(() => f(...a)).finally(() => { busy = false; });
};
const queued = <A extends unknown[]>(f: (...a: A) => unknown) => (...a: A) => { void later(() => f(...a)); };

/** Buổi chưa tập được khi mất mạng: thiếu tệp của ứng dụng, hoặc thiếu ảnh của một bài tự thêm trong buổi. */
export const unready = (s: State, p: Plan) => s.ready === false || p.items.some((i) => exercise(i.ex, s.docs)?.pics?.some((x) => !s.photos.includes(x)));
/** Câu hỏi lưu plan còn chờ, buổi cũ trước. Plan đã bị xóa thì không hỏi. */
export const questions = (s: State) => Object.entries(s.locals).filter((x): x is [string, Question] => x[0].startsWith('ask:') && !!planOf(s, (x[1] as Question).plan)).sort((a, b) => a[1].at - b[1].at);

const applyLocals = (l: State['locals'], w: Write[]) => { const ch = w.filter((x) => x.store === 'local' && x.k !== 'live') as { k: string; v?: { data: unknown } }[]; if (!ch.length) return l; const n = { ...l }; for (const { k, v } of ch) if (v) n[k] = v.data; else delete n[k]; return n; };
const apply = (docs: Doc[], w: Write[]) => w.reduce((l, x) => (x.store !== 'docs' ? l : [...l.filter((d) => d.kind !== x.kind || d.id !== x.id), { kind: x.kind, id: x.id, data: x.data, deleted: !!x.deleted, dirty: true, base: docOf(l, x)?.base }]), docs);
const docOf = (l: Doc[], x: { kind: string; id: string }) => l.find((d) => d.kind === x.kind && d.id === x.id);
/** Kèm bản mà màn hình đang giữ, để kho biết dữ liệu của máy khác có vừa về hay không (R14). */
const withSeen = (w: Write[]): Write[] => w.map((x) => { const d = x.store === 'docs' && docOf(S.docs, x); return d && !('seen' in x && x.seen) ? { ...x, seen: { base: d.base ?? 0, data: d.data, deleted: !!d.deleted } } as Write : x; });
/** QC-17. */
const undoneText = (t = 'xóa') => t.split(' và ').map((x) => tr(x)).join(tr(' và '));
export const NEWER = () => tr('Phần này đã được sửa bằng bản ứng dụng mới hơn. Cập nhật ứng dụng rồi sửa lại.');
/** Plan còn đó nhưng do bản ứng dụng mới hơn ghi: không hiện được, và không phải là đã bị xóa. */
export const isNewer = (s: State, id: string) => s.docs.some((d) => d.kind === 'plan' && d.id === id && !d.deleted && (d.data as Plan).v > DATA_V);
let onSaved = () => {};
/** ConnectedApp gắn phần đồng bộ vào đây. Bản chỉ lưu trên máy không có. */
export const whenSaved = (f: () => void) => { onSaved = f; };
// S08 so với bản đầy đủ đã ghi, gồm cả mục ẩn còn cần khi trộn.
function settled(ended: State['ended'], merged: store.Resolution[]) {
  if (!ended) return null;
  const row = merged.find(x => x.id === ended.a.id);
  return row && !row.deleted ? { ...ended, s: row.data as Session } : ended;
}
function settledLive(live: State['live'], merged: store.Resolution[]) {
  return merged.find(x => x.id === live?.id)?.live ?? live;
}
function handleDeletes(merged: store.Resolution[]) {
  for (const row of merged) {
    if (row.deleted) set({ locals: applyLocals(S.locals, [store.localRow('ask:' + row.id)]) });
    if (!row.blocked) continue;
    if (row.blocked === 'asked') { void later(reread); continue; } // tend hỏi lại theo bản đang có
    toast('');
    if (row.blocked === 'active') {
      set({ dlg: null, sheet: null });
      if (S.route.s === 'record' && S.route.id === row.id) back();
      toast(tr`Buổi này đang được tập tiếp ở cửa sổ khác. Chưa ${undoneText(row.undone)}.`);
      void later(reread);
    } else if (row.blocked === 'frame') {
      set({ sheet: null });
      toast(tr`Buổi này vừa được tập tiếp ở cửa sổ khác. Chưa ${undoneText(row.undone)}.`);
    } else {
      set({ sheet: null, dlg: { k: 'deleteSession', instance: crypto.randomUUID(), id: row.id, seen: row.data as Session, changed: row.blocked === 'changed' } });
    }
  }
}
async function commit(w: Write[], next: Partial<State> = {}) {
  const late = S.unsaved, { status: r, merged, dropped } = await store.write(withSeen(w)); // không ghi được thì vẫn đi tiếp, phần đó nằm trong bộ nhớ tạm và có thanh báo
  if (r === 'clash') { set({ clash: unkept(), run: null, sheet: null, ask: null, dlg: null }); throw new Clash(); }
  if (r === 'newer') { set({ unsaved: store.pending() > 0 }); toast(NEWER()); void later(reread); throw new Clash(); }
  const docs = apply(apply(S.docs, w), merged);
  set({ docs, locals: applyLocals(S.locals, w), photos: w.reduce((l, x) => (x.store !== 'img' ? l : x.v ? [...new Set([...l, x.k])].sort() : l.filter((k) => k !== x.k)), S.photos), unsaved: store.pending() > 0, ...next,
    live: settledLive(next.live === undefined ? S.live : next.live, merged),
    ended: settled(next.ended === undefined ? S.ended : next.ended, merged) });
  handleDeletes(merged);
  if (dropped) { toast(NEWER()); void later(reread); } // một lệnh ghi treo từ trước bị từ chối, lệnh này vẫn được ghi
  if (r === 'ok') { mark(); if (late || w.some((x) => x.store === 'docs')) onSaved(); }
  // Xóa từ H05 tự điều hướng. Khi Thử lại gặp dấu xóa từ nơi khác, rời S10 ngay.
  if (merged.length && S.route.s === 'record' && !w.some(x => x.store === 'docs' && x.kind === 'session' && x.deleted)) leaveStale();
  return merged.some(x => x.blocked);
}
/** Số của từng hiệp mà cửa sổ này biết chắc đã nằm trong kho. */
const kept = new Map<string, string>();
const numbers = (x: Draft) => [x.r, x.l, x.kg, x.band].join();
const marked = new WeakSet<Session>(); // dữ liệu không sửa tại chỗ, nên mỗi bản chỉ cần xem một lần
const mark = () => { for (const s of [...pastOf({ ...S, live: null }).map((p) => p.s), S.live?.s, S.ended?.s]) if (s && !marked.has(s)) { marked.add(s); for (const i of s.items) for (const x of i.done) kept.set(x.id, numbers(x)); } };
/** Kết quả đã làm ở cửa sổ này mà chưa vào kho, viết cho người đọc. */
function unkept() {
  const out = new Map<string, string>();
  for (const v of store.held() as (Live | Session | undefined)[]) {
    const s = v && ('s' in v ? v.s : v); if (!s) continue;
    for (const i of R.inOrder(s)) for (const x of R.doneOf(i)) if (kept.get(x.id) !== numbers(x)) out.set(x.id, `${title(i)} ${result(i.calc, x)}`);
    if ('s' in v! && v.half && (S.unsaved || v.half.l !== S.live?.half?.l)) out.set('half', tr`${title(R.current(v))} trái ${v.half.l} giây`);
  }
  return [...out.values()];
}
const keep = (live: Live, next: Partial<State> = {}) => commit([store.liveRow(live)], { live, ...next });
store.onSettle(merged => {
  if (!S.unsaved) return;
  set({ docs: apply(S.docs, merged), live: settledLive(S.live, merged), unsaved: store.pending() > 0, ended: settled(S.ended, merged) });
  handleDeletes(merged);
  if (!S.unsaved) mark();
  if (S.route.s === 'record') leaveStale();
});
export const retry = queued(() => commit([]));

let toastT: ReturnType<typeof setTimeout> | undefined;
function toast(t: string, undoToast?: () => void) {
  clearTimeout(toastT);
  set({ toast: t, undoToast });
  if (t) toastT = setTimeout(() => set({ toast: '', undoToast: undefined }), 4000);
}
const sound = (k: Parameters<typeof beep>[0]) => { if (S.device.sound) beep(k); };

// ---------- điều hướng (QC-16). Mỗi mục lịch sử của trình duyệt nhớ màn hình và độ sâu tính từ S01.
interface Spot { r: Route; d: number }
/** Độ sâu của màn hình đang hiện. Trình duyệt có thể đứng ở mục khác trong chốc lát, xem popstate. */
let here = (history.state as Spot | null)?.d ?? 0;
const scrolls = new Map<number, number>();
history.scrollRestoration = 'manual';
function show(r: Route, y = 0, way: Way = 'tab') {
  if (S.undoToast) toast('');
  if (S.route.s === 'tap' && r.s !== 'tap') S = { ...S, run: null }; // hiệp giây đang chạy thì không ghi
  lock(); set({ route: r, way, sheet: null, ask: null, dlg: null, ...(r.s === 'edit' ? {} : { edit: null }), ...(r.s === 'form' ? {} : { form: null }), ...(r.s === 'done' ? {} : { ended: null }) });
  keepAwake((r.s === 'tap' || (r.s === 'guide' && !!r.tap)) && S.device.awake); requestAnimationFrame(() => scrollTo(0, y));
  if (r.s === 'tap') checkOld(); else idle();
  if (r.s === 'home') checkDraft();
  if (r.s === 'plan' || r.s === 'lib') warm(); // từ hai màn hình này thường sang bài có 3D
}
const stamp = (r: Route) => history.replaceState({ r, d: here } satisfies Spot, '');
function push(r: Route, way: Way = 'in') { scrolls.set(here, scrollY); here++; history.pushState({ r, d: here } satisfies Spot, ''); show(r, 0, way); }
function swap(r: Route) { stamp(r); show(r); }
/** Trình duyệt lùi chậm hơn một nhịp. Hai lần lùi gần như cùng lúc, ví dụ chạm Quay lại đúng khi buổi đang xem vừa bị cửa sổ kia mở lại, sẽ thoát khỏi ứng dụng. Chưa lùi xong thì lần sau bỏ qua. */
let leaving = 0;
const retreat = (n: number) => { if (Date.now() - leaving < 1000) return; leaving = Date.now(); history.go(-n); };
const home = () => { if (here > 0) retreat(here); else show({ s: 'home' }, scrolls.get(0)); };
/** Hướng dẫn mở từ S03 chỉ đúng với buổi và bài đang tập, vì nút Về hiệp lấy số từ đó. */
const fits = (r: Route) => r.s === 'guide' && !!r.tap && r.tap === S.live?.id && r.ex === R.current(S.live).ex;
/** Màn hình cần dữ liệu không còn nữa thì về S01, riêng hướng dẫn mở từ S03 thì về S03 nếu còn buổi dở. */
const valid = (r: Route | undefined): Route => {
  if (r?.s === 'guide' && r.tap && !fits(r)) r = { s: 'tap' };
  if (r?.s === 'record' && !pastOf(S).some(p => p.id === r!.id)) return { s: 'history', month: R.dayOf(Date.now()).slice(0, 7) };
  return !r || (r.s === 'tap' && !S.live) || (r.s === 'done' && !S.ended) || (r.s === 'plan' && !planOf(S, r.id)) || (r.s === 'edit' && !S.edit) || (r.s === 'form' && !S.form) ? { s: 'home' } : r;
};
/** Màn hình đang hiện không còn đúng với dữ liệu vừa đọc thì rời đi. Trả về true nếu có rời. */
/** Buổi không còn trong lịch sử: đang được tập tiếp ở cửa sổ khác, hoặc đã bị xóa. */
export const goneWords = (id: string) => (S.live?.id === id ? tr('Buổi này đang được tập tiếp ở cửa sổ khác.') : tr('Buổi này đã được xóa trên thiết bị khác.'));
const leaveStale = () => { const r = valid(S.route); if (r === S.route) return false; if (S.route.s === 'record') { toast(goneWords(S.route.id)); retreat(1); } else if (r.s === 'tap') retreat(1); else home(); return true; };
/**
 * Mục phía trước còn lại trong lịch sử có thể đã cũ. Nút Tiến chỉ tới được màn hình còn đúng. Ở S03 thì chỉ tới được hướng dẫn của bài đang tập, và không khi đang đếm hay đang giữ.
 * Không tới được thì đưa trình duyệt về mục cũ, màn hình và đồng hồ không đổi gì.
 */
addEventListener('popstate', (e) => {
  leaving = 0;
  const st = e.state as Spot | null, d = st?.d ?? 0; if (S.boot !== 'ok') { here = d; return; }
  if (d === here) return stamp(S.route); // vừa được đưa về đúng mục của màn hình đang hiện
  if (d < here && dirty(S)) { history.go(here - d); return set({ dlg: { k: 'discard' }, sheet: null }); } // giống nút Hủy (QC-16)
  const r = valid(st?.r);
  if (d > here && (r !== st?.r || (S.route.s === 'tap' && (!!S.run || !fits(r))))) return history.go(here - d);
  // Vuốt cạnh màn hình thì trình duyệt đã trượt trang cũ đi rồi, trượt thêm lần nữa sẽ giật.
  const way: Way = (e as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition ? '' : d < here ? 'out' : 'in';
  here = d; if (r !== st?.r) stamp(r); show(r, scrolls.get(d), way);
});

/** S06 hoặc S07 có thay đổi chưa lưu. */
export const dirty = (s: State) => (s.route.s === 'edit' && !!s.edit && !samePlan(s.edit.p, s.edit.base ?? { v: 1, name: '', by: '', made: 0, items: [] })) || (s.route.s === 'form' && !!s.form && !same(s.form.d, s.form.was));
/** Hỏi về đúng hai bản đang có. Bản nào đổi thì là câu hỏi khác, để lần chạm đang dở không trả lời cho bản chưa ai đọc. */
export const askQueue = (d: Doc, changed = false) => set({ dlg: { k: 'queue', instance: crypto.randomUUID(), id: d.id, seen: d, changed } });
/** Plan mà bản nháp hoặc câu hỏi này nói tới. */
const askedPlan = (key: string) => { const l = S.locals[key] as Sketch | Question | undefined; return l && planOf(S, 'plan' in l ? l.plan : l.id); };
export const askH01 = (key: string, changed = false) => { const seen = askedPlan(key); set({ dlg: seen ? { k: 'h01', instance: crypto.randomUUID(), key, seen, changed } : S.locals[key] && key.startsWith('draft') ? { k: 'gone', key } : null }); };
/** Ở S01: bỏ câu hỏi không còn gì để hỏi, hỏi lại khi bản đang hỏi đã đổi, rồi mở câu còn chờ. Chạy theo nhịp đồng hồ, vì câu hỏi có thể phải chờ một hộp thoại khác đóng. */
function tend() {
  const d = S.dlg;
  if (d?.k === 'queue') {
    const x = S.docs.find((y) => y.kind === 'plan' && y.id === d.id);
    if (!x?.theirs) set({ dlg: null }); else if (x !== d.seen && !sameAsk(x, d.seen)) askQueue(x, true);
  } else if (d?.k === 'h01' || d?.k === 'gone') {
    const cur = askedPlan(d.key);
    if (!S.locals[d.key] || !!cur !== (d.k === 'h01')) set({ dlg: null }); else if (d.k === 'h01' && cur !== d.seen && !same(cur, d.seen)) askH01(d.key, true);
  }
  if (!S.dlg && !S.sheet && !S.ask && !S.clash) checkDraft();
}
export const sameAsk = (a: Doc, b: Doc) => same([a.data, !!a.deleted, a.theirs], [b.data, !!b.deleted, b.theirs]);
/** Đã bấm Lưu ở S06, gặp H01 mà đóng ứng dụng, hoặc plan của bản nháp đã bị xóa ở nơi khác: hỏi khi về S01. */
function checkDraft() { const d = Object.entries(S.locals).find(([k, v]) => k.startsWith('draft:') && !isNewer(S, (v as Sketch).id) && ((v as Sketch).asked || !planOf(S, (v as Sketch).id))); if (S.dlg) return; if (d) return askH01(d[0]);
  const q = S.docs.find((x) => x.kind === 'plan' && x.theirs); if (q) askQueue(q); // lần lưu còn trong hàng gửi, nơi lưu đã có bản khác
}
export const back = () => (here > 0 ? retreat(1) : show({ s: 'home' }));
export const openPlan = (id: string) => push({ s: 'plan', id });
/** Thẻ và thanh trái: đổi thẻ không làm dài thêm đường quay lại. */
const tab = (r: Route) => { if (S.route.s === r.s) return; if (here > 0) swap(r); else push(r, 'tab'); };
export const openSettings = () => tab({ s: 'set' });
export const openHistory = () => tab({ s: 'history', month: R.dayOf(Date.now()).slice(0, 7) });
export const changeMonth = (month: string) => { const route = { s: 'history', month } as const; stamp(route); set({ route }); };
export const openRecord = (id: string) => push({ s: 'record', id });
export const openLibrary = () => tab({ s: 'lib' });
export const setFilter = (p: Partial<Filter>) => set({ lib: { ...S.lib, ...p } });
export const openGuide = (ex: string) => { if (S.route.s !== 'guide') push({ s: 'guide', ex, log: S.route.s === 'record', ...(S.route.s === 'tap' && S.live ? { tap: S.live.id } : {}) }); };
export const goHome = home;
export const resume = () => (S.route.s === 'home' ? push({ s: 'tap' }) : swap({ s: 'tap' }));

// ---------- bắt đầu và kết thúc
const begin = async (id: string) => {
  const p = planOf(S, id), a = S.live; if (!p?.items.length) return;
  const w = a ? leave(a, true) : [], past = pastOf({ ...S, docs: apply(S.docs, w), live: null });
  const lost = p.items.find((i) => !look(i.ex)); if (lost) return toast(tr('Buổi này có bài chưa tải về máy.'));
  const live = R.startSession(id, p, (ex) => look(ex)!, past, Date.now());
  await commit([...w, store.liveRow(live)], { live, run: null }); swap({ s: 'tap' });
  void navigator.storage?.persist?.().catch(() => {});
};
/** Đưa buổi đang tập vào lịch sử. Chưa ghi hiệp nào thì buổi mất hẳn, kể cả bản đã lưu trước khi mở lại (CR-01). */
function leave(a: Live, late: boolean): Write[] {
  const data = R.finish(a, Date.now(), late), none = !R.doneSets(a.s);
  if (none) return S.docs.some((d) => d.kind === 'session' && d.id === a.id) ? [{ store: 'docs', kind: 'session', id: a.id, data, deleted: true }] : [];
  // Buổi có thay đổi so với lúc bắt đầu thì để lại câu hỏi cùng lúc với lịch sử, đóng ứng dụng ở S08 vẫn còn thẻ hỏi (A3).
  const mine = toPlan(a), q: Question | undefined = planOf(S, a.s.plan) && !samePlan(mine, a.base) ? { v: DATA_V, plan: a.s.plan, at: a.s.start, base: a.base, mine } : undefined;
  return [{ store: 'docs', kind: 'session', id: a.id, data }, ...(q ? [store.localRow(`ask:${a.id}`, q)] : [])];
}
/** Đọc lại kho trước khi mở một buổi khác, để thấy buổi mà cửa sổ kia vừa bắt đầu và hỏi H04. Đọc lỗi thì đi tiếp, lúc ghi vẫn có kiểm tra. */
const fresh = async () => { if (store.pending()) return; try { take(await read()); } catch (e) { console.warn('Chưa đọc lại được kho', e); } };
export const start = guarded(async (id: string) => {
  await fresh();
  if (S.newer) return toast(tr('Cần cập nhật ứng dụng.'));
  if (S.live) return set({ ask: { k: 'busy', plan: id, id: S.live.id } });
  await begin(id);
});
/** Hành động đang chờ trong hàng có thể chạy sau khi câu hỏi đã đổi, nên xét lại ngay lúc chạy. */
const asked = (k: Ask['k'], id: string) => S.ask?.k === k && S.ask.id === id && S.live?.id === id;
export const startOver = guarded(async (plan: string, id: string) => { if (asked('busy', id)) await begin(plan); });
const end = async (late: boolean) => {
  const a = S.live; if (!a) return; const w = leave(a, late), none = !R.doneSets(a.s);
  await commit([...w, store.liveRow(undefined)], { live: null, run: null, sheet: null, ask: null, ended: none ? null : { a, s: w[0]!.store === 'docs' ? (w[0]!.data as Session) : a.s } });
  if (none) { home(); toast(tr('Buổi chưa ghi hiệp nào nên không lưu.')); } else swap({ s: 'done' });
};
export const finish = guarded(() => end(false));
export const finishOld = queued(async (id: string) => { if (asked('old', id)) await end(true); });
/** Lịch sử có đúng bản đang hiện ở S08. So cả nội dung: hai cửa sổ cùng kết thúc một buổi thì số lần kết thúc bằng nhau mà số hiệp có thể khác. */
const saved = (docs: Doc[], e: { a: Live; s: Session }) => docs.some((d) => d.kind === 'session' && d.id === e.a.id && !d.deleted && same(d.data, e.s));
const reopen = async () => {
  const e = S.ended, a = S.live; if (!e) return; const live = R.reopen(e.a, e.s);
  // Hiệp của bài đã thay vừa bị xóa ở nơi khác: mở lại thì tổng sai, nên để nguyên trong lịch sử (G7-4-13).
  if (!R.holds(e.s, live.s)) { home(); return toast(tr('Buổi này vừa đổi ở cửa sổ khác.')); }
  await commit([...(a ? leave(a, true) : []), store.liveRow(live, e.s), store.localRow(`ask:${live.id}`)], { live }); swap({ s: 'tap' });
};
export const again = queued(async () => {
  if (!S.ended) return;
  await fresh();
  if (S.newer) return toast(tr('Cần cập nhật ứng dụng.'));
  if (!store.pending() && !saved(S.docs, S.ended)) { home(); return toast(tr('Buổi này vừa đổi ở cửa sổ khác.')); }
  if (S.live) return set({ ask: { k: 'again', id: S.live.id } });
  await reopen();
});
export const againOver = guarded(async (id: string) => { if (asked('again', id)) await reopen(); });
export const close = guarded(home);

// ---------- ghi hiệp
const spoken = (a: Live) => { const i = R.current(a), l = R.doneOf(i), d = l.at(-1)!; return tr`Xong hiệp ${l.length} trên ${i.sets}. Đã ghi ${result(i.calc, d)}.`; };
onLang(() => set({ say: '', toast: '', undoToast: undefined })); // câu báo cũ viết bằng ngôn ngữ cũ
const log = async (live: Live) => { await keep(live, { run: null, say: spoken(live) }); lock(); sound('log'); };
export const done = guarded(() => S.live && log(R.record(S.live, S.live.draft, Date.now())));
export const rest = guarded(async () => { if (!S.live) return; await keep(R.goOn(S.live, pastOf(S), Date.now()), { say: tr('Bắt đầu nghỉ.') }); lock(); });
export const noRest = guarded(async () => { if (!S.live) return; await keep(R.goOn(S.live, pastOf(S), null)); lock(); });
let dropped = 0; // nút Hoàn tác hiện đúng chỗ nút Bỏ bên trái: chạm đúp không được bỏ luôn hiệp đã ghi
export const undo = queued(async () => { if (!S.live || Date.now() - dropped < 1000) return; if (S.live.half) dropped = Date.now(); await keep(R.undo(S.live, pastOf(S)), { say: S.live.half ? tr('Đã bỏ bên trái.') : tr('Đã bỏ hiệp vừa ghi.') }); lock(); });
export const openItem = guarded(async (id: string) => { if (!S.live) return; await keep(R.openItem(S.live, id, pastOf(S)), { sheet: null }); lock(); });

// ---------- bài tính giây
const holdFrom = async (at: number, rest: Run['rest']) => { set({ run: { step: 'hold', at, rest } }); lock(); if (S.live?.rest) await keep({ ...S.live, rest: null }); };
export const hold = guarded(async () => {
  const a = S.live; if (!a) return;
  if (!S.device.count) { await holdFrom(Date.now(), a.rest); return sound('go'); }
  set({ run: { step: 'count', at: Date.now(), rest: a.rest }, say: tr('Vào tư thế.') }); lock(); sound('tick');
});
export const cancelCount = guarded(() => { if (S.run?.step === 'count') { set({ run: null }); lock(); } });
export const stop = guarded(async () => {
  const a = S.live, u = S.run; if (!a || u?.step !== 'hold') return;
  const now = Date.now(), t = R.clampTo('r', Math.max(1, Math.floor((now - u.at) / 1000)));
  if (R.current(a).calc[1] && !a.half) { await keep({ ...a, half: { l: t, rest: u.rest } }, { run: null, say: tr`Trái đã giữ ${t} giây.` }); return lock(); }
  await log(R.record(a, { ...a.draft, r: t, ...(a.half ? { l: a.half.l } : {}) }, now, a.half ? a.half.rest : u.rest));
});

// ---------- bảng trượt và hộp thoại
export const openSheet = (sheet: Sheet) => set({ sheet });
export const closeSheet = () => { set({ sheet: null }); lock(); };
export const saveNum = guarded(async (d: Draft) => {
  const a = S.live, n = S.sheet; if (!a || n?.k !== 'num') return;
  await keep(n.set ? R.editSet(a, n.item, n.set, d, Date.now()) : { ...a, draft: d }, { sheet: null }); lock();
});
export const closeAsk = () => { set({ ask: null }); lock(); };
export const calmOld = queued(async (id: string) => { if (S.live && asked('old', id)) await keep({ ...S.live, calm: Date.now() }, { ask: null }); lock(); });
function checkOld() { if (S.route.s === 'tap' && S.live && !S.ask && R.isOld(S.live, Date.now())) set({ ask: { k: 'old', id: S.live.id }, sheet: null }); }

// ---------- cài đặt của máy
export const setDevice = queued(async (p: Partial<Device>) => { const device = { ...S.device, ...p }; await commit([{ store: 'meta', k: 'device', v: device }], { device }); });
export const tryBeep = () => beep('mark');

// ---------- nhịp đồng hồ. Mọi số đều tính từ giờ đã lưu, nhịp chỉ để vẽ lại và phát âm.
let prev = Date.now();
const beats = new Set<() => void>();
/** Giờ hiện tại, chỉ vẽ lại đúng thành phần đang dùng nó. */
export const useNow = () => useSyncExternalStore((f) => { beats.add(f); return () => beats.delete(f); }, () => prev);
function beat() {
  const from = document.hidden ? 0 : prev, now = Date.now(), a = S.live, u = S.run; prev = now;
  if (S.boot === 'ok' && S.route.s === 'home' && !busy && !document.hidden) tend();
  if (u?.step === 'count') {
    const left = (t: number) => Math.ceil(S.device.count - (t - u.at) / 1000);
    if (left(now) <= 0) { if (now - from < 1500) sound('go'); void later(() => S.run === u && holdFrom(u.at + S.device.count * 1000, u.rest)); }
    else if (left(from) !== left(now) && now - from < 1500) sound('tick');
  } else if (u && a) {
    const i = R.current(a); if (R.crossed(u.at, [i.lo], from, now).length) { sound('mark'); set({ say: tr('Đã đủ mục tiêu.') }); }
  } else if (a?.rest) {
    for (const m of R.crossed(a.rest.at, R.marks(a.rest), from, now)) { sound('mark'); set({ say: tr`Đã nghỉ đủ ${clock(m)}.` }); }
  }
  for (const f of beats) f();
  if (missed && !occupied()) { missed = false; void later(reread); }
}

// ---------- mở ứng dụng và quay lại từ nền
const DEVICE: Device = { count: 5, sound: true, awake: true };
async function read() {
  const l = await store.load(), live = l.live as Live | undefined, newer = !!live && live.v > DATA_V;
  return { docs: l.docs.map(({ kind, id, data, deleted, dirty, base, theirs, old }) => ({ kind, id, data, deleted, dirty, base, ...(theirs ? { theirs, old } : {}) })) as Doc[], live: newer ? null : live ?? null, newer, me: (l.me as string | undefined) ?? '',
    locals: Object.fromEntries(l.locals.filter((x) => (x.data as { v: number }).v <= DATA_V).map((x) => [x.id, x.data])) as State['locals'], device: { ...DEVICE, ...(l.device as Partial<Device> | undefined) }, seeded: l.seeded, rev: l.rev, photos: l.photos };
}
type Got = Awaited<ReturnType<typeof read>>;
/** Câu hỏi còn đúng với buổi vừa đọc từ kho không. Không còn thì bỏ, checkOld và lần bấm sau sẽ hỏi lại đúng buổi. */
const still = (live: Live | null) => { const q = S.ask; return q && live?.id === q.id && (q.k !== 'old' || R.isOld(live, Date.now())) ? q : null; };
const take = ({ seeded: _, rev, ...l }: Got, more: Partial<State> = {}) => { store.trust(rev); set({ ...l, ask: still(l.live), ...more }); mark(); };
export async function boot() {
  set({ boot: 'loading' });
  try {
    const l = await read(), { seeded } = l; take(l); if (!l.me) { const me = crypto.randomUUID(); await commit([{ store: 'meta', k: 'me', v: me }], { me }); }
    if (SAMPLE && !seeded && !plansOf(S).length) await commit([{ store: 'docs', kind: 'plan', id: SAMPLE_ID, data: upper1 }, { store: 'meta', k: 'seeded', v: 1 }]);
  } catch (e) { console.error(e); return set({ boot: 'fail' }); }
  const r: Route = S.live ? { s: 'tap' } : valid((history.state as Spot | null)?.r); set({ boot: 'ok' });
  if (r.s === 'tap' && !here) { stamp({ s: 'home' }); return push(r); }
  // S01 luôn ở đầu, S03 luôn ngay trên S01. Tải lại ở màn hình sâu hơn thì lùi về đó, popstate ghi lại mục ấy.
  const d = r.s === 'home' ? 0 : r.s === 'tap' ? 1 : here, n = d - here; here = d; if (n) history.go(n); else stamp(r); show(r);
}
/** Cửa sổ khác của cùng ứng dụng có thể vừa ghi. Đang có việc dở trên màn hình này thì giữ bản này. */
/** S08 đang hỏi H04 thì vẫn phải xét lại câu hỏi. */
const occupied = () => !!(S.run || S.sheet || (S.ended && !S.ask));
/** Có dữ liệu mới mà lúc đó đang dở tay. Nhịp đồng hồ đọc lại ngay khi rảnh. */
let missed = false;
/** S08 giữ nguyên bản đang hiện, nhưng phải biết buổi đó vừa bị xóa ở nơi khác để không còn ghi là đã lưu. */
const erased = async () => { const e = S.ended; if (!e || e.gone) return; const { docs } = await read(); if (S.ended === e && (docs as Doc[]).some((d) => d.kind === 'session' && d.id === e.a.id && d.deleted)) set({ ended: { ...e, gone: true } }); };
const reread = async () => {
  if (S.boot !== 'ok') return; if (store.pending()) return commit([]); if (occupied()) { missed = true; return erased(); }
  const l = await read(); if (same(l.live, S.live) && same(l.docs, S.docs) && same(l.locals, S.locals) && same(l.device, S.device) && same(l.photos, S.photos)) return store.trust(l.rev);
  take(l, { sheet: null }); leaveStale(); if (S.route.s === 'home') tend();
};
/** Kho vừa nhận dữ liệu từ máy khác. */
export const refresh = () => { void later(reread); };
/** Ghi nốt phần chưa ghi được. false là vẫn còn. */
export const flush = async () => { if (store.pending() && !S.clash) await later(() => store.pending() ? commit([]) : undefined); return !store.pending(); };
/** Sau khi báo cửa sổ khác đã ghi: bỏ phần chưa ghi của buổi tập ở đây, dùng bản trong kho. S08 chỉ ở lại khi buổi đó thật sự đã lưu. */
export const reload = queued(async () => {
  if (!S.clash) return; const l = await read(), e = S.ended; store.drop();
  take(l, { clash: null, ended: e && saved(l.docs as Doc[], e) ? e : null, unsaved: store.pending() > 0, ...(store.pending() ? { device: S.device } : {}) }); lock();
  if (store.pending()) { await commit([]); if (!store.pending()) take(await read()); } // cài đặt, plan đang chờ ghi không liên quan tới buổi tập, ghi luôn
  if (!leaveStale()) checkOld();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  beat(); void later(reread).then(checkOld); void update.look();
});

// ---------- bản ứng dụng mới (QC-17): chỉ thay khi đứng ở S01, không có buổi dở, không có gì chưa ghi
const free = () => S.boot === 'ok' && S.route.s === 'home' && !S.live && !S.unsaved && !S.clash && !S.sheet && !S.ask && !S.dlg && !busy;
const idle = () => { if (free()) update.take(free); };
/** Cho plans.ts: phần soạn buổi, đổi bài và bài tự thêm nằm riêng ở đó. */
export const kit = { get s() { return S; }, set, commit, keep, queued, guarded, push, swap, home, toast, lock, fresh, /** Lùi n màn hình. */ up: (n: number) => (here >= n ? retreat(n) : home()) };
export function run() {
  document.addEventListener('click', () => { if (S.device.sound) wakeSound(); }, true);
  setInterval(beat, 200);
  void boot(); void update.begin((ready) => set({ ready }), idle);
}
