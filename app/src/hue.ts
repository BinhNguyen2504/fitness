// Màu gian tập của từng buổi. Chỉ để nhận ra buổi, không mang nghĩa nào khác, và không lưu vào dữ liệu.
import type { Doc, Plan } from './types.ts';

export const HUES = 5;
/** Theo thứ tự tạo, tính cả buổi đã xóa, nên xóa một buổi không đổi màu các buổi còn lại. Không thấy plan thì màu đầu. */
export function hueOf(docs: Doc[], plan: string): number {
  const made = (d: Doc) => (d.data as Plan | null)?.made ?? 0;
  const n = docs.filter((d) => d.kind === 'plan').sort((a, b) => made(a) - made(b) || (a.id < b.id ? -1 : 1)).findIndex((d) => d.id === plan);
  return Math.max(0, n) % HUES;
}
