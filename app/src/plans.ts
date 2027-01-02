// Hành động của phần 3: soạn buổi (S06), đổi bài hôm nay (B01b, B03), lưu lại vào plan (S08, S01, H01), bài tự thêm (S07), tạ và dây (S12).
import { tr } from './i18n.ts';
import { askH01, askQueue, isNewer, kit, refresh, sameAsk, look, NEWER, title, pastOf, planOf, plansOf, dirty, gear, openSheet, closeSheet, type Dlg, type Edit, type FormData, type State } from './app.ts';
import { fits } from './data/check.js';
import { same, stamp } from './data/merge.js';
import { sentence } from './plan.ts';
import * as P from './plan.ts';
import { docOf, exercise, local, WORDS, wordsOf, type Fields, type Word } from './library.ts';
import { readPhoto } from './photo.ts';
import { clampTo, current, itemOf, readNumber } from './rules.ts';
import { localRow, type Write } from './store.ts';
import * as T from './today.ts';
import { DATA_V } from './types.ts';
import type { Calc, Live, Photo, Plan, PlanItem, Question, Sketch } from './types.ts';

const { set, commit, keep, queued, guarded, toast } = kit;
/** Báo đã làm xong. Chưa ghi được xuống máy thì im, thanh hết chỗ đang nói điều đó. */
const said = (t: string) => { if (t && !kit.s.unsaved) toast(t); };
/** Loại máy ghi vào plan, để H01 gọi đúng tên máy kia. */
const KIND = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600 ? 'iPhone' : 'máy tính';
const planRow = (id: string, p: Plan, deleted = false): Write => ({ store: 'docs', kind: 'plan', id, deleted, data: { ...p, v: DATA_V, by: KIND, dev: kit.s.me } });
/** Ghi plan. Quá lớn thì báo trước khi ghi, câu hỏi và bản nháp còn nguyên. */
async function putPlan(id: string, p: Plan, more: Write[], next: Partial<State> = {}) { if (!fits(p)) { toast(tr('Buổi này quá dài để lưu. Bỏ bớt bài rồi thử lại.')); return false; } await commit([planRow(id, p), ...more], next); return true; }
const lastMade = () => Math.max(Date.now(), ...plansOf(kit.s).map((d) => d.data.made + 1));

// ---------- S06: mở, sửa, bản nháp
const keyOf = (id: string | null) => (id ? `draft:${id}` : 'draft');
const sketch = (id: string | null) => kit.s.locals[keyOf(id)] as Sketch | undefined;
function open(id: string | null, from?: Sketch) {
  const base = id ? planOf(kit.s, id) : null; if (id && !base && !from) return;
  const edit: Edit = from ? { key: keyOf(id), id: from.id, base: from.base, p: from.p, open: null, err: null } : { key: keyOf(id), id: id ?? crypto.randomUUID(), base, p: base ?? P.blank(), open: null, err: null };
  kit.push({ s: 'edit' }); set({ edit });
}
/** Tạo buổi mới (id là null) hoặc Sửa. Có bản đang soạn dở thì hỏi trước. */
export const openEdit = queued((id: string | null) => { if (kit.s.route.s === 'edit') return; const d = sketch(id); if (d) set({ dlg: { k: 'draft', id } }); else open(id); });
export const resumeDraft = queued((id: string | null) => { const d = sketch(id); set({ dlg: null }); if (d) open(id, d); });
export const dropDraft = queued(async (id: string | null, then: boolean) => { await commit([localRow(keyOf(id))], { dlg: null }); if (then) open(id); });

