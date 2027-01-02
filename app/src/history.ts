// Lịch sử trên máy. Không bỏ dấu xóa khỏi dữ liệu gốc khi tính hay hiển thị.
import { tr } from './i18n.ts';
import { shown } from './data/merge.js';
import { load, num, unit } from './fmt.ts';
import { doneOf, inOrder, lastTime, timesOf } from './rules.ts';
import type { Item, Past, Session, SetLog } from './types.ts';

export const visible = (s: Session): Session => ({ ...s, items: shown(s) });
const count = (d: SetLog) => d.r + (d.l ?? 0);
const level = (d: SetLog) => [d.kg || 0, d.band || 0].join('/');
const kg = (d: number) => num(Math.round(d * 100) / 100) + ' kg';

/** QC-07. Lần trước lấy theo plan, kỷ lục xét mọi plan. */
export function progress(s: Session, past: Past[]) {
  const groups = new Map<string, Item[]>();
  for (const i of inOrder(s)) {
    if (!groups.has(i.ex)) groups.set(i.ex, []);
    groups.get(i.ex)!.push(i);
  }
  const rows: { item: Item; lines: string[] }[] = [];
  let first = true;
  for (const [ex, group] of groups) {
    const item = group[0]!, sets = group.flatMap(i => doneOf(i).map(d => ({ d, lo: i.lo })));
    if (!sets.length) continue;
    const prev = lastTime(past, ex, s.plan);
    if (!prev) continue;
    first = false;
    type Gain = { n: number; diff: number };
    const heavier: Gain[] = [], lighter: Gain[] = [], more: Gain[] = [], lines: string[] = [];
    sets.forEach(({ d, lo }, k) => {
      const p = prev[k], n = k + 1;
      if (!p) return;
      if (level(p) === level(d)) {
        if (count(d) > count(p)) more.push({ n, diff: count(d) - count(p) });
      } else if (Math.min(d.r, d.l ?? d.r) >= lo) {
        if (d.kg > p.kg) heavier.push({ n, diff: d.kg - p.kg });
        if (d.band < p.band) lighter.push({ n, diff: p.band - d.band });
      }
    });
    function weights(g: Gain[], label: string) {
      if (!g.length) return;
      const diffs = g.map(x => Math.round(x.diff * 100) / 100);
      const prefix = g.length === 1 ? tr`Hiệp ${g[0]!.n}` : tr`${g.length} hiệp`;
      const to = g === heavier && new Set(diffs).size > 1 ? tr(' tới') : '';
      lines.push(`${prefix} ${label}${to} ${kg(Math.max(...diffs))}${item.calc[2] === 'mỗi tay' ? tr(' mỗi tay') : ''}`);
    }
    weights(heavier, tr('nặng hơn'));
    weights(lighter, tr('dùng dây nhẹ hơn'));
    const by = item.calc[0], time = by === 'giây';
    if (more.length) {
      const amount = more.reduce((sum, x) => sum + x.diff, 0);
      lines.push(more.length === 1 ? time ? tr`Hiệp ${more[0]!.n} lâu hơn ${amount} giây` : tr`Hiệp ${more[0]!.n} hơn ${amount} rep` : time ? tr`Lâu hơn ${amount} giây ở ${more.length} hiệp` : tr`Hơn ${amount} rep ở ${more.length} hiệp`);
    }
    if (!lines.length) {
      const records = new Map<string, number>(), best = new Map<string, SetLog>();
      for (const t of timesOf(past, ex)) for (const d of t.sets) records.set(level(d), Math.max(records.get(level(d)) ?? 0, count(d)));
      for (const { d } of sets) {
        const key = level(d), old = records.get(key), top = best.get(key);
        if (old !== undefined && count(d) > old && (!top || count(d) > count(top))) best.set(key, d);
      }
      for (const d of best.values()) {
        const label = load(item.calc, d);
        lines.push(tr`Tốt nhất${label ? tr(' với ') + label : item.calc[2] === 'không' ? '' : item.calc[2] === 'dây' ? tr(' không dây') : tr(' không tạ')}: ${count(d)} ${unit(by, count(d))}`);
      }
    }
    if (lines.length) rows.push({ item, lines });
  }
  return { first, rows };
}

/** S09. Một buổi chỉ góp tối đa một lần cho từng mã bài, dù có thay hoặc thêm lại. */
export function missed(past: Past[]) {
  const stats = new Map<string, { item: Item; total: number; skipped: number }>();
  for (const { s } of past.slice(0, 10)) {
    const seen = new Map<string, Item>(), did = new Set<string>();
    for (const i of shown(s)) {
      if (doneOf(i).length) did.add(i.ex);
      else if (i.closed) continue;
      seen.set(i.ex, i);
    }
    for (const [ex, item] of seen) {
      const stat = stats.get(ex) ?? { item, total: 0, skipped: 0 };
      stat.total++;
      if (!did.has(ex)) stat.skipped++;
      stats.set(ex, stat);
    }
  }
  return [...stats.values()].filter(x => x.skipped >= 2).sort((a, b) => b.skipped - a.skipped).slice(0, 3);
}
