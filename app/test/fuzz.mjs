// Chuỗi thao tác ngẫu nhiên trên ứng dụng thật, IndexedDB thật: ghi, hoàn tác, thay bài, kết thúc, tập tiếp, sửa và xóa ở S10, lúc có chỗ lúc hết chỗ.
// node test/fuzz.mjs <một|hai> [số chuỗi] [hạt giống]. Một cửa sổ thì không được tự chặn. Hai cửa sổ thì được chặn, nhưng không được sai tổng hay mất hiệp.
// Chạy khi đổi cách trộn hay cách ghi của buổi tập. Không nằm trong npm test vì mất vài phút. Không thử giao diện và giây khóa chạm.
import fs from 'node:fs';
import { build } from 'vite';
import { chromium, serve, plan } from './lib.mjs';
const [mode = 'một', N = 100, seed0 = 1] = [process.argv[2], +(process.argv[3] ?? 100), +(process.argv[4] ?? 1)], root = new URL('..', import.meta.url).pathname, out = `dist-chuoi-${process.pid}`;
if (!['một', 'hai'].includes(mode)) throw new Error('chế độ là một hoặc hai');
/** Bản dựng riêng: mở trạng thái và hành động cho bộ thử, bỏ giây khóa chạm, không vẽ giao diện. Mã trong src/ không đổi. */
const LOCK = 'const lock = () => { lockTo = Date.now() + 1000; };';
const open = { name: 'tap-chuoi', enforce: 'pre', transform(code, id) {
  if (id.endsWith('/src/app.ts')) { if (!code.includes(LOCK)) this.error('app.ts đã đổi dòng khóa chạm, sửa lại fuzz.mjs'); return `${code.replace(LOCK, 'const lock = () => { lockTo = 0; };')}\n(window as any).__t = { get s() { return S; }, get q() { return queue; }, get busy() { return busy; } };`; }
  if (id.endsWith('/src/main.tsx')) return `import * as A from './app.ts'; import * as P from './plans.ts'; import * as H from './records.ts'; import * as R from './rules.ts'; import { shown } from './data/merge.js';
    (window as any).__m = { A, P, H, R, shown }; A.run(); document.getElementById('app')!.innerHTML = '<main><h1>x</h1><div class="phone"></div></main>';`;
} };
await build({ root, plugins: [open], logLevel: 'error', build: { outDir: out, emptyOutDir: true } });
const s = await serve(`${root}${out}`), b = await chromium.launch();
const docs = [plan('p', 'Thử', [{ ex: 'pike', sets: 3, lo: 6, hi: 8 }, { ex: 'lsit', sets: 3, lo: 6, hi: 8 }])];
let seed = seed0; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); };
const driver = () => {
  const T = () => window.__t, M = () => window.__m, nap = (ms = 0) => new Promise((ok) => setTimeout(ok, ms));
  const calm = async () => { for (let k = 0; k < 2; k++) { await nap(3); let q; do { q = T().q; await q; } while (q !== T().q || T().busy && await nap(1)); } };
  const sets = (x) => x ? x.items.flatMap((i) => i.done.filter((d) => d.x % 2 === 0).map((d) => d.id)).sort() : [];
  window.fill = (f) => { const P = IDBObjectStore.prototype; P.real ??= P.put; P.put = f ? function (...a) { const r = P.real.apply(this, a); this.transaction.abort(); return r; } : P.real; window.full = f; };
  window.raw = () => new Promise((ok) => { const r = indexedDB.open('tap', 1); r.onsuccess = () => { const t = r.result.transaction(['docs', 'local']), a = t.objectStore('docs').getAll(), l = t.objectStore('local').get('live'); t.oncomplete = () => { r.result.close(); ok({ docs: a.result.filter((x) => x.kind === 'session'), live: l.result?.data ?? null }); }; }; });
  const mine = () => { const S = T().s; return S.live?.s ?? S.ended?.s ?? S.docs.find((d) => d.kind === 'session' && d.id === window.cur && !d.deleted)?.data ?? null; };
  window.peek = () => { const S = T().s, x = mine(); return { id: S.live?.id ?? window.cur, where: S.route.s, live: !!S.live, sets: sets(x), done: x ? M().R.doneSets(x) : 0, all: x ? M().R.allSets(S.live ? x : { ...x, items: M().shown(x) }) : 0, clash: S.clash, dlg: S.dlg?.k ?? null, unsaved: S.unsaved, toast: S.toast }; };
  window.act = async (r1, r2, r3) => {
    const { A, P, H, R } = M(), S = T().s; let name = '';
    const pick = (l, r) => l[r % l.length];
    if (S.clash) { A.reload(); name = 'tải bản mới'; }
    else if (S.dlg?.k === 'deleteSession') { if (r2 % 3) { A.kit.set({ dlg: null }); name = 'giữ lại'; } else { H.deleteSession(S.dlg); name = 'xóa buổi'; } }
    else if (S.ask) { A.kit.set({ ask: null }); name = 'bỏ hỏi'; }
    else if (S.live) {
      if (S.route.s !== 'tap') { A.resume(); name = 'vào tập'; } else {
      const a = S.live, open = R.open(a.s), i = pick(open, r2);
      const did = window.did; window.did = null; let c = r1 % 12; if (did === 'tập tiếp' && r3 % 2) c = 3; else if (did === 'ghi' && r3 % 4 === 0) c = 6; else if (did === 'thay' && r3 % 3 === 0) c = 10; else if (did === 'hoàn tác' && r3 % 3 === 0) c = 10;
      const i0 = i; const target = c === 6 && did === 'ghi' ? R.current(a) : i0;
      switch (c) {
        case 0: case 1: case 2: if (R.full(R.current(a))) { A.openItem(i.id); name = 'mở bài'; } else { if (a.phase === 'logged') { A.noRest(); await calm(); } if (T().s.live && !R.full(R.current(T().s.live))) { A.done(); name = 'ghi'; } } break;
        case 3: case 4: case 5: A.undo(); name = 'hoàn tác'; break;
        case 6: case 7: { const ex = pick(['ring-dips', 'pullup', 'lsit', 'pike'], r3); A.openSheet({ k: 'pick', item: target.id }); P.pickToday(ex, target.id); await calm(); A.closeSheet(); name = 'thay ' + ex; break; }
        case 8: A.openItem(i.id); name = 'mở bài'; break;
        case 9: P.moveToday(i.id, r3 % open.length); name = 'đổi chỗ'; break;
        default: if (R.doneSets(a.s) || r3 % 6 === 0) { A.finish(); name = 'kết thúc'; } else if (!R.full(R.current(a)) && a.phase !== 'logged') { A.done(); name = 'ghi'; }
      } }
    }
    else if (S.route.s === 'done') { if (r1 % 8) { A.again(); name = 'tập tiếp'; } else { A.close(); name = 'xong'; } }
    else if (S.route.s === 'record') {
      const x = S.docs.find((d) => d.kind === 'session' && d.id === S.route.id && !d.deleted)?.data, l = x?.items.flatMap((i) => i.done.filter((d) => d.x % 2 === 0).map((d) => [i.id, d])) ?? [];
      if (S.undoToast && r1 % 2) { S.undoToast(); name = 'khôi phục'; }
      else if (!l.length || r1 % 5 === 0) { A.back(); name = 'rời S10'; }
      else { const [item, d] = pick(l, r2); A.openSheet({ k: 'num', item, set: d.id }); if (r3 % 3) { H.remove(); name = 'xóa hiệp'; } else { H.save({ r: 1 + r3 % 30, kg: d.kg, band: d.band }); name = 'sửa hiệp'; } }
    }
    else { const has = S.docs.some((d) => d.kind === 'session' && d.id === window.cur && !d.deleted); if (has) { A.openRecord(window.cur); name = 'mở S10'; } }
    await calm(); window.did = name.startsWith('thay') ? 'thay' : name; return name;
  };
  window.begin = async () => { M().A.start('p'); await calm(); if (T().s.ask) { M().A.startOver('p', T().s.ask.id); await calm(); } window.cur = T().s.live?.id; return window.cur; };
  window.retryNow = async () => { M().A.retry(); await calm(); };
  window.wake = async () => { document.dispatchEvent(new Event('visibilitychange')); await calm(); };
  window.calm = calm;
};
const res = { chuỗi: 0, 'thao tác': 0, 'tự chặn': 0, 'sai tổng': 0, 'mất hoặc sống lại': 0, kẹt: 0, chặn: 0, 'kết thúc khi lỗi ≥2': 0 }, bad = [];
const ctx = await b.newContext({ serviceWorkers: 'block' }); await ctx.addInitScript(driver);
const openPage = async () => { const p = await ctx.newPage(); p.navs = []; p.on('framenavigated', (f) => p.navs.push(f.url())); p.on('pageerror', (e) => bad.push('lỗi trang ' + e)); await p.goto(s.url); await p.waitForFunction(() => window.__t?.s.boot === 'ok'); return p; };
let pages = [await openPage()];
await pages[0].evaluate((l) => new Promise((ok) => { const r = indexedDB.open('tap', 1); r.onsuccess = () => { const t = r.result.transaction(['docs'], 'readwrite'); t.objectStore('docs').clear(); for (const x of l) t.objectStore('docs').put({ deleted: false, base: 0, dirty: true, op: x.id, ...x }, `${x.kind}/${x.id}`); t.oncomplete = () => { r.result.close(); ok(); }; }; }), docs);
const fresh = async () => { for (const p of pages) await p.close(); await (async () => { const p = await ctx.newPage(); await p.goto(s.url); await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('tap', 1); r.onsuccess = () => { const t = r.result.transaction(['docs', 'local', 'meta'], 'readwrite'), o = t.objectStore('docs'); o.getAllKeys().onsuccess = (e) => { for (const k of e.target.result) if (k.startsWith('session/')) o.delete(k); }; t.objectStore('local').clear(); t.oncomplete = () => { r.result.close(); ok(); }; }; })); await p.close(); })(); pages = [await openPage()]; if (mode === 'hai') pages.push(await openPage()); };
for (let n = 0; n < N; n++) {
  await fresh(); const log = [], say = (k, why) => { if (!log.failed) { log.failed = true; res[k]++; bad.push(`#${n} ${k}: ${why}\n   ${log.join(' · ')}`); } };
  let id; try { id = await pages[0].evaluate(() => begin()); } catch (e) { console.log('điều hướng ở chuỗi', n, pages[0].navs, String(e).slice(0, 120)); n--; continue; } for (const p of pages.slice(1)) await p.evaluate((i) => { window.cur = i; return wake(); }, id);
  let ends = 0, most = 0, seen = new Map();
  const check = async (w, p) => {
    const raw = await p.evaluate(() => raw()), row = raw.docs.find((x) => x.id === id);
    if (row && !row.deleted) { const t = await p.evaluate((x) => { const s = { ...x, items: __m.shown(x) }; return [__m.R.doneSets(s), __m.R.allSets(s)]; }, row.data); if (t[1] !== 6 || t[0] > 6) say('sai tổng', `kho ${t}`); }
    for (const x of row?.data.items.flatMap((i) => i.done) ?? []) { if ((seen.get(x.id) ?? 0) > x.x) say('mất hoặc sống lại', `dấu lùi ${x.id}`); seen.set(x.id, x.x); }
    for (const k of seen.keys()) if (!row?.data.items.some((i) => i.done.some((x) => x.id === k))) say('mất hoặc sống lại', 'hiệp biến mất khỏi kho');
    return { row, live: raw.live };
  };
  for (let k = 0, steps = 25 + rnd(35); k < steps && !log.failed; k++) {
    const w = mode === 'hai' && rnd(100) < 40 ? 1 : 0, p = pages[w], was = await p.evaluate(() => peek()); let name = '';
    const r = rnd(100);
    if (r < (was.unsaved ? 6 : 15)) { const f = !(await p.evaluate(() => !!window.full)); await p.evaluate((x) => fill(x), f); name = `chỗ ${f ? 'hết' : 'có'}`; if (!f) { const v = rnd(3); if (v) await p.evaluate((x) => (x === 1 ? retryNow() : wake()), v); } }
    else name = await p.evaluate((x) => act(...x), [rnd(1000), rnd(1000), rnd(1000)]);
    const now = await p.evaluate(() => peek()); log.push(`${w ? 'B:' : ''}${name}${now.clash ? '!' : ''}`); res['thao tác']++;
    if (name === 'kết thúc' && now.unsaved) { ends++; most = Math.max(most, ends); } if (!now.unsaved) ends = 0;
    if (now.clash) { res.chặn++; if (mode === 'một') say('tự chặn', now.clash.join('; ')); }
    if (mode === 'một') {
      if (/vừa đổi|cửa sổ khác|thiết bị khác|Không làm được/.test(now.toast)) say('tự chặn', now.toast);
      const plus = now.sets.filter((x) => !was.sets.includes(x)).length, minus = was.sets.filter((x) => !now.sets.includes(x)).length;
      const may = name === 'ghi' ? [1, 0] : name === 'hoàn tác' || name === 'xóa hiệp' ? [0, 1] : name === 'khôi phục' ? [1, 0] : name === 'xóa buổi' ? [0, 99] : [0, 0];
      if (plus > may[0] || minus > may[1]) say('mất hoặc sống lại', `${name} +${plus} -${minus}`);
      if (now.sets.length && now.all !== 6) say('sai tổng', `màn hình ${now.done}/${now.all}`);
      if (!now.unsaved && !log.failed) { const { row, live } = await check(w, p), src = live ? live.s : row && !row.deleted ? row.data : null, l = src ? src.items.flatMap((i) => i.done.filter((x) => x.x % 2 === 0).map((x) => x.id)).sort() : []; if (JSON.stringify(l) !== JSON.stringify(now.sets)) say('mất hoặc sống lại', `kho khác màn hình sau ${name}`); }
      if (!now.sets.length && name !== 'hoàn tác' && !now.live) break;
    } else {
      if (now.live && now.id === id && now.sets.length && (now.all !== 6 || now.done > 6)) say('sai tổng', `màn hình ${now.done}/${now.all}`);
      await check(w, p);
      if (was.clash && now.clash && name === 'tải bản mới') say('kẹt', 'tải lại vẫn báo');
    }
  }
  if (most > 1) res['kết thúc khi lỗi ≥2']++; res.chuỗi++;
}
console.log(mode, 'cửa sổ, hạt giống', seed0, JSON.stringify(res)); for (const x of bad.slice(0, 3)) console.log('  ', x);
await b.close(); s.stop(); fs.rmSync(`${root}${out}`, { recursive: true }); process.exit(bad.length ? 1 : 0);
