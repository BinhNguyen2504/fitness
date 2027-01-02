import { tr } from './i18n.ts';
import { AuthClient, isAuthApiError, isAuthSessionMissingError, navigatorLock, type AuthError, type Session } from '@supabase/auth-js';
import { connectedConfig } from './auth-config.ts';
import * as store from './store.ts';

const config = import.meta.env.MODE === 'connected'
  ? connectedConfig(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
  : null;
export const connected = !!config;
const key = `tap-auth:${config?.url ?? ''}`;
const sessionLock = `lock:${key}`;
const windowsLock = `${key}:windows`;
const storageError = () => tr('Chưa mở được dữ liệu trên máy. Thử lại.');
const serviceError = () => tr('Chưa kết nối được nơi lưu dữ liệu. Dữ liệu của bạn chưa mất.');
const wrongAccount = () => tr('Dữ liệu trên máy này thuộc tài khoản khác. Đăng nhập đúng tài khoản cũ để gửi.');
export const needNetwork = () => tr('Cần có mạng để đăng nhập.');

let account: store.Account | undefined;
let client: InstanceType<typeof AuthClient> | undefined;
let releaseWindow: (() => Promise<void>) | undefined;
let loggedIn = false;
const changes = connected ? new BroadcastChannel(`${key}:changed`) : null;
let state: { start: 'loading' | 'sign-in' | 'app' | 'error'; email: string; reauth: boolean } =
  { start: 'loading', email: '', reauth: false };
const subscribers = new Set<() => void>();
export const snapshot = () => state;
export const subscribe = (fn: () => void) => { subscribers.add(fn); return () => { subscribers.delete(fn); }; };
const patch = (value: Partial<typeof state>) => {
  state = { ...state, ...value };
  subscribers.forEach(fn => fn());
};

const makeClient = (options: Partial<ConstructorParameters<typeof AuthClient>[0]>) => new AuthClient({
  url: `${config!.url}/auth/v1`,
  headers: { apikey: config!.key },
  detectSessionInUrl: false,
  fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(8000) }),
  ...options,
});

const ours = (session: Session | null) => !!account && session?.user.id === account.id;
const receive = (session: Session | null) => patch({ reauth: !ours(session) });
/** Only the service can end a session. Losing the network while the access token is old must not ask for a password. */
const ended = (error: AuthError | null) => !error || isAuthSessionMissingError(error) || (isAuthApiError(error) && error.status >= 400 && error.status < 500 && error.status !== 429);

function openClient() {
  client = makeClient({ storageKey: key, storage: store.sessionStorage, lock: navigatorLock });
  client.onAuthStateChange((event, session) => {
    if (session || event === 'SIGNED_OUT') receive(session);
    else setTimeout(refresh); // INITIAL_SESSION is also null when the refresh only failed on the network
  });
}

// While another app window can have writes in memory, this window cannot clear the shared store.
const holdWindow = () => new Promise<void>((resolve, reject) => {
  const held = navigator.locks.request(windowsLock, { mode: 'shared' }, () => new Promise<void>(release => {
    releaseWindow = () => { release(); return held; };
    resolve();
  }));
  void held.catch(reject);
});

async function openApp() {
  await holdWindow();
  const current = await store.readAccount();
  if (!current || current.lease !== account?.lease) {
    await releaseWindow?.();
    account = undefined;
    patch({ start: 'sign-in', email: '', reauth: false });
    return;
  }
  account = current;
  store.trustAccount(current);
  openClient();
  loggedIn = true;
  patch({ start: 'app', email: current.email });
}

export async function start() {
  if (!config) return;
  patch({ start: 'loading' });
  try {
    store.useAccountStore(config.url);
    account = await store.readAccount();
    if (account) await openApp();
    else patch({ start: 'sign-in' });
  } catch {
    await releaseWindow?.();
    patch({ start: 'error' });
  }
}