const store = queued(async () => { const e = kit.s.edit; if (e) await commit([dirty(kit.s) ? localRow(e.key, { v: DATA_V, id: e.id, base: e.base, p: e.p } satisfies Sketch) : localRow(e.key)]); });
/** Màn hình đổi ngay theo tay gõ, bản nháp ghi xuống ngay sau đó. */
const change = (f: (p: Plan) => Plan, more: Partial<Edit> = {}) => { const e = kit.s.edit; if (!e) return; set({ edit: { ...e, p: f(e.p), err: null, ...more } }); store(); };
const items = (f: (l: PlanItem[]) => PlanItem[], more?: Partial<Edit>) => change((p) => ({ ...p, items: f(p.items) }), more);
export const setName = (name: string) => change((p) => ({ ...p, name }));
export const putItem = (i: PlanItem) => items((l) => l.map((x) => (x.id === i.id ? i : x)));
export const openRow = (id: string | null) => { const e = kit.s.edit; if (e) set({ edit: { ...e, open: id } }); };
export const addTo = (ex: string) => { const e = look(ex), at = kit.s.edit; if (!e || !at) return; const i = P.itemFor(e, at.p.items.at(-1), gear(kit.s).kgs); items((l) => [...l, i], { open: i.id }); set({ sheet: null, say: tr`Đã thêm ${e.name}.` }); };
export const moveRow = (from: number, to: number) => { const e = kit.s.edit; if (!e) return; const r = P.move(e.p.items, e.trail ?? {}, from, to); items(() => r.items, { trail: r.trail }); };
export const dropRow = (id: string) => { items((l) => l.filter((i) => i.id !== id), { open: null }); set({ say: tr('Đã bỏ bài khỏi buổi.') }); };
export const splitAt = (k: number) => items((l) => P.split(l, k), { trail: {} });
export const setGroup = (ids: string[], sec: string) => items((l) => P.renameGroup(l, ids, sec), { trail: {} });

// ---------- S06: lưu, hủy, nhân bản, xóa
/** Thiếu tên hoặc chưa có bài thì báo cạnh chỗ thiếu và trả về null. */
function ready(): Plan | null { const e = kit.s.edit; if (!e) return null; const p = P.tidy(e.p), err = !p.name ? 'name' : !p.items.length ? 'items' : null; if (!err) return p; set({ edit: { ...e, err } }); return null; }
const leaveEdit = (t = '') => { set({ edit: null, dlg: null }); kit.up(1); said(t); };
export const saveEdit = queued(async () => {
  if (kit.s.dlg || !ready()) return; await kit.fresh(); const e = kit.s.edit, p = ready(); if (!e || !p) return;
  if (isNewer(kit.s, e.id)) return toast(NEWER());
  const cur = planOf(kit.s, e.id), done = tr`Đã lưu ${p.name}.`;
  if (!e.base) { if (await putPlan(e.id, { ...p, made: lastMade() }, [localRow(e.key)])) leaveEdit(done); return; }
  if (cur && (P.samePlan(cur, e.base) || P.samePlan(cur, p))) { if (await putPlan(e.id, { ...p, made: cur.made }, [localRow(e.key)])) leaveEdit(done); return; }
  await commit([localRow(e.key, { v: DATA_V, id: e.id, base: e.base, p, asked: true } satisfies Sketch)]); askH01(e.key);
});
/** Hủy, và nút lùi của trình duyệt: có thay đổi thì hỏi. */
export const cancel = () => { if (dirty(kit.s)) set({ dlg: { k: 'discard' }, sheet: null }); else kit.up(1); };
export const discard = queued(async () => { const e = kit.s.edit; if (e) await commit([localRow(e.key)]); set({ edit: null, form: null, dlg: null }); kit.up(1); });
export const closeDlg = () => { set({ dlg: null }); kit.lock(); };
/** Nhân bản đúng nội dung đang thấy: ở S01 là plan đã lưu, ở S06 là bản đang sửa. */
export const duplicate = queued(async (id: string) => { const p = kit.s.route.s === 'edit' ? ready() : planOf(kit.s, id); if (!p) return; const c = P.copyPlan(p); if (await putPlan(crypto.randomUUID(), { ...c, made: lastMade() }, [])) said(tr`Đã tạo ${c.name}.`); });
/** Hộp thoại giữ bản đang thấy, vì bản của máy khác có thể về trong lúc đang hỏi. */
export const askDelete = (id: string, changed = false) => { const d = plansOf(kit.s).find((x) => x.id === id); if (d) set({ dlg: { k: 'del', instance: crypto.randomUUID(), id, seen: d.data, base: d.base ?? 0, changed } }); };
export const deletePlan = queued(async (q: Extract<Dlg, { k: 'del' }>) => {
  if (kit.s.dlg !== q) return; // chạm đúp: lần chạm sau không được trả lời thay cho câu hỏi vừa hiện lại
  const { id } = q, p = planOf(kit.s, id), at = kit.s.route.s; if (!p) return set({ dlg: null });
  if (!same(p, q.seen)) return askDelete(id, true); // chưa ai xem bản này, nên hỏi lại
  await commit([{ ...planRow(id, p, true), seen: { base: q.base, data: q.seen, deleted: false } } as Write, localRow(keyOf(id)), ...Object.entries(kit.s.locals).filter(([k, v]) => k.startsWith('ask:') && (v as Question).plan === id).map(([k]) => localRow(k))], { dlg: null });
  if (at === 'edit') { set({ edit: null }); kit.home(); } said(tr`Đã xóa ${p.name}.`);
});

