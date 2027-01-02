// Đổi bài hôm nay (B01b, B03) và phần lưu lại vào plan (QT-15, QC-06, S08). Hàm thuần như rules.ts.
import { same, shown } from './data/merge.js';
import { doneOf, draftFor, full, inOrder, itemOf, nextItem, rejoin, relink, rightful, clampTo } from './rules.ts';
import type { Calc, Exercise, Item, Live, Past, Plan, PlanItem, Session } from './types.ts';

const uid = () => crypto.randomUUID();
export type Goal = Pick<PlanItem, 'lo' | 'hi' | 'kg' | 'band'>;
/** Mục tiêu, tạ, dây cho bài vừa chọn: theo lần gần nhất tập bài đó, chưa có thì mặc định của bài và mức tạ nhỏ nhất đang có. */
export function goalOf(e: Exercise, past: Past[], kgs: number[]): Goal {
  for (const p of past) { const i = (shown(p.s) as Item[]).find((x) => x.ex === e.id && doneOf(x).length), d = i && doneOf(i)[0]; if (i && d) return { lo: i.lo, hi: i.hi, kg: d.kg || 0, band: d.band || 0 }; }
  return { lo: e.lo, hi: e.hi, kg: e.calc[2] === 'đeo' || e.calc[2] === 'mỗi tay' ? kgs[0] ?? 0 : 0, band: 0 };
}

const number = (items: Item[]) => items.map((i, n) => (i.n === n ? i : { ...i, n }));
const withItems = (a: Live, items: Item[]): Live => ({ ...a, s: { ...a.s, items: number(items) } });
/** Mở một mục ở trạng thái chờ tập, giữ đồng hồ nghỉ. */
const goTo = (a: Live, id: string, past: Past[]): Live => ({ ...a, cur: id, phase: 'work', half: null, adv: false, draft: draftFor(past, a.s, itemOf(a.s, id)) });

/** Thay bài. Đã có hiệp thì mục cũ đóng với số hiệp đã ghi, bài mới nhận phần còn lại, tổng không đổi. Thay về bài gốc thì lấy lại thông số gốc. */
export function swapItem(a: Live, id: string, e: Exercise, goal: Goal, past: Past[]): Live {
  const l = inOrder(a.s), k = l.findIndex((i) => i.id === id), old = l[k]; if (!old || old.closed || full(old) || old.ex === e.id) return a;
  const slot = a.base.items.find((p) => p.id === old.plan), home = slot?.ex === e.id ? slot : null, n = doneOf(old).length;
  const { id: _id, skip: _skip, done: _done, ...rest } = old, from = old.done.length ? old.id : old.from ?? old.id;
  // Luôn là mục mới: hiệp đã ghi, kể cả hiệp đã xóa, không được đổi sang bài khác. Riêng bài gốc chưa ghi gì thì về đúng mã cũ.
  const fresh: Item = { ...rest, ...(home ?? goal), ex: e.id, id: home && !a.s.items.some((i) => i.id === home.id) ? home.id : uid(), sec: old.sec, r1: home?.r1 ?? old.r1, r2: home?.r2 ?? old.r2, name: e.name, calc: [...e.calc] as Calc, sets: old.sets - n, from, done: [] };
  if (fresh.id === from) delete fresh.from;
  const shut: Item[] = old.done.length ? [{ ...old, sets: Math.max(1, n), closed: true }] : [];
  // Bài gốc lấy lại mã cũ thì mục từng thay nó không còn trỏ tới mã đó, nếu không hai mục sẽ trỏ vào nhau.
  const b = withItems(a, [...relink(l.slice(0, k), fresh.id), ...shut.flatMap((i) => relink([i], fresh.id)), fresh, ...relink(l.slice(k + 1), fresh.id)]), to = rejoin(b.s, fresh.id), c = withItems({ ...b, s: to.s }, inOrder(to.s));
  return a.cur === id ? goTo(c, to.id, past) : c;
}

const ADDED = 'Thêm hôm nay'; // ghi trong dữ liệu, chỉ dịch lúc hiện
export function addItem(a: Live, e: Exercise, goal: Goal): Live {
  return withItems(a, [...inOrder(a.s), { ...goal, id: uid(), ex: e.id, sec: ADDED, sets: 3, orig: 3, r1: 90, r2: 90, n: 0, name: e.name, calc: [...e.calc] as Calc, fin: a.s.fin + 1, done: [] }]);
}

