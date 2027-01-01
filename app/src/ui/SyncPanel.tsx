// Mục Đồng bộ của S12. Chỉ có ở bản kết nối.
import { useSyncExternalStore } from 'react';
import { look, useApp } from '../app.ts';
import { leftLines, syncLines } from '../sync-words.ts';
import type { Sync } from '../sync.ts';

export function SyncPanel({ sync, reauth, signIn }: { sync: Sync; reauth: boolean; signIn: () => void }) {
  const status = useSyncExternalStore(sync.subscribe, sync.snapshot), { docs } = useApp();
  const [main, ...more] = syncLines(status, docs.filter((d) => d.dirty).length, reauth, Date.now());
  return <section aria-label="Đồng bộ">
    <h2>Đồng bộ</h2>
    <p role="status">{main}</p>
    {more.map((t) => <p key={t} className="q">{t}</p>)}
    {leftLines(status, (id) => look(id)?.name).map((t) => <p key={t}>{t}</p>)}
    {reauth ? <button className="btn wide" onClick={signIn}>Đăng nhập lại</button>
      : status.problem === 'empty' ? <button className="btn wide" disabled={status.busy} onClick={() => void sync.resendAll()}>Gửi lại tất cả</button>
      : <button className="btn wide" disabled={status.busy} onClick={() => void sync.now()}>Gửi ngay</button>}
  </section>;
}