// ---------- lưu thay đổi của buổi tập vào plan, và H01
const answered = async (key: string, w: Write[], t: string) => { await commit([...w, localRow(key)], { dlg: null }); if (kit.s.route.s !== 'home') kit.home(); said(t); };
const saved = (p: Plan) => tr`Đã lưu thay đổi vào ${p.name}.`;
const answer = async (key: string, yes: boolean) => {
  const q = kit.s.locals[key] as Question | undefined; if (yes) await kit.fresh(); if (yes && q && isNewer(kit.s, q.plan)) return toast(NEWER());
  const cur = q && planOf(kit.s, q.plan); if (!q || !cur) return answered(key, [], '');
  if (!yes) return answered(key, [], '');
  if (!P.samePlan(cur, q.base) && !P.samePlan(cur, q.mine)) return askH01(key);
  if (!fits(q.mine)) return toast(tr('Buổi này quá dài để lưu. Bỏ bớt bài rồi thử lại.'));
  await answered(key, [planRow(q.plan, { ...q.mine, made: cur.made })], saved(q.mine));
};
/** Thẻ hỏi ở S01. */
export const reply = queued(answer);
/** Nút Xong của S08. */
export const finishWith = guarded(async (id: string, yes: boolean) => { const key = `ask:${id}`; if (kit.s.locals[key]) await answer(key, yes); else kit.home(); });

