// Kiểu cho check.js. Tệp .js chép nguyên từ spikes/offline-sync/public, đã duyệt ở G6 v1.5. Không sửa riêng ở đây.
export function fits(data: unknown): boolean;
export function ledger(): { add(d: { kind: string; id: string; data: unknown }): void; odd(d: { kind: string; id: string; data: unknown }): string | null };
export interface Parsed { docs: { kind: string; id: string; data: unknown; deleted: boolean }[]; local: { id: string; data: unknown }[]; img: { id: string; type: string; bytes: ArrayBuffer }[] }
export class BadFile extends Error {}
export class NewerFile extends Error {}
export function clash(docs: { kind: string; id: string; data: unknown }[], known?: { kind: string; id: string; data: unknown }[]): string | null;
export function readBackup(file: string, appv: number): Parsed;
