// Thư viện bài có sẵn: mỗi bài một tệp trong exercises/, kiểm tra lúc dựng bằng tools/check-library.mjs.
import type { Calc, Doc, Exercise, Plan } from './types.ts';

const files = import.meta.glob<Omit<Exercise, 'cue'> & { cue?: string[] }>('./exercises/*.json', { eager: true, import: 'default' });
const pics = import.meta.glob<string>('./assets/img/*.webp', { eager: true, query: '?url', import: 'default' });
const LIB = new Map(Object.values(files).map((e) => [e.id, { ...e, cue: e.cue ?? [] } as Exercise]));
export const picture = (name?: string) => (name ? pics[`./assets/img/${name}.webp`] : undefined);

/** Bài tự thêm nằm trong kho, mỗi ô chữ kèm giờ sửa. Màn hình thêm bài làm ở phần 3. */
interface Own { calc: Calc; f: Record<string, { v: unknown }> }
export function exercise(id: string, docs: Doc[]): Exercise | null {
  const e = LIB.get(id); if (e) return e;
  const d = docs.find((x) => x.kind === 'exercise' && x.id === id && !x.deleted)?.data as Own | undefined; if (!d) return null;
  const t = (k: string) => { const v = d.f[k]?.v; return typeof v === 'string' ? v : ''; }, hold = d.calc[0] === 'giây';
  return { id, name: t('name'), calc: d.calc, lo: hold ? 20 : 8, hi: hold ? 30 : 12, group: t('group'), gear: t('gear'), cue: [t('cue1'), t('cue2')].filter(Boolean), own: true };
}

const ORDER = new Intl.Collator('vi', { numeric: true });
/** Mọi bài có sẵn và bài tự thêm, xếp theo tên. */
export const everyone = (docs: Doc[]): Exercise[] => [...LIB.keys(), ...docs.filter((d) => d.kind === 'exercise' && !d.deleted && !LIB.has(d.id)).map((d) => d.id)].map((id) => exercise(id, docs)!).sort((a, b) => ORDER.compare(a.name, b.name));
export const GROUPS = ['Lưng', 'Vai', 'Ngực', 'Tay', 'Bụng'], GEAR = ['Xà đơn', 'Xà kép', 'Vòng treo', 'Tạ đơn', 'Đai tạ', 'Không dụng cụ'];
export const uses = (e: Exercise, gear: string) => e.gear.toLowerCase().split(', ').includes(gear.toLowerCase());

// Hình gộp nhóm cơ của cả buổi đang dựng sẵn cho ba buổi mẫu. Phần 3 mới có buổi tự soạn, khi đó cần cách gộp cho buổi bất kỳ.
const FIGURE: [string, string][] = [['skin-the-cat', 's-u1-back'], ['front-lever', 's-u2-back'], ['back-lever', 's-u3-front']];
export const figure = (p: Plan) => picture(FIGURE.find(([ex]) => p.items[0]?.ex === ex)?.[1]);