/** Một lần lưu còn trong hàng gửi mà nơi lưu đã có bản khác (nguồn 3 của H01). Chỉ nhận câu trả lời cho đúng hai bản mà hộp thoại đang nêu. */
const settleQueue = queued(async (q: Extract<Dlg, { k: 'queue' }>, how: 'both' | 'theirs' | 'mine') => {
  if (kit.s.dlg !== q) return; await kit.fresh(); if (kit.s.dlg !== q) return;
  const { id, seen } = q, t = seen.theirs!, d = kit.s.docs.find((x) => x.kind === 'plan' && x.id === id); if (!d?.theirs) return set({ dlg: null });
  if (!sameAsk(d, seen)) return askQueue(d, true); // cửa sổ khác vừa trả lời rồi sửa tiếp, hoặc máy kia vừa gửi bản nữa
  const mine = d.data as Plan, cur = t.data as Plan, p = how === 'both' ? P.both(rootOf(d.old as Plan | undefined, mine, cur), mine, cur) : mine;
  if (how !== 'theirs' && !d.deleted && !fits(p)) return toast(tr('Buổi này quá dài để lưu. Bỏ bớt bài rồi thử lại.'));
  if (how === 'both' && !p.items.length) return toast(tr('Giữ cả hai thì buổi không còn bài nào. Chọn một trong hai bản.'));
  const w = { ...(how === 'theirs' ? { store: 'docs', kind: 'plan', id, data: t.data, deleted: t.deleted } : planRow(id, p, d.deleted)), answers: t, seen: { base: d.base ?? 0, data: d.data, deleted: !!d.deleted } } as Extract<Write, { store: 'docs' }>;
  if (await commit([w], { dlg: null })) return; refresh();
  said(how !== 'theirs' && !d.deleted ? tr`Đã lưu ${p.name}.` : w.deleted ? tr`Đã xóa ${cur.name}.` : '');
});
/** Không còn bản gốc chung, ví dụ sau khi nơi lưu dựng lại: coi như mỗi bên thêm những bài bên kia không có, để không bài nào bị bỏ nhầm. */
const rootOf = (old: Plan | undefined, mine: Plan, cur: Plan): Plan => old ?? { ...cur, items: cur.items.filter((i) => mine.items.some((m) => m.id === i.id)) };
export function h01Queue(q: Extract<Dlg, { k: 'queue' }>): Choices | null { const c = queueWords(q); return c && warned(c, q.changed); }
function queueWords(q: Extract<Dlg, { k: 'queue' }>): Choices | null {
  const d = q.seen, t = d.theirs; if (!t) return null;
  const mine = d.data as Plan, cur = t.data as Plan, pick = (how: 'both' | 'theirs' | 'mine') => () => settleQueue(q, how), base = rootOf(d.old as Plan | undefined, mine, cur);
  if (t.deleted) return { title: tr('Buổi này đã bị xóa ở nơi khác'), text: tr('Phần bạn đã sửa vẫn còn trên máy này.'), choices: [[tr('Giữ buổi này với phần tôi sửa'), pick('mine')], [tr('Xóa buổi'), pick('theirs')]] };
  // Bản ở nơi lưu cũng của máy này, ví dụ sau khi nơi lưu lấy lại bản cũ: không máy nào khác đã sửa.
  if (!d.deleted && cur.dev === kit.s.me) return ask3(tr`${cur.name} ở nơi lưu khác với máy này`, tr('Ở nơi lưu'), sentence(P.diffPlan(base, cur, look)), tr('Trên máy này'), sentence(P.diffPlan(base, mine, look)), tr('Chỉ giữ bản ở nơi lưu'), tr('Chỉ giữ bản máy này'), pick);
  const away = machines(cur);
  if (d.deleted) return { title: tr`${cur.name} vừa được sửa trên ${away[0]}`, text: tr`Trên ${away[0]}: ${sentence(P.diffPlan(base, cur, look)) || tr('không đổi bài nào')}.\nTrên ${away[1]}: đã xóa buổi này.`, choices: [[tr`Giữ bản ${away[0]}`, pick('theirs')], [tr('Xóa buổi'), pick('mine')]] };
  return between(cur, base, mine, away, tr`Trên ${away[1]}`, pick);
}

