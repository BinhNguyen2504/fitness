// Thư viện bài có sẵn: mỗi bài một tệp trong exercises/, kiểm tra lúc dựng bằng tools/check-library.mjs.
import muscles from './assets/body-muscles.json';
import { lang } from './i18n.ts';
import type { Calc, Doc, Exercise, Guide, Plan } from './types.ts';

const files = import.meta.glob<Omit<Exercise, 'cue'> & { cue?: string[]; en?: { name: string; cue?: string[]; guide?: Guide } }>('./exercises/*.json', { eager: true, import: 'default' });
const pics = import.meta.glob<string>('./assets/img/*.webp', { eager: true, query: '?url', import: 'default' });
/** Bản tiếng Việt là bản gốc: màu tô và vùng cơ luôn lấy từ đây. alt là tên ở ngôn ngữ kia. */
const LIB = new Map(Object.values(files).map(({ en, ...e }) => [e.id, { ...e, cue: e.cue ?? [], ...(en ? { alt: en.name } : {}) } as Exercise]));
const ENGLISH = new Map(Object.values(files).map(({ en, ...e }) => [e.id, { ...e, cue: e.cue ?? [], ...(en ? { ...en, cue: en.cue ?? [], alt: e.name } : {}) } as Exercise]));
export { names } from './rules.ts';
export const picture = (name?: string) => (name ? pics[`./assets/img/${name}.webp`] : undefined);

/** Bài tự thêm và bản sửa hướng dẫn nằm trong kho, mỗi ô kèm giờ sửa. v là null thì coi như chưa đặt. */
export type Fields = Record<string, { v: unknown; ed: number }>;
interface Own { calc: Calc; f: Fields }
export const docOf = <T,>(docs: Doc[], kind: string, id: string) => docs.find((x) => x.kind === kind && x.id === id && !x.deleted)?.data as T | undefined;

/** Các ô chữ của S07, và cách ghép vào hướng dẫn. Vùng cẩn thận: câu đầu là tên vùng, phần sau là lý do. */
export const WORDS = ['cue1', 'cue2', 'errors', 'care', 'prime', 'setup', 'motion', 'feel'] as const;
export type Word = (typeof WORDS)[number];
export const wordsOf = (e: Exercise): Record<Word, string> => { const g = e.guide; return { cue1: (e.lines ?? e.cue)[0] ?? '', cue2: (e.lines ?? e.cue)[1] ?? '', errors: g?.errors.map(([a, b]) => (b ? `${a}: ${b}` : a)).join('\n') ?? '', care: [g?.care, g?.why].filter(Boolean).join('. '), prime: g?.prime ?? '', setup: g?.setup ?? '', motion: g?.motion ?? '', feel: g?.feel ?? '' }; };
const errorsOf = (t: string) => t.split('\n').map((l) => l.trim()).filter(Boolean).map((l): [string, string] => { const k = l.indexOf(':'); return k < 0 ? [l, ''] : [l.slice(0, k).trim(), l.slice(k + 1).trim()]; });
function write(e: Exercise, f: Fields): Exercise {
  const v = (k: Word) => { const x = f[k]?.v; return typeof x === 'string' ? x : null; }, w = wordsOf(e), t = (k: Word) => v(k) ?? w[k], g = e.guide, care = v('care'), cut = care === null ? null : /^([^.\n]{1,80})\.\s+([\s\S]+)$/.exec(care);
  const guide: Guide = { errors: errorsOf(t('errors')), care: care === null ? g?.care ?? '' : cut?.[1] ?? '', why: care === null ? g?.why ?? '' : cut?.[2] ?? care, prime: t('prime').replace(/\.\s*$/, ''), assist: g?.assist ?? '', setup: t('setup'), motion: t('motion'), feel: t('feel') };
  const some = guide.errors.length || [guide.why, guide.care, guide.prime, guide.setup, guide.motion, guide.feel].some(Boolean);
  return { ...e, cue: [t('cue1'), t('cue2')].filter(Boolean), lines: [t('cue1'), t('cue2')], ...(some ? { guide } : {}) };
}
/** Cách tính của mọi bài có sẵn, để so với tệp sao lưu. */
export const library = () => [...LIB.values()].map((e) => ({ kind: 'exercise', id: e.id, data: { calc: e.calc } }));
/** Bài có sẵn theo ngôn ngữ đang chọn, chưa kể phần người dùng sửa. */
export const local = (id: string) => (lang() === 'en' ? ENGLISH : LIB).get(id) ?? null;
export function exercise(id: string, docs: Doc[]): Exercise | null {
  const e = local(id);
  if (e) { const f = docOf<{ f: Fields }>(docs, 'override', id)?.f; return f && WORDS.some((k) => typeof f[k]?.v === 'string') ? { ...write(e, f), edited: true } : e; }
  const d = docOf<Own>(docs, 'exercise', id); if (!d) return null;
  const t = (k: string) => { const v = d.f[k]?.v; return typeof v === 'string' ? v : ''; }, hold = d.calc[0] === 'giây', p = d.f['pics']?.v;
  return write({ id, name: t('name'), calc: d.calc, lo: hold ? 20 : 8, hi: hold ? 30 : 12, group: t('group'), gear: t('gear'), cue: [], own: true, pics: Array.isArray(p) ? (p as string[]) : [] }, d.f);
}

