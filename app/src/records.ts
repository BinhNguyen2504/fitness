// S10. Luôn ghi trên bản đầy đủ (kể cả dấu xóa), không ghi lên bản đã lọc để hiển thị.
import { back, kit as K, pastOf } from './app.ts';
import { stamp } from './data/merge.js';
import { doneSets } from './rules.ts';
import { localRow } from './store.ts';
import type { Draft, Session, SetLog } from './types.ts';

const find = (id: string) => pastOf(K.s).find(p => p.id === id)?.s;
const close = () => { K.set({ sheet: null, dlg: null }); K.lock(); };
const gone = () => { close(); back(); K.toast('Buổi này đã được xóa trên thiết bị khác.'); };
export const askDelete = (id: string) => K.set({ sheet: null, dlg: { k: 'deleteSession', id } });
export const deleteSession = K.queued(async (id: string) => {
  if (K.s.dlg?.k !== 'deleteSession' || K.s.dlg.id !== id) return;
  await K.fresh();
  const data = find(id);
  if (!data) return gone();
  await K.commit([{ store: 'docs', kind: 'session', id, data, deleted: true }, localRow('ask:' + id)], { dlg: null });
  K.toast('');
  back();
});

const restore = K.queued((id: string, old: SetLog) => change(id, old.id, { restore: old }));
async function change(id: string, set: string, action: { edit: Draft } | { restore: SetLog } | 'delete') {
  await K.fresh();
  const s = find(id);
  if (!s) return gone();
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
  await K.commit([{ store: 'docs', kind: 'session', id, data }], { sheet: null });
  K.lock();
  if (action === 'delete') K.toast('Đã xóa hiệp.', () => restore(id, old));
  else K.toast('');
}
const fromSheet = (action: { edit: Draft } | 'delete') => {
  const { route, sheet } = K.s;
  if (route.s === 'record' && sheet?.k === 'num' && sheet.set) return change(route.id, sheet.set, action);
};
export const save = K.guarded((edit: Draft) => fromSheet({ edit }));
export const remove = K.queued(() => fromSheet('delete'));
