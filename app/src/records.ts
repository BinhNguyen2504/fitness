// S10. Luôn ghi trên bản đầy đủ (kể cả dấu xóa), không ghi lên bản đã lọc để hiển thị.
import { tr } from './i18n.ts';
import { back, goneWords, kit as K, pastOf, type Dlg } from './app.ts';
import { stamp } from './data/merge.js';
import { doneSets } from './rules.ts';
import type { Draft, Session, SetLog } from './types.ts';

const find = (id: string) => pastOf(K.s).find(p => p.id === id)?.s;
const close = () => { K.set({ sheet: null, dlg: null }); K.lock(); };
const gone = (id: string) => { close(); back(); K.toast(goneWords(id)); };
export const askDelete = (id: string) => {
  const seen = find(id);
  if (seen) K.set({ sheet: null, dlg: { k: 'deleteSession', instance: crypto.randomUUID(), id, seen } });
};
// Mỗi lần hiện H05 có một đối tượng riêng. Lệnh chờ từ lần trước không thể xác nhận hộp mới.
export const deleteSession = K.queued(async (prompt: Extract<Dlg, { k: 'deleteSession' }>) => {
  if (K.s.dlg !== prompt) return;
  const { id, seen: data } = prompt;
  // Không để xác nhận H05 thay thế bản sửa chưa lưu. Giữ nguyên hộp thoại nếu kho còn lỗi.
  if (K.s.unsaved && (await K.commit([]) || K.s.unsaved || K.s.dlg !== prompt)) return;
  const blocked = await K.commit([{ store: 'docs', kind: 'session', id, data, deleted: true }], { dlg: null });
  if (blocked) return;
  K.toast('');
  if (K.s.route.s === 'record' && K.s.route.id === id) back();
});

const restore = K.queued((id: string, old: SetLog) => change(id, old.id, { restore: old }));
async function change(id: string, set: string, action: { edit: Draft } | { restore: SetLog } | 'delete') {
  await K.fresh();
  const s = find(id);
  if (!s) return gone(id);
  const old = s.items.flatMap(i => i.done).find(x => x.id === set);
  if (!old) return close();
  let next: SetLog;
  if (action !== 'delete' && 'restore' in action) {
    if (old.x !== action.restore.x + 1) return;
    next = { ...action.restore, x: old.x + 1, ed: stamp(Date.now(), old.ed) };
  } else {
    if (old.x % 2) return close();
    if (action === 'delete' && doneSets(s) === 1) return askDelete(id);
    next = action === 'delete' ? { ...old, x: old.x + 1 } : { ...old, ...action.edit, ed: stamp(Date.now(), old.ed) };
  }
  const data: Session = { ...s, items: s.items.map(i => ({ ...i, done: i.done.map(d => d === old ? next : d) })) };
  if (await K.commit([{ store: 'docs', kind: 'session', id, data }], { sheet: null })) return;
  K.lock();
  if (action === 'delete') K.toast(tr('Đã xóa hiệp.'), () => restore(id, old));
  else K.toast('');
}
const fromSheet = (action: { edit: Draft } | 'delete') => {
  const { route, sheet } = K.s;
  if (route.s === 'record' && sheet?.k === 'num' && sheet.set) return change(route.id, sheet.set, action);
};
export const save = K.guarded((edit: Draft) => fromSheet({ edit }));
export const remove = K.queued(() => fromSheet('delete'));
