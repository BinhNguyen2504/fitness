// Soạn plan (S06) và so hai bản plan (S08, H01). Hàm thuần.
import { tr } from './i18n.ts';
import { mergePlan, same } from './data/merge.js';
import { load, range, section, unit } from './fmt.ts';
import { clampTo } from './rules.ts';
import { shift } from './today.ts';
import { DATA_V } from './types.ts';
import type { Exercise, Plan, PlanItem } from './types.ts';

const uid = () => crypto.randomUUID();
export const NAME = 40, GROUP = 30;
export const blank = (): Plan => ({ v: DATA_V, name: '', by: '', made: 0, items: [] });
/** Chỉ so phần người dùng thấy. Máy sửa lần cuối và giờ tạo không phải thay đổi. */
export const samePlan = (a: Plan | null, b: Plan | null) => same(a && [a.name, a.items], b && [b.name, b.items]);
/** Chữ lưu xuống không được có nửa ký tự hay ký tự rỗng, vì nơi lưu dữ liệu sẽ từ chối. */
export const clean = (t: string) => t.replace(/\p{Surrogate}|\u0000/gu, '').trim();
export const tidy = (p: Plan): Plan => ({ ...p, name: clean(p.name), items: p.items.map((i) => { const sec = clean(i.sec) || 'Bài tập'; return sec === i.sec ? i : { ...i, sec }; }) });

/** Bài mới ở cuối: 3 hiệp, mục tiêu của bài, mức tạ nhỏ nhất, không dây, nghỉ 90 giây, nhóm của bài phía trên. */
export const itemFor = (e: Exercise, above: PlanItem | undefined, kgs: number[]): PlanItem => ({ id: uid(), ex: e.id, sec: above?.sec ?? 'Bài tập', sets: 3, lo: e.lo, hi: e.hi, kg: e.calc[2] === 'đeo' || e.calc[2] === 'mỗi tay' ? kgs[0] ?? 0 : 0, band: 0, r1: 90, r2: 90 });

export type Box = 'sets' | 'lo' | 'hi' | 'kg' | 'band' | 'r1' | 'r2';
/** Đặt một ô (QC-02). Khoảng bị ngược thì đầu kia đổi theo. Nghỉ từ về 0 là bỏ cả khoảng nghỉ. */
export function setBox(i: PlanItem, f: Box, v: number): PlanItem {
  const x = clampTo(f, v), r = { ...i, [f]: x };
  if (f === 'lo') r.hi = Math.max(r.hi, x); if (f === 'hi') r.lo = Math.min(r.lo, x);
  if (f === 'r1') r.r2 = x ? Math.max(r.r2, x) : 0; if (f === 'r2') r.r1 = r.r1 ? Math.min(r.r1, x) : x;
  return r;
}
/** Các bài liền nhau cùng nhóm, chứa bài thứ k. */
export function groupAt(items: PlanItem[], k: number) { let a = k, b = k; const { sec } = items[k]!; while (items[a - 1]?.sec === sec) a--; while (items[b + 1]?.sec === sec) b++; return items.slice(a, b + 1).map((i) => i.id); }
export const renameGroup = (items: PlanItem[], ids: string[], sec: string) => items.map((i) => (ids.includes(i.id) ? { ...i, sec } : i));
/** Từ bài này tới hết nhóm thành nhóm mới. */
export function split(items: PlanItem[], k: number) {
  const { sec } = items[k]!, near = [items[k - 1]?.sec, sec]; let name = 'Nhóm mới'; for (let n = 2; near.includes(name); n++) name = `Nhóm mới ${n}`;
  let end = k; while (items[end]?.sec === sec) end++; return items.map((i, n) => (n >= k && n < end ? { ...i, sec: name } : i));
}
/** Nhóm của từng bài ở mỗi thứ tự đã đi qua, để đưa bài về chỗ cũ thì được cả nhóm cũ. Đổi tên hoặc tách nhóm thì bỏ. */
export type Trail = Record<string, string[]>;
export function move(items: PlanItem[], trail: Trail, from: number, to: number): { items: PlanItem[]; trail: Trail } {
  const key = (l: PlanItem[]) => l.map((i) => i.id).join(' '), next = shift(items, from, to), was = trail[key(next)];
  return { items: was ? next.map((i, n) => (i.sec === was[n] ? i : { ...i, sec: was[n]! })) : next, trail: { ...trail, [key(items)]: items.map((i) => i.sec) } };
}
/** H01, Giữ cả hai. Hai bên cùng đổi một khoảng có thể ra khoảng ngược: giữ đầu mà bản này đã đổi, đầu kia theo (QC-02). */
export function both(base: Plan, mine: Plan, theirs: Plan): Plan {
  const p: Plan = mergePlan(base, mine, theirs), of = (l: Plan, id: string) => l.items.find((i) => i.id === id);
  return { ...p, items: p.items.map((i) => { let r = i; for (const [a, b] of [['lo', 'hi'], ['r1', 'r2']] as const) if (r[a] > r[b] || (a === 'r1' && !r[a] !== !r[b])) { const f = of(mine, i.id)?.[a] !== of(base, i.id)?.[a] ? a : b; r = setBox(r, f, r[f]); } return r; }) };
}
/** Bản sao có mã mục riêng. */
export const copyPlan = (p: Plan): Plan => ({ ...p, name: tr`${clean([...p.name].slice(0, NAME - 8).join(''))} bản sao`, items: p.items.map((i) => ({ ...i, id: uid() })) });