/** Hai bản đang hỏi ở H01. */
function sides(key: string, seen?: Plan) { const l = kit.s.locals[key]; if (!l) return null; const q = l as Question, d = l as Sketch, edit = key.startsWith('draft'), id = edit ? d.id : q.plan, mine = edit ? d.p : q.mine, base = l && (l as { base: Plan | null }).base, cur = seen ?? planOf(kit.s, id); return base ? { id, edit, base, mine, cur } : null; }
export const choose = queued(async (q: Extract<Dlg, { k: 'h01' }>, how: 'both' | 'theirs' | 'mine') => {
  if (kit.s.dlg !== q) return; await kit.fresh(); if (kit.s.dlg !== q) return; const { key } = q;
  const x = sides(key); if (!x?.cur) return set({ dlg: null }); const { id, edit, base, mine, cur } = x;
  if (!same(cur, q.seen)) return askH01(key, true); // máy khác hoặc cửa sổ khác vừa ghi bản chưa ai xem
  const p = how === 'both' ? P.both(base, mine, cur) : how === 'mine' ? { ...mine, made: cur.made } : null;
  if (p && !fits(p)) return toast(tr('Buổi này quá dài để lưu. Bỏ bớt bài rồi thử lại.'));
  if (p && !p.items.length) return toast(tr('Giữ cả hai thì buổi không còn bài nào. Chọn một trong hai bản.'));
  const w = p ? [planRow(id, p)] : [], t = p ? (edit ? tr`Đã lưu ${p.name}.` : saved(p)) : '';
  if (edit && kit.s.route.s === 'edit') { await commit([...w, localRow(key)]); leaveEdit(t); } else await answered(key, w, t);
});
/** Plan bị xóa ở nơi khác trong lúc đang soạn. */
export const keepGone = queued(async (key: string, yes: boolean) => {
  const d = kit.s.locals[key] as Sketch | undefined; if (!d) return set({ dlg: null }); if (yes && !fits(d.p)) return toast(tr('Buổi này quá dài để lưu. Bỏ bớt bài rồi thử lại.'));
  await commit([...(yes ? [planRow(d.id, d.p)] : []), localRow(key)], { dlg: null }); set({ edit: null }); if (kit.s.route.s !== 'home') kit.home(); if (yes) said(tr`Đã lưu ${d.p.name}.`);
});
export const changesOf = (q: Question) => P.diffPlan(q.base, q.mine, look);
const warned = (c: Choices, changed?: boolean): Choices => (changed ? { ...c, text: tr`Buổi này vừa thay đổi.\n${c.text}` } : c);
type Choices = { title: string; text: string; choices: [string, () => void][] };
/** Gọi tên máy kia và máy này. */
const machine = (by: string) => (by === 'máy tính' ? tr('máy tính') : by);
const machines = (cur: Plan): [string, string] => (cur.by === KIND || !cur.by ? [tr('máy khác'), tr('máy này')] : [machine(cur.by), machine(KIND)]);
const ask3 = (title: string, a: string, theirs: string, b: string, ours: string, two: string, three: string, pick: (how: 'both' | 'theirs' | 'mine') => () => void): Choices => ({ title, text: `${a}: ${theirs || tr('không đổi bài nào')}.\n${b}: ${ours || tr('không đổi bài nào')}.`, choices: [[tr('Giữ cả hai thay đổi'), pick('both')], [two, pick('theirs')], [three, pick('mine')]] });
const between = (cur: Plan, base: Plan, mine: Plan, [they, me]: [string, string], b: string, pick: (how: 'both' | 'theirs' | 'mine') => () => void) => ask3(tr`${cur.name} vừa được sửa trên ${they}`, tr`Trên ${they}`, sentence(P.diffPlan(base, cur, look)), b, sentence(P.diffPlan(base, mine, look)), tr`Chỉ giữ bản ${they}`, tr`Chỉ giữ bản ${me}`, pick);
/** Tiêu đề, nội dung và ba lựa chọn của H01, theo nơi đã sửa plan (bảng ở S06). */
export function h01(q: Extract<Dlg, { k: 'h01' }>): Choices | null { const c = h01Words(q); return c && warned(c, q.changed); }
function h01Words(q: Extract<Dlg, { k: 'h01' }>): Choices | null {
  const { key } = q, x = sides(key, q.seen); if (!x?.cur) return null; const { cur, base, mine, edit } = x, n = cur.name, pick = (how: 'both' | 'theirs' | 'mine') => () => choose(q, how);
  const here = (title: string, b: string, three: string) => ask3(title, tr('Plan vừa sửa'), sentence(P.diffPlan(base, cur, look)), b, sentence(P.diffPlan(base, mine, look)), tr('Chỉ giữ plan vừa sửa'), three, pick);
  if (!cur.dev || cur.dev === kit.s.me) return edit ? here(tr`${n} đã được sửa trong lúc bạn soạn`, tr('Bản đang soạn'), tr('Chỉ giữ bản đang soạn')) : here(tr`${n} đã được sửa trong lúc bạn tập`, tr('Hôm nay khi tập'), tr('Chỉ giữ thay đổi hôm nay'));
  const names = machines(cur), me = names[1]; return between(cur, base, mine, names, `${edit || me !== 'iPhone' ? tr('Trên') : tr('Hôm nay trên')} ${me}`, pick);
}