/** Bỏ qua bài đang mở thì sang bài kế. Không còn bài nào thì đứng lại, màn hình mời kết thúc. */
export function skipItem(a: Live, id: string, on: boolean, past: Past[]): Live {
  const i = itemOf(a.s, id); if (i.closed || full(i)) return a;
  const s: Session = { ...a.s, items: a.s.items.map((x) => { if (x.id !== id) return x; const { skip: _, ...y } = x; return on ? { ...y, skip: true } : y; }) }, b = { ...a, s };
  if (!on || a.cur !== id) return b;
  const to = nextItem(s, id, 'after'); return goTo(b, to?.id ?? id, past);
}

/** Số hiệp hôm nay. Trùng với số tự nhiên của mục, tức phần plan còn lại, thì không tính là tự đổi. */
export function setSets(a: Live, id: string, v: number): Live {
  const i = itemOf(a.s, id), sets = Math.max(doneOf(i).length, clampTo('sets', v)); if (i.closed || sets === i.sets) return a;
  const own = rightful(a.s, i);
  return { ...a, s: { ...a.s, items: a.s.items.map((x) => { if (x.id !== id) return x; const { want: _, ...y } = x; return sets === own ? { ...y, sets } : { ...y, sets, want: sets }; }) } };
}

/** Mỗi bài đi cùng các mục đã đóng ngay trước nó, để thứ tự hiệp của QC-05 không đổi khi kéo. */
function blocks(s: Session) { const out: Item[][] = []; let held: Item[] = []; for (const i of inOrder(s)) if (i.closed) held.push(i); else { out.push([...held, i]); held = []; } if (held.length) out.push(held); return out; }
/** Chuyển một phần tử, và nhận nhóm của chỗ mới. */
export function shift<T extends { sec: string }>(l: T[], from: number, to: number): T[] {
  if (from === to || !l[from] || !l[to]) return l; const x = l[from]!, r = l.filter((_, k) => k !== from); r.splice(to, 0, { ...x, sec: l[to]!.sec }); return r;
}
/** Chỉ khôi phục nhóm khi cả dãy về thứ tự cũ. Ba bài đi cùng nhau vẫn giữ hai hàng xóm của bài giữa. */
function settled(l: Item[], base: Plan): Item[] {
  const open = l.filter(i => !i.closed), sec = new Map<string, string>();
  if (base.items.every((p, n) => open[n]?.plan === p.id)) {
    base.items.forEach((p, n) => sec.set(open[n]!.id, p.sec));
    for (const i of open.slice(base.items.length)) sec.set(i.id, ADDED);
  } else {
    const last = open.findLastIndex(i => i.plan);
    if (!open.slice(0, last + 1).some(i => i.sec === ADDED)) {
      for (const i of open.slice(last + 1)) sec.set(i.id, ADDED);
    }
  }
  let to: string | undefined; return [...l].reverse().map((i) => { if (!i.closed) to = sec.get(i.id); return to === undefined || to === i.sec ? i : { ...i, sec: to }; }).reverse();
}
/** to là vị trí mới trong các bài đang hiện. */
export function moveItem(a: Live, id: string, to: number, past: Past[]): Live {
  const b = blocks(a.s), from = b.findIndex((l) => l.at(-1)!.id === id), n = b.filter((l) => !l.at(-1)!.closed).length; if (from < 0 || to < 0 || to >= n || to === from) return a;
  const l = shift(b.map((x) => ({ sec: x.at(-1)!.sec, x })), from, to), r = withItems(a, settled(l.flatMap(({ x, sec }) => x.map((i) => (i.sec === sec ? i : { ...i, sec }))), a.base));
  // Một bài có hai mục thì số điền sẵn theo thứ tự trong buổi (QC-05). Số đã chỉnh tay thì giữ.
  const i = itemOf(a.s, a.cur); return a.phase === 'work' && !a.half && same(a.draft, draftFor(past, a.s, i)) ? { ...r, draft: draftFor(past, r.s, itemOf(r.s, a.cur)) } : r;
}

// ---------- lưu lại vào plan
/** Plan nếu lưu buổi này: bắt đầu từ bản lúc vào tập, chỉ đổi những gì buổi này đã đổi. */
export function toPlan(a: Pick<Live, 's' | 'base'>): Plan {
  const items = inOrder(a.s).filter((i) => !i.closed).map((i): PlanItem => {
    const o = a.base.items.find((p) => p.id === i.plan), sets = i.want ?? i.orig;
    if (o && o.ex === i.ex) return { ...o, sec: i.sec, sets };
    return { id: i.plan ?? i.id, ex: i.ex, sec: i.sec, sets, lo: i.lo, hi: i.hi, kg: i.kg, band: i.band, r1: i.r1, r2: i.r2 };
  });
  return { ...a.base, items };
}
