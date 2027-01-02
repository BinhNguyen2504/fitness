import { tr, useLang } from '../i18n.ts';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import * as auth from '../auth.ts';
import { picture } from '../library.ts';
import { LangPick } from './parts.tsx';

export function SignIn({ email: initial, pending, close, done }: {
  email: string; pending: number; close?: () => void; done: () => void;
}) {
  const [email, setEmail] = useState(initial), [password, setPassword] = useState('');
  const [shown, setShown] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const passwordField = useRef<HTMLInputElement>(null);
  const now = useLang();
  useEffect(() => setError(''), [now]); // câu báo cũ viết bằng ngôn ngữ cũ
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { if (error && !busy) passwordField.current?.focus(); }, [error, busy]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current || !email.trim() || !password) return;
    const action = new AbortController();
    request.current = action;
    setBusy(true);
    setError('');
    const result = await auth.signIn(email.trim(), password, action.signal);
    if (action.signal.aborted) return;
    request.current = null;
    setBusy(false);
    if (result) setError(result);
    else done();
  }

  return <main className="pg signin wall h0">
    <img className="signFig" alt="" src={picture('b-wpu')} />
    {close ? <button className="txt" onClick={() => { request.current?.abort(); close(); }}>{tr('Hủy')}</button> : null}
    <div className="langs"><LangPick /></div>
    <h1>{tr('Tập')}</h1>
    <p>{close ? tr('Đăng nhập lại để đồng bộ. Dữ liệu trên máy này vẫn còn nguyên.') : tr('Đăng nhập một lần trên máy này để thấy plan và lịch sử của bạn.')}</p>
    {close && pending > 0 ? <p className="q">{tr`${pending} mục đang chờ gửi`}</p> : null}
    <form onSubmit={event => void submit(event)}>
      <label>Email<input className="inp" type="email" name="email" placeholder="ban@example.com" autoComplete="username" autoCapitalize="none" required value={email} onChange={e => setEmail(e.target.value)} readOnly={busy} /></label>
      <label htmlFor="password">{tr('Mật khẩu')}</label>
      <div className="password">
        <input className="inp" id="password" ref={passwordField} type={shown ? 'text' : 'password'} name="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} readOnly={busy} aria-describedby={error ? 'signin-error' : undefined} />
        <button className="btn" type="button" onClick={() => setShown(!shown)} aria-label={shown ? tr('Ẩn mật khẩu') : tr('Hiện mật khẩu')}>{shown ? tr('Ẩn') : tr('Hiện')}</button>
      </div>
      {error ? <p className="bad" id="signin-error" role="alert">{error}</p> : null}
      <button className="go" disabled={busy || !email.trim() || !password}>{busy ? tr('Đang đăng nhập') : error === auth.needNetwork() ? tr('Thử lại') : tr('Đăng nhập')}</button>
    </form>
    {!close ? <p className="q">{tr('Ứng dụng này chỉ có một tài khoản.')}</p> : null}
  </main>;
}