// ---------- B01b, B03: đổi bài hôm nay
const today = (f: (a: Live) => Live) => queued(async () => { const a = kit.s.live; if (!a) return; const b = f(a); if (b !== a) await keep(b); });
export const skip = (id: string, on: boolean) => today((a) => T.skipItem(a, id, on, pastOf(kit.s)))();
export const setsToday = (id: string, v: number) => today((a) => T.setSets(a, id, v))();
export const moveToday = (id: string, to: number) => today((a) => T.moveItem(a, id, to, pastOf(kit.s)))();
export const openSwap = (id: string | null = null) => openSheet({ k: 'swap', open: id });
/** Chọn xong ở B03 thì về B01b, đúng dòng vừa đổi. */
export const pickToday = queued(async (ex: string, item?: string) => {
  const a = kit.s.live, e = look(ex); if (!a || !e || kit.s.sheet?.k !== 'pick') return; const past = pastOf(kit.s), goal = T.goalOf(e, past, gear(kit.s).kgs);
  const b = item ? T.swapItem(a, item, e, goal, past) : T.addItem(a, e, goal), old = item ? itemOf(a.s, item) : null;
  const at = old ? b.s.items.find((i) => !i.closed && i.ex === ex && !a.s.items.some((x) => x.id === i.id && !x.closed)) : b.s.items.at(-1);
  await keep(b, { sheet: { k: 'swap', open: at?.id ?? null }, say: old ? tr`Đã thay ${title(old)} bằng ${e.name}.` : tr`Đã thêm ${e.name}.` }); if (a.cur !== b.cur) kit.set({ say: tr`Đang ở ${title(current(b))}.` });
});
export { closeSheet };