const ORDER = { vi: new Intl.Collator('vi', { numeric: true }), en: new Intl.Collator('en', { numeric: true }) };
/** Mọi bài có sẵn và bài tự thêm, xếp theo tên. */
export const everyone = (docs: Doc[]): Exercise[] => [...LIB.keys(), ...docs.filter((d) => d.kind === 'exercise' && !d.deleted && !LIB.has(d.id)).map((d) => d.id)].map((id) => exercise(id, docs)!).sort((a, b) => ORDER[lang()].compare(a.name, b.name));
export { GEAR, GROUPS } from './groups.ts';
export const uses = (e: Exercise, gear: string) => e.gear.toLowerCase().split(', ').includes(gear.toLowerCase());

// ---------- hình gộp nhóm cơ của một buổi (S01)
/** x, y, w, h trong tấm mảnh, rồi chỗ đặt trên hình người. */
type Cut = [number, number, number, number, number, number];
export type Side = 'front' | 'back';
const MAP = muscles as unknown as Record<Side, Record<string, { n: number; prime: Cut; assist: Cut }>>;
/** Chữ ở mục Nhóm cơ thành vùng tô. Lấy từ bản gốc, vì sửa chữ không đổi màu tô (S07). */
const muscleNames = (t: string) => t.toLowerCase().split(', ').map((x) => x.replace(/ bên (kéo|kia)$/, '').trim());
export const zones = (t: string) => muscleNames(t).flatMap((x) => (x === 'ngực' ? ['ngực dưới', 'ngực trên'] : x === 'vai' ? ['vai trước', 'vai giữa', 'vai sau'] : [x]));
/** Cơ chỉ thấy rõ từ một phía. Vai giữa, cơ cánh tay, cẳng tay thấy từ cả hai phía nên không tính khi chọn mặt. */
const FRONT = ['ngực', 'ngực dưới', 'ngực trên', 'vai trước', 'tay trước', 'bụng', 'gập hông', 'đùi trước'], BACK = ['xô', 'giữa lưng', 'lưng dưới', 'cơ xoay vai', 'vai sau', 'tay sau'];
/** Cơ chính của mọi bài là cơ chính, còn lại là hỗ trợ. Mặt nào thấy nhiều cơ chính hơn thì dùng, bằng nhau thì mặt thấy rõ hơn. null khi không có bài nào có sẵn. */
export function figure(p: Plan): { side: Side; base: string; sheet: string; cuts: Cut[] } | null {
  const g = p.items.map((i) => LIB.get(i.ex)?.guide).filter((x) => x !== undefined); if (!g.length) return null;
  const prime = [...new Set(g.flatMap((x) => zones(x.prime)))], assist = [...new Set(g.flatMap((x) => zones(x.assist)))].filter((z) => !prime.includes(z));
  const main = [...new Set(g.flatMap((x) => muscleNames(x.prime)))], count = (l: string[]) => main.filter((z) => l.includes(z)).length, sum = (s: Side) => prime.reduce((n, z) => n + (MAP[s][z]?.n ?? 0), 0);
  const d = count(BACK) - count(FRONT) || sum('back') - sum('front'), side: Side = d > 0 ? 'back' : 'front';
  return { side, base: picture(`body-${side}`)!, sheet: picture(`body-${side}-muscles`)!, cuts: [...assist.map((z) => MAP[side][z]?.assist), ...prime.map((z) => MAP[side][z]?.prime)].filter((c) => c !== undefined) };
}