/** Khác nhau giữa hai bản plan, mỗi thay đổi một dòng, viết như S08. */
export function diffPlan(old: Plan, now: Plan, look: (ex: string) => Exercise | null): string[] {
  const O = new Map(old.items.map((i) => [i.id, i])), N = new Map(now.items.map((i) => [i.id, i])), name = (ex: string) => look(ex)?.name ?? tr('Bài đã xóa'), out: string[] = [];
  const ids = (a: Plan, b: Map<string, PlanItem>) => a.items.map((i) => i.id).filter((i) => b.has(i)), moved = !same(ids(old, N), ids(now, O)), groups = new Set<string>();
  for (const i of now.items) {
    const o = O.get(i.id), n = name(i.ex), c = look(i.ex)?.calc ?? (['rep', false, 'không'] as Exercise['calc']); if (!o) { out.push(tr`Thêm ${n}, ${i.sets} hiệp`); continue; }
    if (o.ex !== i.ex) { out.push(tr`Thay ${name(o.ex)} bằng ${n}, lưu ${i.sets} hiệp`); continue; }
    if (o.sets !== i.sets) out.push(tr`${n}: ${o.sets} thành ${i.sets} hiệp`);
    if (o.lo !== i.lo || o.hi !== i.hi) out.push(tr`${n}: ${range(o.lo, o.hi)} thành ${range(i.lo, i.hi)} ${unit(c[0], i.hi)}`);
    if (o.kg !== i.kg || o.band !== i.band) { const w = (x: PlanItem) => load(c, x) || (c[2] === 'dây' ? tr('không dây') : tr('không tạ')); out.push(tr`${n}: ${w(o)} thành ${w(i)}`); }
    if (o.r1 !== i.r1 || o.r2 !== i.r2) { const w = (x: PlanItem) => (x.r2 ? range(x.r1, x.r2) : tr('không đặt')); out.push(tr`${n}: nghỉ ${w(o)} thành ${w(i)}${i.r2 ? tr(' giây') : ''}`); }
    if (o.sec !== i.sec && !moved) groups.add(tr`Đổi nhóm ${section(o.sec)} thành ${section(i.sec)}`);
  }
  for (const i of old.items) if (!N.has(i.id)) out.push(tr`Bỏ ${name(i.ex)}`);
  out.push(...groups); if (moved) out.push(tr('Đổi thứ tự bài')); if (old.name !== now.name) out.push(tr`Đổi tên thành ${now.name}`);
  return out;
}
/** Nối các dòng thành một câu trong hộp thoại. Tên bài đứng đầu thì giữ chữ hoa. */
export const sentence = (l: string[]) => l.map((t) => (/^(Thay|Thêm|Bỏ|Đổi|Replaced|Added|Removed|Changed|Renamed) /.test(t) ? t[0]!.toLowerCase() + t.slice(1) : t)).join('; ');
