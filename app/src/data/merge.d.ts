// Kiểu cho merge.js. Tệp .js chép nguyên từ spikes/offline-sync/public, đã duyệt ở G6 v1.5. Không sửa riêng ở đây.
import type { Plan, SetLog } from '../types.ts';
export function same(a: unknown, b: unknown): boolean;
export function stamp(now: number, seen?: number): number;
export function alive(s: Pick<SetLog, 'x'>): boolean;
export function shown<I>(s: { fin: number; items: I[] }): I[];
export function mergePlan(old: Plan | null, mine: Plan, theirs: Plan): Plan;
export const settle: (kind: string, mine: { data: any; deleted?: boolean }, theirs: { data: any; deleted?: boolean }) => { data: any; deleted?: boolean };
export function text(v: unknown): string;
export function takeFile(kind: string, here: unknown, file: unknown, now: number): unknown;
