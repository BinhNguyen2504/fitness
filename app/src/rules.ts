// Quy tắc của buổi tập. Hàm thuần: không đọc giờ, kho hay màn hình, nên chạy được trong Node.
import { alive, same, settle, shown, stamp } from './data/merge.js';
import { DATA_V } from './types.ts';
import type { Calc, Draft, Exercise, Item, Live, Past, Plan, Rest, Session, SetLog } from './types.ts';

export const HOUR = 3_600_000;
const uid = () => crypto.randomUUID();
const byPlace = (a: { n: number }, b: { n: number }) => a.n - b.n;

// ---------- giới hạn số (QC-02)
export const LIMIT = { r: [0, 999], l: [0, 999], kg: [0, 300], band: [0, 300], count: [0, 15], sets: [1, 20], lo: [1, 999], hi: [1, 999], r1: [0, 900], r2: [0, 900] } as const;
export type Field = keyof typeof LIMIT;
export const clampTo = (f: Field, v: number) => {
  const [lo, hi] = LIMIT[f], w = f === 'kg' || f === 'band' ? Math.round(v * 100) / 100 : Math.round(v);
  return Math.min(hi, Math.max(lo, w));
};
/** Đọc số gõ tay, nhận cả dấu phẩy và dấu chấm. Không đọc được thì trả null để giữ số cũ. */
export const readNumber = (t: string): number | null => (/^\s*-?\d+([.,]\d*)?\s*$|^\s*[.,]\d+\s*$/.test(t) ? parseFloat(t.replace(',', '.')) : null);

// ---------- đếm (QC-06)
export const doneOf = (i: Item): SetLog[] => i.done.filter(alive).sort(byPlace);
export const inOrder = (s: Session): Item[] => [...s.items].sort(byPlace);
export const open = (s: Session) => inOrder(s).filter((i) => !i.closed);
export const full = (i: Item) => doneOf(i).length >= i.sets;
export const doneSets = (s: Session) => s.items.reduce((n, i) => n + doneOf(i).length, 0);
/** Suất của một mục trong tổng. Mục đã đóng chỉ góp đúng số hiệp đã ghi, phần còn lại đã chuyển sang bài thay. */
const share = (s: Session, i: Item) => (i.closed && (s.end === null || i.fin !== s.fin) ? doneOf(i).length : i.sets);
export const allSets = (s: Session) => s.items.reduce((n, i) => n + share(s, i), 0);
export const percent = (s: Session) => Math.round((doneSets(s) / Math.max(1, allSets(s))) * 100);
export const doneItems = (s: Session) => open(s).filter(full).length;
/** Bài kế tiếp: chưa đủ hiệp, không bị bỏ qua, gần nhất phía sau, hết thì quay lại từ đầu. */
export function nextItem(s: Session, cur: string, from: 'here' | 'after' = 'here'): Item | null {
  const l = inOrder(s), k = l.findIndex((i) => i.id === cur) + (from === 'after' ? 1 : 0);
  return [...l.slice(k), ...l.slice(0, k)].find((i) => !i.closed && !i.skip && !full(i)) ?? null;
}
export const itemOf = (s: Session, id: string) => s.items.find((i) => i.id === id)!;
export const current = (a: Live) => itemOf(a.s, a.cur);

// ---------- lần trước và số điền sẵn (QC-05)
/** Mọi hiệp của một bài trong một buổi, nối các mục theo thứ tự. */
const chain = (items: Item[], ex: string) => items.filter((i) => i.ex === ex).flatMap(doneOf);
/** past xếp mới nhất trước, không gồm buổi đang tập. */
export function lastTime(past: Past[], ex: string, plan: string): SetLog[] | null {
  const had = past.map((p) => ({ plan: p.s.plan, l: chain((shown(p.s) as Item[]).sort(byPlace), ex) })).filter((x) => x.l.length);
  return (had.find((x) => x.plan === plan) ?? had[0])?.l ?? null;
}
/** Hiệp tương ứng ở lần trước, cho hiệp thứ k (từ 0) của mục này. */
export function before(past: Past[], s: Session, i: Item, k: number): SetLog | null {
  const l = lastTime(past, i.ex, s.plan); if (!l) return null;
  const at = chain(inOrder(s).filter((x) => x.n < i.n), i.ex).length + k;
  return l[Math.min(at, l.length - 1)]!;
}
export function draftFor(past: Past[], s: Session, i: Item): Draft {
  const p = before(past, s, i, doneOf(i).length), d: Draft = p ? { r: p.r, kg: p.kg || 0, band: p.band || 0 } : { r: i.lo, kg: i.kg, band: i.band };
  return i.calc[1] ? { ...d, l: p?.l ?? d.r } : d;
}

