// Hai ngôn ngữ (CR-05). Khóa là chính câu tiếng Việt, chỗ thay số viết {0}, {1}. Thiếu bản dịch thì hiện câu tiếng Việt, và test/i18n.test.ts báo hỏng.
import { useSyncExternalStore } from 'react';
import { EN } from './en.ts';

export type Lang = 'vi' | 'en';
type Value = string | number;
/** Câu dịch: chữ có {0}, hoặc hàm khi phải chia số ít, số nhiều. */
export type Words = Record<string, string | ((...v: Value[]) => string)>;

const KEY = 'tap-lang', heard = new Set<() => void>();
/** Lựa chọn nằm riêng trên từng máy, ngoài kho dữ liệu, nên màn đăng nhập dùng được và đăng xuất không làm mất. */
const read = (): Lang => { try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch { return 'vi'; } };
let now: Lang = typeof document === 'undefined' ? 'vi' : read();
const show = () => { if (typeof document !== 'undefined') { document.documentElement.lang = now; document.title = now === 'en' ? 'Train' : 'Tập'; } };
show();
const change = (l: Lang) => { if (l === now) return; now = l; show(); heard.forEach((f) => f()); };

export const lang = () => now;
export function setLang(l: Lang) { try { localStorage.setItem(KEY, l); } catch { /* Máy chặn kho nhỏ: đổi cho lần mở này. */ } change(l); }
// Cửa sổ khác vừa đổi thì cửa sổ này đổi theo.
if (typeof window !== 'undefined') addEventListener('storage', (e) => { if (e.key === KEY) change(read()); });
export const onLang = (f: () => void) => { heard.add(f); };
const listen = (f: () => void) => { heard.add(f); return () => { heard.delete(f); }; };
export const useLang = () => useSyncExternalStore(listen, lang);

const fill = (t: string, v: Value[]) => t.replace(/\{(\d)\}/g, (_, n: string) => String(v[+n]));
/** tr('Lưu'), hoặc tr`Xong hiệp ${n}`. Không gọi ở mức tệp, vì chữ sẽ không đổi theo ngôn ngữ. */
export function tr(text: string | TemplateStringsArray, ...v: Value[]): string {
  const key = typeof text === 'string' ? text : text.reduce((a, t, n) => `${a}{${n - 1}}${t}`), w = now === 'en' ? EN[key] : undefined;
  return typeof w === 'function' ? w(...v) : fill(w ?? key, v);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** 23/12, hoặc 23 Dec. Có năm thì 23/12/2025, hoặc 23 Dec 2025. */
export const dayMonth = (d: number, m: number, y?: number) => (now === 'en' ? `${d} ${MONTHS[m - 1]}${y ? ` ${y}` : ''}` : `${d}/${m}${y ? `/${y}` : ''}`);
export const monthYear = (m: number, y: number) => (now === 'en' ? `${new Date(2026, m - 1, 1).toLocaleString('en', { month: 'long' })} ${y}` : `Tháng ${m}/${y}`);
export const weekDays = () => (now === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
/** Dấu thập phân: 2,5 hoặc 2.5. */
export const decimal = (v: number) => (now === 'en' ? String(v) : String(v).replace('.', ','));
