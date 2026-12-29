// Đồ dùng chung cho kiểm thử trên trình duyệt: máy chủ tệp tĩnh, dữ liệu thử của D05 mục 4, thao tác như người dùng.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { PLANS, seedHistory } from '../../prototype/src/data.js';

// Cần Playwright và Chromium. Đặt PLAYWRIGHT là đường dẫn gói nếu không cài chung với dự án.
export const { chromium, webkit } = await import(process.env.PLAYWRIGHT ? path.join(process.env.PLAYWRIGHT, 'index.mjs') : 'playwright').catch(async () => {
  const { createRequire } = await import('node:module'); return createRequire(import.meta.url)('playwright');
});

const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json', txt: 'text/plain' };
/** Phục vụ một thư mục đã dựng. dir đổi được khi đang chạy để thử bản mới, down là mất máy chủ, broken là hàm chọn đường dẫn trả lỗi 503. */
export async function serve(dir) {
  const me = { dir, down: false, broken: null, hits: [] };
  const s = http.createServer((q, r) => {
    if (me.down) return q.socket.destroy();
    const f = path.join(me.dir, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); me.hits.push(q.url);
    if (me.broken?.(q.url)) { r.writeHead(503); return r.end(); }
    if (!f.startsWith(me.dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(fs.readFileSync(f));
  });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  me.url = `http://127.0.0.1:${s.address().port}/`; me.stop = () => { s.closeAllConnections(); s.close(); }; return me;
}

// ---------- dữ liệu thử
const LIB = Object.fromEntries(fs.readdirSync(new URL('../src/exercises/', import.meta.url)).map((f) => JSON.parse(fs.readFileSync(new URL(`../src/exercises/${f}`, import.meta.url), 'utf8'))).map((e) => [e.id, e]));
const own = (id, name, calc) => ({ kind: 'exercise', id, data: { v: 1, calc, f: { name: { v: name, ed: 1 } } } });
/** Hai bài tự thêm dùng trong ca thử: một bài giữ từng bên, và chỗ trống của Upper 3. */
export const OWN = [own('my-plank', 'Side plank', ['giây', true, 'không']), own('keo-xo', 'Kéo xô, chưa chọn bài', ['rep', false, 'không'])];
const ex = (id) => LIB[id] ?? { name: OWN.find((o) => o.id === id).data.f.name.v, calc: OWN.find((o) => o.id === id).data.calc };
export const plan = (id, name, items, made = 1) => ({ kind: 'plan', id, data: { v: 1, name, by: 'thử', made, items: items.map((i, n) => ({ id: `${id}-${n}`, sec: 'A', kg: 0, band: 0, r1: 0, r2: 0, ...i })) } });
export const UPPER = PLANS.map((p, n) => plan(p.id, p.name, p.items.map(({ ex, sec, sets, lo, hi, kg, band, r1, r2 }) => ({ ex, sec, sets, lo, hi, kg, band, r1, r2 })), n + 1));
export const upper = (n) => structuredClone(UPPER[n - 1]);
const pad = (n) => String(n).padStart(2, '0');
/** items: [mã bài, [hiệp]]. Hiệp là { r, l, kg, band }. */
export function session(id, planId, name, day, min, items) {
  const start = new Date(`${day}T18:00:00`).getTime();
  return { kind: 'session', id, data: { v: 1, plan: planId, name, start, day, end: start + min * 6e4, fin: 1, items: items.map(([e, done, sets = done.length], n) => ({ id: `${id}-${n}`, n, ex: e, sec: 'A', sets: Math.max(1, sets), orig: Math.max(1, sets), lo: 1, hi: 10, kg: 0, band: 0, r1: 0, r2: 0, name: ex(e).name, calc: ex(e).calc, fin: 1, done: done.map((d, k) => ({ id: `${id}-${n}-${k}`, n: k, kg: 0, band: 0, at: start + (k + 1) * 6e4, ed: start, x: 0, ...d })) })) } };
}
/** 12 buổi mẫu của tháng 12. */
export const HISTORY = seedHistory().map((h) => session(h.id, h.plan, h.name, h.date, h.min, h.items.map((i) => [i.ex, i.done.map(({ r, l, kg }) => ({ r, ...(l === undefined ? {} : { l }), kg })), i.sets])));
export const day = (n) => `2026-12-${pad(n)}`;

// ---------- trình duyệt
export const NOW = '2026-12-28T18:00:00+07:00';
/** Theo dõi âm báo và giữ sáng, không đổi hành vi của ứng dụng. */
const spy = () => {
  window.heard = []; const s = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { window.heard.push([Math.round(this.frequency.value), Date.now()]); return s.apply(this, a); };
  window.lit = 0; window.asked = 0;
  const fake = { async request() { window.asked++; if (window.noLight) throw new DOMException('từ chối', 'NotAllowedError'); window.lit++; const l = new EventTarget(); let on = true; l.release = async () => { if (on) { on = false; window.lit--; l.dispatchEvent(new Event('release')); } }; window.dark = () => l.release(); return l; } };
  Object.defineProperty(navigator, 'wakeLock', { value: fake, configurable: true });
};
/** Chrome trên máy thử vẽ 3D bằng phần mềm, rất chậm khi giờ giả lập trôi hàng nghìn khung hình. Ca không xét 3D thì tắt hẳn, khi đó ứng dụng phải tự dùng ảnh. */
const gl = (off) => { window.frames3d = 0; window.made3d = 0; const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { if (k !== 'webgl2') return g.call(this, k, ...a); if (off || window.no3d) return null; window.made3d++; return (window.gl3d = g.call(this, k, ...a)); }; const c = WebGL2RenderingContext.prototype.clear; WebGL2RenderingContext.prototype.clear = function (...a) { window.frames3d++; return c.apply(this, a); }; };
export const GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
export const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 };
export async function device(browser, url, { docs = [], opt = PHONE, now = NOW, gl3d = false } = {}) {
  const ctx = await browser.newContext({ ...opt, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' }), errors = [];
  await ctx.addInitScript(spy); await ctx.addInitScript(gl, !gl3d);
  const d = { ctx, errors, url, taps: 0 };
  d.open = async (at) => {
    d.page = await ctx.newPage(); d.page.setDefaultTimeout(5000);
    d.page.on('pageerror', (e) => errors.push(String(e))); d.page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errors.push(m.text()); });
    await d.page.clock.install({ time: new Date(at ?? now) }); await d.page.goto(url); await d.page.waitForSelector('main h1'); await d.page.waitForFunction(() => document.querySelector('.phone,.desk')); return d;
  };
  /** Đóng hẳn trang rồi mở lại, kho trên máy còn nguyên. */
  d.reopen = async (plus = 0) => { const t = await d.page.evaluate(() => Date.now()); await d.page.close(); return d.open(t + plus); };
  d.seed = (list) => d.page.evaluate((l) => new Promise((ok, no) => { const r = indexedDB.open('tap', 1); r.onsuccess = () => { const t = r.result.transaction(['docs'], 'readwrite'); for (const x of l) t.objectStore('docs').put({ deleted: false, base: 0, dirty: true, op: x.id, ...x }, `${x.kind}/${x.id}`); t.oncomplete = () => { r.result.close(); ok(); }; t.onabort = no; }; }), list);
  d.db = () => d.page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('tap', 1); r.onsuccess = () => { const t = r.result.transaction(['docs', 'local', 'meta', 'img']), a = t.objectStore('docs').getAll(), l = t.objectStore('local').getAll(), m = t.objectStore('meta').get('device'), g = t.objectStore('img').getAll(); t.oncomplete = () => { r.result.close(); const { live = null, ...locals } = Object.fromEntries(l.result.map((x) => [x.id, x.data])); ok({ docs: a.result, live, locals, device: m.result, img: g.result.map((x) => ({ id: x.id, type: x.type, bytes: [...new Uint8Array(x.bytes)] })) }); }; }; }));
  /** Plan đang có trong kho, theo mã. Không có hoặc đã xóa thì undefined. */
  d.plan = async (id) => (await d.db()).docs.find((x) => x.kind === 'plan' && x.id === id && !x.deleted)?.data;
  /** Đợi một điều kiện bất đồng bộ. waitForFunction coi lời hứa là đúng ngay nên không dùng được cho việc này. */
  d.wait = async (f, ms = 5000) => { for (const end = Date.now() + ms; ; ) { if (await d.page.evaluate(f)) return; if (Date.now() > end) throw new Error(`đợi quá ${ms} ms: ${f}`); await new Promise((ok) => setTimeout(ok, 50)); } };
  d.sessions = async () => (await d.db()).docs.filter((x) => x.kind === 'session' && !x.deleted);
  d.pass = (ms) => d.page.clock.runFor(ms); // giờ trôi khi ứng dụng đang mở
  d.sleep = (ms) => d.page.clock.fastForward(ms); // giờ trôi khi máy khóa hoặc ứng dụng ở nền
  d.b = (name, exact = true) => d.page.getByRole('button', { name, exact });
  /** Chạm như người dùng, đợi hết 1 giây khóa của QC-01 trừ khi wait là 0. */
  d.tap = async (name, wait = 1050) => { if (wait) await (gl3d ? d.sleep(wait) : d.pass(wait)); /* vẽ phần mềm chậm: nhảy giờ thay vì vẽ đủ mọi khung */ const b = typeof name === 'string' ? d.b(name) : name instanceof RegExp ? d.b(name, false) : name; await b.click(); d.taps++; await d.page.evaluate(() => new Promise((ok) => setTimeout(ok, 0))).catch(() => {}); if (wait) await new Promise((ok) => setTimeout(ok, gl3d ? 80 : 25)); /* giờ thật: đợi lệnh ghi xong rồi giờ giả lập mới trôi tiếp */ };
  d.see = (t) => d.page.getByText(t, { exact: false }).first().waitFor();
  d.text = async (sel = 'main') => (await d.page.locator(sel).first().innerText()).replace(/\s+/g, ' ');
  d.has = async (sel, t) => { await d.page.waitForFunction(([s, x]) => (document.querySelector(s)?.innerText ?? '').replace(/\s+/g, ' ').includes(x), [sel, t]).catch(async () => { throw new Error(`cần “${t}” trong ${sel}, đang là “${await d.text(sel).catch(() => 'không có')}”`); }); };
  /** Đợi 3D hiện. Giờ giả lập phải trôi thì trang mới chạy tiếp. */
  d.see3d = async () => { for (let k = 0; k < 200; k++) { if (await d.page.evaluate(() => !!document.querySelector('.slot canvas') && !document.querySelector('.slot img'))) return d.pass(50); await d.pass(20); await new Promise((ok) => setTimeout(ok, 50)); } throw new Error(`không thấy 3D: ${await d.text('.slot')}`); };
  await d.open(); if (docs.length) { await d.seed(docs); await d.reopen(); } return d;
}