// ---------- S07: bài tự thêm và bản sửa hướng dẫn
const NONE = Object.fromEntries(WORDS.map((k) => [k, ''])) as Record<Word, string>;
export function openForm(ex: string | null) {
  if (kit.s.route.s === 'form') return; const e = ex ? look(ex) : null; if (ex && !e) return; const own = !ex || !!e!.own;
  const d: FormData = e ? { name: e.name, by: e.calc[0], side: e.calc[1], load: e.calc[2], group: e.group || 'Lưng', words: wordsOf(e), pics: e.pics ?? [] } : { name: '', by: 'rep', side: false, load: 'không', group: 'Lưng', words: NONE, pics: [] };
  kit.push({ s: 'form' }); set({ form: { ex, own, was: d, d, err: {} } });
}
export const fill = (p: Partial<FormData>) => { const f = kit.s.form; if (f) set({ form: { ...f, d: { ...f.d, ...p }, err: p.name !== undefined ? { ...f.err, name: undefined } : f.err } }); };
export const word = (k: Word, v: string) => { const f = kit.s.form; if (f) fill({ words: { ...f.d.words, [k]: v } }); };
/** Ảnh đã chọn mà chưa lưu chỉ nằm trong bộ nhớ. */
const fresh = new Map<string, Photo>();
export const unsavedPhoto = (id: string) => fresh.get(id);
export const MAX_PICS = 4;
/** Lưu phải chờ ảnh đang đọc, nếu không ảnh vừa chọn bị bỏ mà vẫn báo đã lưu. */
let reading: Promise<unknown> = Promise.resolve();
export const addPhotos = (files: File[]) => (reading = Promise.all([reading, takePhotos(files)]));
async function takePhotos(files: File[]) {
  for (const x of files) {
    if ((kit.s.form?.d.pics.length ?? MAX_PICS) >= MAX_PICS) return; let p: Photo | null = null; try { p = await readPhoto(x); } catch (e) { console.warn('Không đọc được ảnh', e); }
    const f = kit.s.form; if (!f) return; if (!p) { set({ form: { ...f, err: { ...f.err, pics: tr('Không đọc được ảnh này. Chọn ảnh khác.') } } }); return; }
    if (f.d.pics.length >= MAX_PICS) return; fresh.set(p.id, p); set({ form: { ...f, d: { ...f.d, pics: [...f.d.pics, p.id] }, err: { ...f.err, pics: undefined } }, say: tr('Đã thêm ảnh.') });
  }
}
export const dropPhoto = (id: string) => { const f = kit.s.form; if (f) { fill({ pics: f.d.pics.filter((x) => x !== id) }); set({ say: tr('Đã bỏ ảnh.') }); } };
const text = (t: string) => t.replace(/\p{Surrogate}|\u0000/gu, '').trim();
export const saveForm = queued(async () => {
  const bad = kit.s.form?.err.pics; await reading; const f = kit.s.form; if (!f || kit.s.dlg || (f.err.pics && !bad)) return; const { d, own, was } = f, now = Date.now(), id = f.ex ?? crypto.randomUUID(), kind = own ? 'exercise' : 'override';
  const name = text(d.name); if (own && !name) return set({ form: { ...f, err: { ...f.err, name: tr('Đặt tên cho bài trước khi lưu.') } } });
  // Bản đã xóa vẫn giữ giờ của từng ô, để lần sửa mới luôn mới hơn.
  const old = (kit.s.docs.find((x) => x.kind === kind && x.id === id)?.data as { f: Fields } | undefined)?.f ?? {}, gone = kit.s.docs.some((x) => x.kind === kind && x.id === id && x.deleted), out: Fields = {};
  for (const [k, c] of Object.entries(old)) out[k] = gone ? { v: null, ed: stamp(now, c.ed) } : c;
  const put = (k: string, v: unknown, before: unknown) => { if (f.ex && !gone && same(v, before)) return; out[k] = { v, ed: stamp(now, old[k]?.ed) }; };
  if (own) { put('name', name, was.name); put('group', d.group, was.group); put('pics', d.pics, was.pics); }
  const base = own ? null : wordsOf(local(id)!);
  // Bài có sẵn: chữ trùng bản gốc thì bỏ dấu sửa, để phần đó theo bản cập nhật sau này.
  // Chỉ ghi ô đã sửa trong biểu mẫu này. Ô khác có thể vừa nhận chữ của máy khác trong lúc biểu mẫu đang mở.
  for (const k of WORDS) { const v = text(d.words[k]); if (base) { if (!gone && v === text(was.words[k])) continue; const cur = typeof old[k]?.v === 'string' && !gone ? old[k]!.v : null, want = v === text(base[k]) ? null : v; if (want !== cur) out[k] = { v: want, ed: stamp(now, old[k]?.ed) }; } else put(k, v, was.words[k]); }
  const data = own ? { v: DATA_V, calc: f.ex ? (kit.s.docs.find((x) => x.kind === 'exercise' && x.id === id)!.data as { calc: Calc }).calc : [d.by, d.side, d.load], f: out } : { v: DATA_V, f: out };
  if (!fits(data)) return toast(tr('Phần chữ quá dài để lưu. Rút ngắn rồi thử lại.'));
  await commit([{ store: 'docs', kind, id, data }, ...d.pics.filter((x) => fresh.has(x)).map((x): Write => ({ store: 'img', k: x, v: fresh.get(x) })), ...was.pics.filter((x) => !d.pics.includes(x)).map((x): Write => ({ store: 'img', k: x, v: undefined }))]);
  fresh.clear(); set({ form: null }); if (f.ex) { kit.up(1); said(tr('Đã lưu hướng dẫn.')); } else { kit.swap({ s: 'guide', ex: id }); said(tr`Đã lưu ${name}.`); }
});
/** Khôi phục là một lần sửa có giờ (D06A mục 3.2): mọi ô về trống, tài liệu ở lại, để bản cũ của máy khác không đưa chữ đã bỏ trở lại. */
export const askRestore = (ex: string) => set({ dlg: { k: 'restore', ex } });
export const restore = queued(async (ex: string) => { const f = docOf<{ f: Fields }>(kit.s.docs, 'override', ex)?.f, now = Date.now(); if (f) await commit([{ store: 'docs', kind: 'override', id: ex, data: { v: DATA_V, f: Object.fromEntries(WORDS.map((k) => [k, { v: null, ed: stamp(now, f[k]?.ed) }])) } }]); set({ form: null, dlg: null }); kit.up(1); said(tr('Đã khôi phục bản gốc.')); });
/** Tên các buổi còn dùng bài này: plan đã lưu, bản đang soạn, buổi đang tập và câu hỏi còn chờ. */
const usedBy = (ex: string) => { const has = (p: Plan | null | undefined) => !!p?.items.some((i) => i.ex === ex), s = kit.s; return [...new Set([...plansOf(s).filter((d) => has(d.data)).map((d) => d.data.name), ...Object.values(s.locals).map((l) => (l as Sketch).p ?? (l as Question).mine).filter(has).map((p) => p.name || tr('buổi mới đang soạn')), ...(s.live && has(T.toPlan(s.live)) ? [s.live.s.name] : [])])].join(', '); };
export const askDeleteEx = (ex: string) => { const name = usedBy(ex); set({ dlg: name ? { k: 'used', name } : { k: 'delex', ex } }); };
export const deleteEx = queued(async (ex: string) => { const d = docOf<object>(kit.s.docs, 'exercise', ex), n = exercise(ex, kit.s.docs)?.name; if (d) await commit([{ store: 'docs', kind: 'exercise', id: ex, data: d, deleted: true }]); set({ form: null, dlg: null }); kit.up(2); said(tr`Đã xóa ${n ?? ''}.`); });