function message(error: AuthError) {
  if (error.status === 429) return tr('Thử lại sau ít phút.');
  if (error.code === 'invalid_credentials' || error.code === 'email_not_confirmed') return tr('Email hoặc mật khẩu chưa đúng.');
  return navigator.onLine ? serviceError() : needNetwork();
}

export async function signIn(email: string, password: string, signal: AbortSignal): Promise<string | null> {
  if (!navigator.onLine) return needNetwork();
  const previous = account;
  const tempKey = crypto.randomUUID(), staged = new Map<string, string>();
  const temp = makeClient({ storageKey: tempKey, autoRefreshToken: false, skipAutoInitialize: true,
    storage: { getItem: k => staged.get(k) ?? null, setItem: (k, v) => { staged.set(k, v); }, removeItem: k => { staged.delete(k); } } });
  let accepted = false;
  let token: string | undefined;
  try {
    const { data, error } = await temp.signInWithPassword({ email, password });
    if (error) return message(error);
    token = data.session.access_token;
    if (signal.aborted) return null;
    if (previous && previous.id !== data.user.id) return wrongAccount();
    const value = staged.get(tempKey);
    if (!value) return serviceError();
    const saved = await navigatorLock(sessionLock, 10_000, async () => {
      if (signal.aborted) return null;
      return store.saveAccount(previous, data.user.id, data.user.email ?? email, key, value, signal);
    });
    if (!saved) return signal.aborted ? null : previous ? wrongAccount() : storageError();
    accepted = true;
    account = saved;
    if (!loggedIn) await openApp();
    else {
      patch({ email: saved.email });
      receive(data.session);
      changes?.postMessage('session');
    }
    return null;
  } catch {
    return signal.aborted ? null : storageError();
  } finally {
    if (!accepted && token) void temp.admin.signOut(token, 'local').catch(() => {});
    void temp.dispose();
  }
}

const refresh = () => {
  void client?.getSession().then(({ data, error }) => { if (data.session || ended(error)) receive(data.session); }, () => {});
};
/** Access token for the sync client. null means that the owner has to sign in again. A network failure throws. */
export async function accessToken(renew: boolean): Promise<string | null> {
  if (!client) return null;
  const { data, error } = await (renew ? client.refreshSession() : client.getSession());
  if (ours(data.session)) return data.session!.access_token;
  if (!data.session && !ended(error)) throw error;
  patch({ reauth: true });
  return null;
}
export const service = config;
/** Account id of the data on this device. Set once the app is open. */
export const owner = () => account!.id;
changes?.addEventListener('message', refresh);
addEventListener('online', refresh);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });

export async function signOut(): Promise<store.SignOutBlockers | string | null> {
  return navigator.locks.request(`${key}:signout`, { ifAvailable: true }, lock => lock
    ? leave()
    : tr('Đóng các cửa sổ khác của ứng dụng rồi thử lại.'));
}

async function leave(): Promise<store.SignOutBlockers | string | null> {
  if (!client || !releaseWindow) return storageError();
  const active = client;
  await releaseWindow();
  releaseWindow = undefined;
  let cleared = false;
  try {
    return await navigator.locks.request(windowsLock, { ifAvailable: true }, async lock => {
      if (!lock) return tr('Đóng các cửa sổ khác của ứng dụng rồi thử lại.');
      const result = await navigatorLock(sessionLock, 10_000, () => store.clearAccount(key));
      if ('blockers' in result) return result.blockers;
      cleared = true;
      await active.dispose();
      // Exit locally even when the server is unreachable or the session has expired.
      if (result.session) {
        const saved = JSON.parse(result.session) as Partial<Session>;
        if (saved.access_token) await active.admin.signOut(saved.access_token, 'local').catch(() => {});
      }
      history.replaceState(null, '');
      location.reload();
      return null;
    });
  } catch {
    if (cleared) location.reload();
    return storageError();
  } finally {
    if (!cleared) await holdWindow();
  }
}
