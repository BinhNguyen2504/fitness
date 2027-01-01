import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as auth from '../auth.ts';
import * as store from '../store.ts';
import { flush, refresh, run, useApp, whenSaved } from '../app.ts';
import { remote } from '../remote.ts';
import { createSync, type Sync } from '../sync.ts';
import { queued } from '../sync-words.ts';
import { App } from './App.tsx';
import { Dialog } from './parts.tsx';
import { SignIn } from './SignIn.tsx';
import { SyncPanel } from './SyncPanel.tsx';

export function ConnectedApp() {
  const authState = useSyncExternalStore(auth.subscribe, auth.snapshot);
  const app = useApp();
  const [reauth, setReauth] = useState(false);
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [blockers, setBlockers] = useState<store.SignOutBlockers | null>(null);
  const [sync, setSync] = useState<Sync | null>(null), wasReauth = useRef(false);
  const dataPending = app.docs.filter(doc => doc.dirty).length;

  useEffect(() => { void auth.start(); }, []);
  useEffect(() => {
    if (authState.start !== 'app') return;
    run();
    const { url, key } = auth.service!, started = createSync(remote(url, key, auth.accessToken), { flush, changed: refresh }, url);
    whenSaved(started.saved); setSync(started); void started.now();
    return () => { whenSaved(() => {}); started.stop(); };
  }, [authState.start]);
  // Signing in again, here or in another window, sends the queue.
  useEffect(() => { if (wasReauth.current && !authState.reauth) void sync?.now(); wasReauth.current = authState.reauth; }, [authState.reauth, sync]);
  useEffect(() => {
    const back = () => setReauth(false);
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, []);

  const openReauth = () => {
    if (reauth) return;
    setConfirm(false);
    setBlockers(null);
    setNotice('');
    history.pushState(history.state, '');
    setReauth(true);
  };
  const closeReauth = () => { history.back(); };
  const askSignOut = async () => {
    setNotice('');
    try {
      const current = await store.signOutBlockers();
      setBlockers(store.blocksSignOut(current) ? current : null);
      setConfirm(!store.blocksSignOut(current));
    } catch {
      setNotice('Chưa kiểm tra được dữ liệu trên máy. Thử lại.');
    }
  };
  const signOut = async () => {
    if (leaving) return;
    setLeaving(true);
    try {
      const result = await auth.signOut();
      if (typeof result === 'string') setNotice(result);
      else if (result) setBlockers(result);
    } catch {
      setNotice('Chưa đăng xuất được. Thử lại.');
    } finally {
      setLeaving(false);
      setConfirm(false);
    }
  };

  if (authState.start === 'loading') return <main className="pg" aria-busy="true"><h1>Tập</h1></main>;
  if (authState.start === 'error') return <main className="pg"><h1>Không mở được dữ liệu trên máy</h1><button className="btn" onClick={() => void auth.start()}>Thử lại</button></main>;
  if (authState.start === 'sign-in') return <SignIn email="" pending={0} done={() => {}} />;
  if (reauth) return <SignIn email={authState.email} pending={dataPending} close={closeReauth} done={() => { setNotice('Đã đăng nhập lại.'); closeReauth(); }} />;

  const account = <>{sync ? <SyncPanel sync={sync} reauth={authState.reauth} signIn={openReauth} /> : null}<section aria-label="Tài khoản">
    <h2>Tài khoản</h2>
    <p className="q">{authState.email}</p>
    <button className="btn wide" onClick={() => void askSignOut()}>Đăng xuất</button>
    {notice ? <p role="status">{notice}</p> : null}
  </section></>;

  const dismiss = () => { setConfirm(false); setBlockers(null); };
  return <>
    <div inert={confirm || !!blockers || leaving}><App account={account} /></div>
    {blockers ? <Dialog title="Chưa thể đăng xuất" text={[
      blockers.live && 'Kết thúc buổi đang tập trước khi đăng xuất.',
      blockers.pending > 0 && `Còn ${queued(blockers.pending)}.`,
      blockers.drafts > 0 && `Còn ${blockers.drafts} bản nháp chưa lưu.`,
      blockers.questions > 0 && `Còn ${blockers.questions} thay đổi chưa trả lời.`,
      blockers.writing && 'Máy đang còn thay đổi chưa lưu.',
    ].filter(Boolean).join(' ')} choices={[
      ['Ở lại', dismiss],
      ...(authState.reauth && blockers.pending > 0 ? [['Đăng nhập lại để gửi', openReauth] as [string, () => void]] : []),
    ]} /> : null}
    {confirm && !leaving ? <Dialog title="Đăng xuất khỏi máy này?" text="Plan và lịch sử vẫn còn trên tài khoản. Máy này sẽ xóa bản lưu của nó." choices={[['Ở lại', dismiss], ['Đăng xuất', () => void signOut()]]} /> : null}
    {leaving ? <div role="status" className="toast">Đang đăng xuất</div> : null}
  </>;
}