// ---------- S12: tạ và dây đang có
export const MAX_LEVELS = 12;
const levels = async (k: 'kgs' | 'bands', l: number[]) => { const old = kit.s.docs.find((d) => d.kind === 'settings')?.data as { v: number; f: Fields } | undefined; await commit([{ store: 'docs', kind: 'settings', id: 'me', data: { v: DATA_V, ...old, f: { ...old?.f, [k]: { v: l, ed: stamp(Date.now(), old?.f[k]?.ed) } } } }]); };
export const dropLevel = queued(async (k: 'kgs' | 'bands', v: number) => levels(k, gear(kit.s)[k].filter((x) => x !== v)));
/** Trả về câu lỗi, rỗng là được. */
export const levelError = (k: 'kgs' | 'bands', t: string) => { const v = readNumber(t), l = gear(kit.s)[k]; return v === null || clampTo('kg', v) <= 0 || v > 300 ? tr('Gõ số kg lớn hơn 0, tối đa 300.') : l.includes(clampTo('kg', v)) ? tr('Đã có mức này.') : l.length >= MAX_LEVELS ? tr`Tối đa ${MAX_LEVELS} mức. Bỏ bớt một mức trước.` : ''; };
export const addLevel = queued(async (k: 'kgs' | 'bands', t: string) => { if (levelError(k, t)) return; await levels(k, [...gear(kit.s)[k], clampTo('kg', readNumber(t)!)].sort((a, b) => a - b)); });
export type { Dlg };