// ---------- kết quả của một bài (S04)
/** Một lần tập: mọi hiệp của bài trong một buổi, nối các mục theo QC-05. */
export interface Time { id: string; day: string; calc: Calc; sets: SetLog[] }
export function timesOf(past: Past[], ex: string): Time[] {
  return past.flatMap(({ id, s }) => { const l = (shown(s) as Item[]).filter((i) => i.ex === ex).sort(byPlace), sets = l.flatMap(doneOf); return sets.length ? [{ id, day: s.day, calc: l[0]!.calc, sets }] : []; });
}
const count = (d: SetLog) => d.r + (d.l ?? 0);
/** Dây đỡ bớt người, nên dây càng nặng thì hiệp càng nhẹ. */
const hard = (d: SetLog) => d.kg - d.band;
const top = (l: SetLog[], ...by: ((d: SetLog) => number)[]) => [...l].sort((a, b) => { for (const f of by) if (f(b) !== f(a)) return f(b) - f(a); return b.at - a.at; })[0] ?? null;
/** most: số lớn nhất, bằng nhau thì nặng hơn rồi gần hơn. heavy: chỉ có với bài có tạ, bằng nhau thì nhiều rep hơn. */
export function bestOf(times: Time[]) {
  const l = times.flatMap((t) => t.sets), kind = times[0]?.calc[2];
  return { most: top(l, count, hard), heavy: kind === 'đeo' || kind === 'mỗi tay' ? top(l.filter((d) => d.kg > 0), (d) => d.kg, count) : null };
}

// ---------- tìm bài (S05)
/** Bỏ dấu, hoa thường và gạch nối, để “day vai” tìm ra “Đẩy vai”, “pull up” tìm ra “Pull-ups”. */
export const fold = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd').replace(/[-\u2010-\u2015\s]+/g, ' ').trim();
/** Để tìm bài bằng tên ở cả hai ngôn ngữ, và bằng tên cũ trước CR-05 mà người tập đã quen. */
export const names = (e: Pick<Exercise, 'name' | 'alt' | 'was'>) => [e.name, e.alt, e.was].filter(Boolean).join('\n');
export const finds = (name: string, q: string) => { const n = fold(name), k = fold(q); return n.includes(k) || n.replaceAll(' ', '').includes(k.replaceAll(' ', '')); };

