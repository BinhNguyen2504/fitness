// node big.mjs <dist> <ra>: S03 với chữ lớn, nút chính có chạm được không
import fs from 'node:fs'; const L = await import('../../../app/test/lib.mjs'); const { chromium, device, serve, PHONE, plan, GL } = L;
const [,, dist, out] = process.argv; fs.mkdirSync(out, { recursive: true }); const s = await serve(dist), b = await chromium.launch({ args: GL }); let bad = 0, all = 0;
const look = (d) => d.page.evaluate(() => { const g = document.querySelector('.tap .go'), r = g.getBoundingClientRect(), hit = [.1, .5, .9].every((k) => { const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height * k); return e && g.contains(e); }), t = document.querySelector('.tap');
  const wide = [...t.querySelectorAll('*')].filter((e) => { const q = e.getBoundingClientRect(); return q.width && (q.right > innerWidth + 1 || q.left < -1) && !e.closest('.slot, .row, .steps'); }).map((e) => `${e.className || e.tagName}:${Math.round(e.getBoundingClientRect().right)}`);
  const kids = [...t.querySelectorAll('.pan > :not(.act)')].map((e) => [e.className, e.getBoundingClientRect()]), lap = []; for (const [a, p] of kids) for (const [b, q] of kids) if (a < b && p.top < q.bottom - 2 && q.top < p.bottom - 2 && p.left < q.right && q.left < p.right && !(innerWidth && [a, b].some((x) => x.includes('how')) && !document.querySelector('.xl'))) lap.push(`${a}×${b}`);
  const gr = g.getBoundingClientRect(), fs = parseFloat(getComputedStyle(document.documentElement).fontSize); if (fs < 20 && innerHeight > 620) for (const e of t.querySelectorAll('.pan > :not(.act), .ctr > *')) { const q = e.getBoundingClientRect(); if (q.height && q.bottom > gr.top + 1 && q.top < gr.bottom) lap.push('nút đè ' + (e.className || e.tagName) + ' ' + Math.round(q.bottom - gr.top)); } return { lap, hit: hit && r.bottom <= innerHeight + 1, top: Math.round(r.top), bottom: Math.round(r.bottom), wide: wide.slice(0, 4), over: t.scrollHeight - t.clientHeight }; });
const inset = async (d) => { if (!process.env.NOTCH) return; const c = await d.page.context().newCDPSession(d.page); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34 } }); };
const one = async ([w, h], en) => {
  const docs = [plan('p', 'Buổi thử', [{ ex: 'skin-the-cat', sets: 10, lo: 6, hi: 8, r1: 90, r2: 120 }]), plan('g', 'Buổi giây', [{ ex: 'front-lever', sets: 3, lo: 10, hi: 20 }])];
  const d = await device(b, s.url, { docs, opt: { ...PHONE, viewport: { width: w, height: h } } });
  if (en) { await d.page.evaluate(() => localStorage.setItem('x', '1')); await d.tap(/^Cài đặt/); await d.tap('English'); await d.tap('Back'); }
  await d.page.addStyleTag({ content: '' }).catch(() => {}); await inset(d);
  const size = (v) => d.page.evaluate((v) => { document.documentElement.style.fontSize = v + 'px'; dispatchEvent(new Event('resize')); }, v);
  const state = async (n) => { for (const v of [17, 24, 28, 34]) { await size(v); await d.pass(200); const r = await look(d); all++; const k = r.hit && !r.wide.length && !r.lap.length; if (!k) bad++; if (!k || v === 34) console.log(k ? 'ok  ' : 'HỎNG', `${w}x${h}`, en ? 'en' : 'vi', n, v, JSON.stringify(r)); if (v === 34) await d.page.screenshot({ path: `${out}/${w}-${en ? 'en' : 'vi'}-${n}.png` }); } await size(17); await d.pass(100); };
  const go = async () => { await d.tap(d.page.locator('.tap .go, .dock .go').first()); };
  await d.tap(/^Buổi thử/); await go(); await d.page.waitForSelector('.tap'); await state('ghi'); await go(); await d.pass(1200); await state('xong'); await go(); await d.pass(1200); await state('nghi');
  await d.ctx.close();
  const e = await device(b, s.url, { docs, opt: { ...PHONE, viewport: { width: w, height: h } } }); Object.assign(d, e); await inset(d);
  await e.tap(/^Buổi giây/); await e.tap(e.page.locator('.dock .go')); await e.page.waitForSelector('.tap'); await state('giay'); await go(); await e.pass(1500); await state('dem'); await e.ctx.close();
};
await Promise.all((process.env.NOTCH ? [[375, 812], [393, 852], [430, 932]] : [[320, 568], [375, 667], [667, 375], [390, 844]]).flatMap((v) => [one(v, false), one(v, true)].map((p) => p.catch((x) => console.log('LỖI', v, x.message.split('\n')[0])))));
console.log(`${all - bad}/${all}`); await b.close(); s.stop();
