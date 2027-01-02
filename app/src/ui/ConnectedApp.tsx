import { tr, useLang } from '../i18n.ts';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import * as auth from '../auth.ts';
import * as store from '../store.ts';
import { flush, refresh, run, useApp, whenSaved } from '../app.ts';
import { remote } from '../remote.ts';
import { recheck } from '../photo.ts';
import { createSync, type Sync } from '../sync.ts';
import { leaving as leavingWords } from '../backup-words.ts';
import { syncLines } from '../sync-words.ts';
import { App } from './App.tsx';
import { useData } from './DataPanel.tsx';
import { Offline } from './Offline.tsx';
import { Dialog } from './parts.tsx';
import { SignIn } from './SignIn.tsx';
import { SyncPanel } from './SyncPanel.tsx';

export function ConnectedApp() {
  useLang();
  const authState = useSyncExternalStore(auth.subscribe, auth.snapshot);
  const app = useApp();
  const [reauth, setReauth] = useState(false);
  const [notice, setNotice] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [blockers, setBlockers] = useState<store.SignOutBlockers | null>(null);
  const [sync, setSync] = useState<Sync | null>(null), wasReauth = useRef(false);
  const [sending, setSending] = useState(false), [why, setWhy] = useState(''), attempt = useRef(0);
  const data = useData(sync, authState.reauth);
  const dataPending = app.docs.filter(doc => doc.dirty).length;

  useEffect(() => { void auth.start(); }, []);
  useEffect(() => {
    if (authState.start !== 'app') return;
    run();
    const { url, key } = auth.service!, started = createSync(remote(url, key, auth.accessToken, auth.owner()), { flush, changed: () => { refresh(); recheck(); } }, url);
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
      setWhy(''); setBlockers(current);
    } catch {
      setNotice(tr('Chưa kiểm tra được dữ liệu trên máy. Thử lại.'));
    }
  };
  const signOut = async () => {
    if (leaving) return;
    setLeaving(true);
    try {
      const result = await auth.signOut();
      if (typeof result === 'string') { setNotice(result); setBlockers(null); }
      else if (result) setBlockers(result);
    } catch {
      setNotice(tr('Chưa đăng xuất được. Thử lại.')); setBlockers(null);
    } finally {
      setLeaving(false);
    }
  };

  if (authState.start === 'loading') return <main className="pg" aria-busy="true"><h1>{tr('Tập')}</h1></main>;
  if (authState.start === 'error') return <main className="pg"><h1>{tr('Không mở được dữ liệu trên máy')}</h1><button className="btn" onClick={() => void auth.start()}>{tr('Thử lại')}</button></main>;
  if (authState.start === 'sign-in') return <SignIn email="" pending={0} done={() => {}} />;
  if (reauth) return <SignIn email={authState.email} pending={dataPending} close={closeReauth} done={() => { setNotice(tr('Đã đăng nhập lại.')); closeReauth(); }} />;

  const account = <>{sync ? <SyncPanel sync={sync} reauth={authState.reauth} signIn={openReauth} /> : null}{data.panel}<Offline more={() => void sync?.now()} /><section aria-label={tr('Tài khoản')}>
    <h2>{tr('Tài khoản')}</h2>
    <p className="q">{authState.email}</p>
    <button className="btn wide" onClick={() => void askSignOut()}>{tr('Đăng xuất')}</button>
    {notice ? <p role="status">{notice}</p> : null}
  </section></>;

  /** Ở lại thì bỏ luôn việc đăng xuất đang chờ gửi. Lượt gửi vẫn chạy tiếp, vì nó không xóa gì. */
  const dismiss = () => { attempt.current++; setSending(false); setBlockers(null); };
  /** Xem lại những gì còn chặn, sau khi gửi hoặc sau khi tải bản sao lưu. */
  const again = async (note: string, stay = () => false) => { const current = await store.signOutBlockers(); if (stay()) return false; setWhy(store.blocksSignOut(current) ? note : ''); setBlockers(current); return !store.blocksSignOut(current); };
  const sendThenLeave = async () => {
    if (!sync || sending) return;
    const mine = ++attempt.current, stay = () => attempt.current !== mine; setSending(true);
    try {
      await sync.now(); if (stay()) return; await sync.now(); if (stay()) return; // lượt đang chạy có thể đã bỏ qua lần lưu vừa xong
      if (await again(syncLines(sync.snapshot(), 0, false, Date.now())[0]!, stay)) await signOut();
    } catch { if (!stay()) setWhy(tr('Chưa gửi được. Thử lại.')); } finally { if (!stay()) setSending(false); }
  };
  const saveFirst = async () => { const mine = attempt.current; const r = await data.download(), stay = () => attempt.current !== mine; if (r !== true) { if (!stay()) setWhy(r); return; } try { await again('', stay); } catch { if (!stay()) setWhy(tr('Chưa kiểm tra được dữ liệu trên máy. Thử lại.')); } };
  const words = blockers && leavingWords(blockers), free = blockers && !store.blocksSignOut(blockers);
  const choices: [string, () => void][] = [[tr('Ở lại'), dismiss]];
  if (free) choices.push([tr('Đăng xuất'), () => void signOut()]);
  else if (blockers && !blockers.live) {
    if (blockers.pending + blockers.photos) choices.push(authState.reauth ? [tr('Đăng nhập lại để gửi'), openReauth] : [tr('Gửi rồi đăng xuất'), () => void sendThenLeave()]);
    choices.push([tr('Tải bản sao lưu'), () => void saveFirst()]);
  }
  return <>
    <div inert={!!blockers || leaving || data.open}><App account={account} /></div>
    {data.sheet}
    {words && !leaving ? <Dialog key={words.title} title={words.title} text={[sending ? tr('Đang gửi.') : why, words.text].filter(Boolean).join(' ')} choices={sending ? [[tr('Ở lại'), dismiss]] : choices} /> : null}
    {leaving ? <div role="status" className="toast">{tr('Đang đăng xuất')}</div> : null}
  </>;
}
