import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { chromium, serve, UPPER } from './lib.mjs';

const origin = 'https://fitness-test.supabase.co';
process.env.VITE_SUPABASE_URL = origin;
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_auth_test';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const output = await mkdtemp(join(tmpdir(), 'tap-auth-'));
let server, browser;

const owner = '00000000-0000-4000-8000-000000000001', other = '00000000-0000-4000-8000-000000000002';
const email = 'owner@example.test';
const session = id => ({ access_token: 'fake-access-' + id, refresh_token: 'fake-refresh-' + id, token_type: 'bearer', expires_in: 3600,
  user: { id, email: id === owner ? email : 'other@example.test', aud: 'authenticated', role: 'authenticated', created_at: new Date().toISOString(), app_metadata: {}, user_metadata: {} } });

const button = (page, name) => page.getByRole('button', { name, exact: true });
const waitText = (page, text) => page.getByText(text, { exact: true }).waitFor();
const authenticate = async (page, username, password) => {
  await page.getByRole('textbox', { name: 'Email' }).fill(username);
  await page.locator('#password').fill(password);
  await page.locator('#password').press('Enter');
};
const signOut = async page => {
  await button(page, 'Đăng xuất').click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Đăng xuất', exact: true }).click();
};
const database = (page, action) => page.evaluate(([name, op, plan]) => new Promise((resolve, reject) => {
  const open = indexedDB.open(`tap:${name}`);
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const db = open.result, txn = db.transaction(['meta', 'docs'], 'readwrite');
    const meta = txn.objectStore('meta'), docs = txn.objectStore('docs');
    const account = meta.get('account'), rows = docs.getAll(), key = `tap-auth:${name}`;
    if (op === 'expire') {
      const token = meta.get(key);
      token.onsuccess = () => meta.put(JSON.stringify({ ...JSON.parse(token.result), expires_at: 1 }), key);
    }
    if (op === 'queue') docs.put({ ...plan, dirty: true, deleted: false, base: 0, op: 'test' }, `plan/${plan.id}`);
    if (op === 'ack') docs.put({ ...plan, dirty: false, deleted: false, base: 1, op: 'test' }, `plan/${plan.id}`);
    txn.oncomplete = () => { db.close(); resolve({ account: account.result, docs: rows.result }); };
    txn.onabort = () => { db.close(); reject(txn.error); };
  };
}), [origin, action, UPPER[0]]);