// ---------- vòng đời của buổi
export const dayOf = (t: number) => { const d = new Date(t), p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
/** Thứ Hai của tuần chứa ngày này, dạng YYYY-MM-DD. */
export const mondayOf = (day: string) => { const d = new Date(`${day}T12:00:00`); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayOf(d.getTime()); };
/** Buổi này là buổi thứ mấy trong tuần của chính nó, và tuần đó cách tuần của hôm nay mấy tuần. Buổi tập dở Chủ nhật, thứ Hai mới kết thúc thì thuộc tuần trước. */
export function weekPlace(s: Pick<Session, 'day' | 'start'>, past: Past[], today: string) {
  const mon = mondayOf(s.day), nth = past.filter((p) => mondayOf(p.s.day) === mon && p.s.start < s.start).length + 1;
  return { nth, ago: Math.round((Date.parse(mondayOf(today)) - Date.parse(mon)) / 6048e5) };
}
/** Chiều cao cột, cùng một thước tính từ 0. Mọi giá trị bằng 0 thì mọi cột bằng 0. */
export const bars = (v: number[], high: number) => { const max = Math.max(0, ...v); return v.map((x) => max ? Math.round(high * 10 * x / max) / 10 : 0); };

/** Chép nguyên danh sách từ plan (QT-11), kèm tên và cách tính của từng bài. */
export function startSession(planId: string, plan: Plan, look: (ex: string) => Exercise, past: Past[], now: number): Live {
  const items: Item[] = plan.items.map((p, n) => { const e = look(p.ex); return { ...p, plan: p.id, n, name: e.name, calc: [...e.calc] as Calc, orig: p.sets, fin: 1, done: [] }; });
  const s: Session = { v: DATA_V, plan: planId, name: plan.name, start: now, day: dayOf(now), end: null, fin: 0, items };
  return { v: DATA_V, id: uid(), s, base: structuredClone(plan), cur: items[0]!.id, phase: 'work', draft: draftFor(past, s, items[0]!), rest: null, last: null, half: null, adv: false, calm: now, kept: [] };
}

const patch = (s: Session, id: string, f: (i: Item) => Item): Session => ({ ...s, items: s.items.map((i) => (i.id === id ? f(i) : i)) });

/** Ghi một hiệp. rest là đồng hồ nghỉ ngay trước đó, để Hoàn tác trả lại được. */
export function record(a: Live, d: Draft, now: number, rest: Rest | null = a.rest): Live {
  const i = current(a), set: SetLog = { id: uid(), n: i.done.reduce((m, s) => Math.max(m, s.n + 1), 0), r: d.r, ...(i.calc[1] ? { l: d.l ?? d.r } : {}), kg: d.kg, band: d.band, at: now, ed: now, x: 0 };
  return { ...a, s: patch(a.s, i.id, (x) => ({ ...x, done: [...x.done, set] })), last: { item: i.id, set: set.id, rest, draft: a.draft }, rest: null, half: null, phase: 'logged', adv: false };
}

/** Bấm Bắt đầu nghỉ (now là giờ bấm) hoặc Không nghỉ (now là null). Đủ hiệp thì sang bài kế. */
export function goOn(a: Live, past: Past[], now: number | null): Live {
  const i = current(a), next = full(i) ? nextItem(a.s, i.id, 'after') : i, to = next ?? i;
  return { ...a, cur: to.id, adv: to.id !== i.id, phase: 'work', half: null, draft: draftFor(past, a.s, to), rest: now === null ? null : { at: now, lo: i.r1, hi: i.r2 } };
}

export function openItem(a: Live, id: string, past: Past[]): Live {
  const s = patch(a.s, id, ({ skip: _, ...i }) => i);
  // Chọn lại đúng bài đang mở thì không có gì đổi: giữ bên trái đã xong, số đã chỉnh và dòng Vừa xong.
  if (id === a.cur && a.phase === 'work') return { ...a, s };
  return { ...a, s, cur: id, phase: 'work', half: null, adv: false, draft: draftFor(past, s, itemOf(s, id)) };
}

/** Mục đang nhận phần còn lại của một mục đã đóng. Nhớ mục đã qua, vì buổi dở ghi từ bản 0.3.0 đầu tiên có thể có hai mục trỏ vào nhau. */
export function heirOf(s: Session, id: string): Item | null {
  const seen = new Set([id]), next = [id];
  for (const at of next) for (const x of s.items) if (x.from === at && !seen.has(x.id)) { if (!x.closed) return x; seen.add(x.id); next.push(x.id); }
  return null;
}
/** Mục có mã id sắp mất hoặc vừa được tạo lại: mục nào trỏ tới nó thì trỏ sang to, không có thì thôi. Không mục nào trỏ vào chính nó. */
export const relink = (items: Item[], id: string, to?: string): Item[] => items.map((i) => { if (i.from !== id) return i; const { from: _, ...x } = i; return to && to !== i.id ? { ...x, from: to } : x; });
/** Số hiệp plan còn giao cho mục này, sau khi trừ hiệp đã ghi ở các mục đóng của cùng chỗ. */
export const rightful = (s: Session, i: Item) => i.orig - (i.plan ? s.items.filter((x) => x.closed && x.plan === i.plan && x.id !== i.id).reduce((n, x) => n + doneOf(x).length, 0) : 0);
/** Bài thay chưa có hiệp nào mà trùng bài của mục đóng ngay trước nó thì mục đóng mở lại, khỏi có hai dòng cùng một bài (QC-06). */
export function rejoin(s: Session, id: string): { s: Session; id: string } {
  const i = itemOf(s, id), p = s.items.find((x) => x.id === i.from); if (!p?.closed || p.ex !== i.ex || i.done.length) return { s, id };
  const { closed: _, want: _w, ...rest } = p, back: Item = { ...rest, sets: doneOf(p).length + i.sets }; if (i.want !== undefined && back.sets !== rightful(s, back)) back.want = back.sets;
  return { s: { ...s, items: relink(s.items.filter((x) => x !== i).map((x) => (x === p ? back : x)), i.id) }, id: p.id };
}

/** Bỏ số tạm của bên trái nếu có, không thì bỏ hiệp vừa ghi. */
export function undo(a: Live, past: Past[]): Live {
  if (a.half) return { ...a, half: null };
  const l = a.last;
  if (!l || !canUndo(a)) return a;
  // Hiệp từng nằm trong lịch sử có thể đã tới máy khác, nên phải để lại dấu xóa (QC-10).
  const drop = (done: SetLog[]) => (a.kept.includes(l.set) ? done.map((s) => (s.id === l.set ? { ...s, x: s.x + 1 } : s)) : done.filter((s) => s.id !== l.set));
  let s = patch(a.s, l.item, ({ skip: _, ...i }) => ({ ...i, done: drop(i.done) }));
  const back = { phase: 'work' as const, rest: l.rest, last: null, adv: false }, was = itemOf(s, l.item), heir = was.closed ? heirOf(s, was.id) : null;
  if (!heir) return { ...a, ...back, s, cur: l.item, draft: l.draft };
  // Bài của hiệp đó đã bị thay: hiệp trả cho bài thay. Mục cũ không còn gì thì mất, còn dấu xóa thì ở lại nhưng không hiện.
  s = patch(s, heir.id, ({ skip: _, ...i }) => ({ ...i, sets: i.sets + 1 }));
  if (!was.done.length) s = { ...s, items: relink(s.items.filter((i) => i.id !== was.id), was.id, was.from) };
  const to = rejoin(s, heir.id); return { ...a, ...back, s: to.s, cur: to.id, draft: draftFor(past, to.s, itemOf(to.s, to.id)) };
}

export function editSet(a: Live, item: string, set: string, d: Draft, now: number): Live {
  return { ...a, s: patch(a.s, item, (i) => ({ ...i, done: i.done.map((s) => (s.id === set ? { ...s, ...d, ed: stamp(now, s.ed) } : s)) })) };
}

export const lastSetAt = (s: Session) => Math.max(...s.items.flatMap((i) => doneOf(i).map((x) => x.at)));
/** late: buổi bỏ quên (H03, H04), lấy giờ của hiệp cuối làm giờ kết thúc. */
export function finish(a: Live, now: number, late = false): Session {
  const fin = a.s.fin + 1;
  return { ...a.s, fin, end: late && doneSets(a.s) ? lastSetAt(a.s) : now, items: a.s.items.map(i => {
    if (!i.closed) return { ...i, fin };
    // S03 có thể trả hiệp cho bài thay. Chốt số còn lại lúc kết thúc.
    // Mục chỉ còn dấu xóa thuộc khung cũ, không góp vào tổng của buổi.
    const sets = doneOf(i).length;
    return sets ? { ...i, fin, sets } : { ...i, fin: fin - 1 };
  }) };
}
/**
 * Mở lại buổi vừa kết thúc, đúng chỗ đang đứng lúc bấm Kết thúc. Là phép ngược của finish, nên giữ cả mục đóng chỉ còn dấu xóa.
 * G7-4-15. Khi hết chỗ, dấu đó có thể chưa vào kho. Bỏ nó ra thì lần kết thúc sau thay bản đang chờ và hiệp đã Hoàn tác sống lại.
 */
export function reopen(a: Live, s: Session): Live {
  const see = new Set(shown(s)), live: Live = { ...a, s: { ...s, items: s.items.filter((i) => i.closed || see.has(i)), end: null }, kept: s.items.flatMap(i => i.done.map(x => x.id)) };
  if (live.last && !canUndo(live)) return { ...live, last: null, phase: 'work', adv: false };
  return live;
}
/**
 * G7-4-13. now là was sau khi nhận hiệp từ nơi khác. Chỉ an toàn khi mỗi mục vẫn góp đúng suất cũ và không mục nào thừa hiệp.
 * Suất của mục đã đóng nằm một phần ở bài thay, nên xóa hay khôi phục hiệp của nó ở nơi khác làm tổng sai mà từng hiệp vẫn đúng.
 * Buổi đã kết thúc thì suất đã chốt, xóa bớt không sao, chỉ không được tăng.
 */
export function holds(was: Session, now: Session): boolean {
  const old = new Map(was.items.map((i) => [i.id, i])), ids = new Set(now.items.map((i) => i.id)), ended = now.end !== null;
  const part = (s: Session, i: Item) => (s.end !== null && i.fin !== s.fin && !doneOf(i).length ? 0 : share(s, i)); // mục không hiện thì không góp
  return now.items.every((i) => {
    const o = old.get(i.id), before = o ? part(was, o) : 0, after = part(now, i), n = doneOf(i).length;
    return (ended ? after <= before : after === before) && ((i.closed && !ended) || n <= Math.max(i.sets, o ? doneOf(o).length : 0));
  }) && (ended || was.items.every((i) => ids.has(i.id) || !part(was, i)));
}
/** Đưa các hiệp đã đổi trong lịch sử vào buổi đang tập, giữ khung và thao tác mới của S03. Không an toàn thì trả về null, người gọi phải chặn. */
export function adopt(a: Live, saved: Session): Live | null {
  const all = (settle('session', { data: a.s }, { data: saved }).data as Session).items.flatMap((i) => i.done), sets = new Map(all.map((x) => [x.id, x]));
  const mine = new Set(a.s.items.flatMap((i) => i.done.map((x) => x.id))); if (all.some((x) => alive(x) && !mine.has(x.id))) return null;
  const live: Live = { ...a, s: { ...a.s, items: a.s.items.map((i) => ({ ...i, done: i.done.map((x) => sets.get(x.id)!) })) } };
  if (!holds(a.s, live.s)) return null;
  return live.last && !canUndo(live) ? { ...live, last: null, phase: 'work', adv: false } : live;
}
/** Replaying a timed-out finish can retain older, hidden frame metadata.
 * Compare the entire visible frame and every tombstone. An invisible item
 * with no sets contributes neither. Never change the persisted session. */
export function matchesFinish(expected: Session, saved: Session): boolean {
  if (same(expected, saved)) return true;
  const snapshot = (s: Session) => {
    const items = shown(s), visible = new Set(items);
    const hidden = s.items.filter(i => !visible.has(i) && i.done.length)
      .map(({ id, ex, calc, done }) => ({ id, ex, calc, done }))
      .sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    return { ...s, items, hidden };
  };
  return same(snapshot(expected), snapshot(saved));
}
export function canUndo(a: Live) {
  const last = a.last;
  if (!last) return false;
  const item = a.s.items.find(i => i.id === last.item);
  return !!item && doneOf(item).at(-1)?.id === last.set && (a.phase !== 'logged' || a.cur === last.item);
}
export const minutes = (s: Session) => Math.max(1, Math.round(((s.end ?? s.start) - s.start) / 60_000));
/** H03: bắt đầu quá 12 giờ, và chưa chọn Tập tiếp trong 12 giờ gần đây. */
export const isOld = (a: Live, now: number) => now - a.s.start > 12 * HOUR && now - a.calm > 12 * HOUR;

// ---------- đồng hồ (QC-08)
export const marks = (r: Rest) => [...new Set([r.lo, r.hi])].filter((m) => m > 0);
export function restState(r: Rest, now: number) {
  const t = Math.max(0, (now - r.at) / 1000), hit = marks(r).filter((m) => t >= m);
  return { sec: Math.floor(t), mark: hit.length ? Math.max(...hit) : null };
}
/** Mốc vừa qua giữa hai lần xem giờ. Cách nhau quá lâu là ứng dụng vừa ở nền: chỉ đổi màu, không phát bù âm. */
export const crossed = (at: number, secs: number[], prev: number, now: number, gap = 1500) => (now - prev > gap ? [] : secs.filter((s) => prev < at + s * 1000 && now >= at + s * 1000));