try {
  await build({ mode: 'connected', logLevel: 'error', build: { outDir: output } });
  server = await serve(output);
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1100, height: 760 }, serviceWorkers: 'block' });
  const revoked = [];
  let logoutUnavailable = false;
  let delayPasswordResponse;
  let refreshes = 0;
  await context.route(`${origin}/**`, async route => {
    const request = route.request(), url = new URL(request.url());
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*',
      'access-control-expose-headers': 'x-supabase-api-version', 'x-supabase-api-version': '2024-01-01' };
    const answer = (status, json) => route.fulfill({ status, headers, json });
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (url.pathname === '/auth/v1/logout') {
      revoked.push([url.searchParams.get('scope'), request.headers().authorization]);
      return logoutUnavailable ? answer(503, { msg: 'Temporarily unavailable' }) : route.fulfill({ status: 204, headers });
    }
    if (url.searchParams.get('grant_type') === 'refresh_token') {
      refreshes++;
      return answer(400, { code: 'refresh_token_not_found', msg: 'Refresh token expired' });
    }
    if (url.pathname === '/auth/v1/token') {
      const data = request.postDataJSON();
      if (data.password === 'wrong') return answer(400, { code: 'invalid_credentials', msg: 'Invalid login credentials' });
      if (data.password === 'rate') return answer(429, { code: 'over_request_rate_limit', msg: 'Too many requests' });
      if (data.password === 'wait') await new Promise(resolve => { delayPasswordResponse = resolve; });
      return answer(200, session(data.email === email ? owner : other));
    }
    return answer(404, { msg: 'Unexpected endpoint in auth test' });
  });

  const page = await context.newPage();
  page.on('pageerror', error => console.error(error.message));
  page.setDefaultTimeout(5000);
  await page.goto(server.url);
  await button(page, 'Đăng nhập').waitFor();
  assert.equal(await button(page, 'Đăng nhập').isDisabled(), true);
  assert.equal(await page.evaluate(async () => (await indexedDB.databases()).some(x => x.name === 'tap')), false);
  assert.equal(await page.getByRole('button', { name: /Đăng ký/ }).count(), 0);
  await authenticate(page, email, 'wrong');
  await waitText(page, 'Email hoặc mật khẩu chưa đúng.');
  assert.equal(await page.locator('#password').evaluate(e => e === document.activeElement), true);
  await authenticate(page, email, 'rate');
  await waitText(page, 'Thử lại sau ít phút.');
  await button(page, 'Hiện mật khẩu').click();
  assert.equal(await page.locator('#password').getAttribute('type'), 'text');
  // S11-10: chọn English ở màn đăng nhập, câu báo cũ mất, đăng nhập xong và mở lại vẫn là tiếng Anh.
  await button(page, 'English').click();
  await button(page, 'Sign in').waitFor();
  await page.getByText('Thử lại sau ít phút.').waitFor({ state: 'detached' });
  await page.locator('#password').fill('wrong');
  await button(page, 'Sign in').click();
  await waitText(page, 'Wrong email or password.');
  assert.doesNotMatch((await page.locator('main').innerText()).replace('Tiếng Việt', ''), /[À-ɏḀ-ỿ]/);
  await page.locator('#password').fill('correct');
  await button(page, 'Sign in').click();
  await button(page, 'Settings').waitFor();
  await page.reload();
  await button(page, 'Settings').click();
  assert.doesNotMatch((await page.locator('main').innerText()).replace('Tiếng Việt', ''), /[À-ɏḀ-ỿ]/);
  await button(page, 'Tiếng Việt').click();
  await button(page, 'Tập').click();
  await button(page, 'Cài đặt').waitFor();
  assert.equal((await database(page)).account.id, owner);

  await page.reload();
  await button(page, 'Cài đặt').click();
  await waitText(page, email);
  await database(page, 'queue');
  await database(page, 'expire');
  const refreshRequest = page.waitForRequest(request => new URL(request.url()).searchParams.get('grant_type') === 'refresh_token');
  await page.reload();
  await refreshRequest;
  await button(page, 'Đăng nhập lại').waitFor();
  assert.ok(refreshes > 0);
  await waitText(page, 'Cần đăng nhập lại để đồng bộ, 1 mục chờ gửi');
  const second = await context.newPage();
  await second.goto(server.url);
  await button(second, 'Cài đặt').click();
  await button(second, 'Đăng nhập lại').waitFor();
  await button(page, 'Đăng nhập lại').click();
  const waiting = page.waitForRequest(request => request.postData()?.includes('"password":"wait"'));
  await authenticate(page, email, 'wait');
  await waiting;
  await button(page, 'Hủy').click();
  const dismissed = page.waitForRequest(request => request.url() === `${origin}/auth/v1/logout?scope=local`);
  assert.ok(delayPasswordResponse);
  delayPasswordResponse();
  await dismissed;
  await button(second, 'Đăng nhập lại').waitFor();
  await button(page, 'Đăng nhập lại').click();
  await authenticate(page, 'other@example.test', 'correct');
  await waitText(page, 'Dữ liệu trên máy này thuộc tài khoản khác. Đăng nhập đúng tài khoản cũ để gửi.');
  assert.equal((await database(page)).account.id, owner);
  assert.equal((await database(page)).docs.length, 1);
  await authenticate(page, email, 'correct');
  await waitText(page, 'Đã đăng nhập lại.');
  await button(second, 'Đăng nhập lại').waitFor({ state: 'hidden' });

  await button(page, 'Đăng xuất').click();
  await waitText(page, 'Còn 1 mục chưa gửi');
  await button(page, 'Ở lại').click();
  await database(page, 'ack');
  await Promise.all([button(page, 'Đăng xuất').click(), button(second, 'Đăng xuất').click()]);
  await Promise.all([page, second].map(tab => tab.getByRole('alertdialog').getByRole('button', { name: 'Đăng xuất', exact: true }).click()));
  await Promise.all([page, second].map(tab => waitText(tab, 'Đóng các cửa sổ khác của ứng dụng rồi thử lại.')));
  assert.equal((await database(page)).account.id, owner);
  await second.close();
  await page.waitForFunction(async name => (await navigator.locks.query()).held.filter(lock => lock.name === name).length === 1, `tap-auth:${origin}:windows`);
  logoutUnavailable = true;
  const previousRevocations = revoked.length;
  await signOut(page);
  await button(page, 'Đăng nhập').waitFor().catch(async error => {
    throw new Error(await page.locator('body').innerText(), { cause: error });
  });
  assert.deepEqual(await database(page), { account: undefined, docs: [] });
  assert.ok(revoked.some(([scope, token]) => scope === 'local' && token === 'Bearer fake-access-' + other));
  assert.deepEqual(revoked.slice(previousRevocations), [['local', 'Bearer fake-access-' + owner]]);
  assert.ok(revoked.every(([scope]) => scope === 'local'));
  console.log('OK sign-in, persistence, expiry, reauth, ownership, and local sign-out guards');
} finally {
  await browser?.close();
  server?.stop();
  await rm(output, { recursive: true, force: true });
}
