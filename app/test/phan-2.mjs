// 17 ca nghiệm thu của phần 2 (D06B mục 3) và ca bổ sung về 3D, hướng dẫn, thư viện. Chạy từ e2e.mjs.
// Góc nhìn và chuyển động được đọc từ vị trí các vòng khoanh và từ điểm ảnh, không cần cửa hậu trong sản phẩm.
import assert from 'node:assert/strict';
import { HISTORY, OWN, PHONE, UPPER, day, plan, session, upper } from './lib.mjs';

export default function ({ t, on, begin, reps, go, s, ALL, doneOf, total, one, two, wake }) {
  const WPU = 'Weighted Pull-ups', BASE = [...UPPER, ...HISTORY], xl = (d, z = 23) => d.page.evaluate((x) => { document.documentElement.style.setProperty('font-size', `${x}px`, 'important'); dispatchEvent(new Event('resize')); }, z);
  const lib = async (d, name) => { await d.tap('Thư viện'); await d.tap(new RegExp(`^${name}`)); await d.page.waitForSelector('.gd'); };
  /** Vị trí các vòng khoanh, làm tròn. Đứng yên thì chỉ đổi khi góc nhìn đổi. */
  const spots = (d) => d.page.evaluate(() => [...document.querySelectorAll('.care-mark')].map((e) => e.style.transform.match(/-?[\d.]+(?=px)/g).map((v) => Math.round(v))));
  const slot = (d) => d.page.locator('.slot').boundingBox();
  /** Cảm ứng thật qua trình duyệt: from, to là danh sách điểm của từng ngón. */
  const touch = async (d, from, to, steps = 8) => {
    const c = await d.ctx.newCDPSession(d.page), at = (k) => from.map(([x, y], n) => ({ x: x + ((to[n][0] - x) * k) / steps, y: y + ((to[n][1] - y) * k) / steps, id: n })), send = (type, touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints });
    await send('touchStart', at(0)); for (let k = 1; k <= steps; k++) { await send('touchMove', at(k)); await new Promise((ok) => setTimeout(ok, 16)); } await send('touchEnd', []); await new Promise((ok) => setTimeout(ok, 300)); await d.pass(100); await c.detach();
  };
  const spin = async (d, dx = 120, dy = 0) => { const b = await slot(d), y = b.y + b.height / 2; await touch(d, [[195, y]], [[195 + dx, y + dy]]); };
  const moves = async (d, ms = 600) => { const a = JSON.stringify(await spots(d)); await d.pass(ms); return JSON.stringify(await spots(d)) !== a; };
  const canvases = (d) => d.page.evaluate(() => [document.querySelectorAll('.host canvas').length, window.made3d]);
  /** Tạm dừng đúng lúc nhãn là f. Đồng hồ đứng yên trong lúc tìm và chạm nút, để máy chậm không trôi sang giai đoạn sau. */
  const freeze = async (d, f) => { await d.page.clock.pauseAt(await d.page.evaluate(() => Date.now() + 500)); for (let k = 0; k < 200 && (await d.text('.phase')) !== f; k++) await d.pass(50); await d.pass(100); await d.b('Tạm dừng').click(); await d.page.clock.resume(); assert.equal(await d.text('.phase'), f); };
  const FAIL = 'Chưa tải được 3D, đang dùng ảnh. Thử lại';
  const loaded = (d) => d.page.waitForFunction(() => { const i = document.querySelector('.slot img'); return i?.complete && i.naturalWidth > 0; });

  // ---------- S03
  t('S03-12 3D lỗi: S03 và Hướng dẫn đều có ảnh, lưu ý chữ, Thử lại. Về S03 vẫn Xong hiệp được', async () => {
    const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await d.has('.slot', FAIL); await loaded(d); await d.has('.cue', 'Ép vai xuống xa tai Hạ chậm, không thả rơi');
    await d.tap('Thử lại 3D'); await d.has('.slot', FAIL); await loaded(d); await d.tap('Hướng dẫn'); await d.has('.gd .slot', FAIL); await loaded(d); await d.has('.gdr', 'Rụt vai gần tai Ép bả vai xuống trước khi kéo'); await d.has('.leg', 'Cơ chính Hỗ trợ Cẩn thận'); assert.equal(await d.b('Tạm dừng').count(), 0);
    await d.tap('Thử lại 3D'); await d.has('.gd .slot', FAIL); await d.tap('Về hiệp 1'); await reps(d, 1); await d.has('.pan', 'Đã ghi 7 rep, 8 kg'); assert.equal(total((await d.db()).live.s), 1); return d;
  });
  t('S03-14 Chữ 23 px, 390×844: S03a đến S03d không tràn, khung 3D từ 300 px', async () => {
    const d = await on({ docs: ALL, gl3d: true }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await xl(d); await d.see3d();
    const look = async (n) => { await d.pass(200); const o = await d.page.evaluate(() => ({ out: [...document.querySelectorAll('.tap *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.slot') && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.top < -1); }).map((e) => e.className || e.textContent), cut: [...document.querySelectorAll('.pan *')].filter((e) => e.scrollWidth > e.clientWidth + 7 && e.clientWidth && !e.closest('.tiles') && getComputedStyle(e).display !== 'inline').map((e) => e.textContent), over: (() => { const a = document.querySelector('.nm span:last-child').getBoundingClientRect(), b = document.querySelector('.how').getBoundingClientRect(); return a.right > b.left && a.bottom > b.top; })(), h: document.querySelector('.slot').getBoundingClientRect().height, c: document.querySelector('.slot canvas')?.getBoundingClientRect().height }));
      assert.deepEqual([o.out, o.cut, o.over], [[], [], false], n); assert.ok(o.h >= 300, `${n}: khung cao ${o.h}`); if (o.c) assert.ok(Math.abs(o.c - o.h) < 1); };
    await look('S03a'); await reps(d, 1); await look('S03b'); await d.tap('Bắt đầu nghỉ'); await d.sleep(47_000); await look('S03c'); await d.sleep(48_000); await look('S03c tới mốc'); await reps(d, 3); await d.tap('Bắt đầu nghỉ'); await d.has('.pan', 'Tiếp theo Archer Pull-ups'); await look('S03d'); return d;
  });
  t('S03-23 WPU 390×844: khung 3D là phần cao nhất, từ 300 px, đúng hai lưu ý và nút Hướng dẫn', async () => {
    const d = await on({ docs: ALL, gl3d: true }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await d.see3d(); const o = await d.page.evaluate(() => { const h = (e) => e.getBoundingClientRect().height; return { slot: h(document.querySelector('.slot')), canvas: h(document.querySelector('.slot canvas')), rest: [...document.querySelectorAll('.top,.pan > *')].map(h) }; });
    assert.ok(o.canvas >= 300 && o.slot >= 300, JSON.stringify(o)); assert.ok(o.rest.every((x) => x < o.slot)); assert.deepEqual(await d.page.locator('.cue span').allInnerTexts(), ['Ép vai xuống xa tai', 'Hạ chậm, không thả rơi']); await d.b('Hướng dẫn').waitFor(); assert.ok(await moves(d), '3D tự chạy'); return d;
  });

  // ---------- S04
  t('S04-1 WPU hiệp 3, nghỉ 0:40, đã chỉnh số 9: mở Hướng dẫn, xoay, Về hiệp 3', async () => {
    const d = await on({ docs: ALL, gl3d: true }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await reps(d, 2); await d.tap('Bắt đầu nghỉ'); await d.tap(/Mục tiêu.*Sửa$/); while (await d.page.getByRole('textbox', { name: 'rep', exact: true }).inputValue() !== '9') await d.tap('Tăng rep', 0); await d.tap('Xong'); await d.sleep(35_000);
    const was = (await d.db()).live; await d.tap('Hướng dẫn'); await d.has('.gd .top', 'Về hiệp 3 Nghỉ 0:4'); await d.see3d(); await d.tap('Tạm dừng'); const a = await spots(d); await spin(d); assert.notDeepEqual(await spots(d), a); await d.tap('Về hiệp 3');
    await d.has('.big', 'Hiệp 3/4'); await d.has('.ln', '9 rep, 8 kg'); assert.match(await d.text('.rest'), /Nghỉ 0:4\d/); assert.deepEqual((await d.db()).live, was); await d.tap('Xong hiệp 3'); assert.equal(doneOf((await d.db()).live.s, 'wpu')[2].r, 9); return d;
  });
  t('S04-2 Kéo trong khung chỉ xoay, kéo ngoài khung chỉ cuộn', async () => {
    const d = await on({ docs: BASE, gl3d: true }); await lib(d, WPU); await d.see3d(); await d.tap('Tạm dừng'); const y = () => d.page.evaluate(() => Math.round(scrollY)), a = await spots(d), b = await slot(d);
    await touch(d, [[195, b.y + 250]], [[285, b.y + 90]]); const c = await spots(d); assert.notDeepEqual(c, a); assert.equal(await y(), 0); await touch(d, [[195, b.y + b.height + 190]], [[195, b.y + b.height - 60]]); assert.ok((await y()) > 100, `cuộn ${await y()}`); assert.deepEqual(await spots(d), c); return d;
  });
  t('S04-3 Thang xám: cơ chính đặc, cơ hỗ trợ có sọc, vòng cẩn thận nét đứt', async () => {
    const d = await on({ docs: BASE, gl3d: true }); await lib(d, WPU); await d.see3d(); await d.tap('Tạm dừng'); const shot = async () => (await d.page.screenshot({ clip: await slot(d) })).toString('base64');
    // Vòng vẽ lúc hình còn chạy giữ nét cũ tới khi hiện lại. Tắt bật một lần trước để hai ảnh cùng một nét.
    await d.tap('Cẩn thận'); await d.tap('Cẩn thận'); const full = await shot(); await d.tap('Cẩn thận'); const bare = await shot(); await d.tap(/^Cơ chính/); const none = await shot(); await d.tap(/^Cơ chính/); await d.tap('Cẩn thận'); assert.equal(await shot(), full);
    const o = await d.page.evaluate(async (l) => {
      const px = await Promise.all(l.map(async (b) => { const i = new Image(); i.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type: 'image/png' })); await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height); }));
      const [full, bare, none] = px, W = bare.width, lum = (d, k) => 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2], diff = (a, b, k) => Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 40;
      // Vùng cơ là chỗ đổi khi tắt tô màu. Màu chỉ dùng để biết điểm nào thuộc nhóm nào, phần so sánh dùng độ sáng.
      const kind = new Uint8Array(W * bare.height); for (let p = 0; p < kind.length; p++) { const k = p * 4, r = bare.data[k], g = bare.data[k + 1]; if (diff(bare.data, none.data, k)) kind[p] = g < r * 0.5 ? 1 : 2; }
      const local = (n) => { const l = []; for (let y = 8; y < bare.height - 8; y += 4) for (let x = 8; x < W - 8; x += 4) { const v = []; let ok = true; for (let j = -5; j <= 5 && ok; j++) for (let i = -5; i <= 5; i++) { const p = (y + j) * W + x + i; if (kind[p] !== n) { ok = false; break; } v.push(lum(bare.data, p * 4)); } if (ok) { v.sort((a, b) => a - b); l.push([v[Math.floor(v.length * 0.05)], v[Math.floor(v.length * 0.95)], v[60]]); } } return l; };
      const mid = (l) => l.sort((a, b) => a - b)[Math.floor(l.length / 2)], prime = local(1), assist = local(2); let base = [], ring = 0; for (let p = 0; p < kind.length; p++) { if (kind[p] === 1) base.push(lum(none.data, p * 4)); if (diff(full.data, bare.data, p * 4)) ring++; }
      return { n: [prime.length, assist.length], solid: mid(prime.map(([a, b]) => b / a)), stripe: mid(assist.map(([a, b]) => b / a)), prime: mid(prime.map((x) => x[2])), base: mid(base), ring };
    }, [full, bare, none]);
    assert.ok(o.n[0] > 50 && o.n[1] > 20, JSON.stringify(o)); assert.ok(o.stripe > 1.45 && o.stripe > o.solid * 1.2, `sọc ${JSON.stringify(o)}`); assert.ok(Math.abs(o.prime - o.base) > 12, `cơ chính so với nền ${JSON.stringify(o)}`); assert.ok(o.ring > 300, JSON.stringify(o));
    assert.equal(await d.page.locator('.care-mark:visible').count(), 4); assert.equal(await d.page.evaluate(() => getComputedStyle(document.querySelector('.care-mark'), '::after').borderTopStyle), 'dashed'); return d;
  });
  t('S04-4 Kết quả của WPU và Archer không trộn vào nhau', async () => {
    const d = await on({ docs: BASE }); await lib(d, WPU); await d.tap('Kết quả'); await d.has('.two', 'Nhiều rep nhất 7 rep, 8 kg Nặng nhất 5 rep, 11 kg'); const a = await d.page.locator('.kv').allInnerTexts(); assert.equal(a.length, 4); assert.match(a[0].replace(/\s+/g, ' '), /^23\/12, 8 kg 7 ?,? ?7 ?,? ?6 ?,? ?6$/); assert.ok(a.every((x) => !x.includes('/4')));
    await d.tap('Quay lại'); await d.tap(/^Archer/); await d.has('.gdr', 'Lỗi cần tránh'); await d.tap('Kết quả'); await d.has('.two', 'Nhiều rep nhất Trái 4, phải 4'); assert.ok(!(await d.text('.two')).includes('Nặng nhất')); const b = await d.page.locator('.kv').allInnerTexts(); assert.equal(b.length, 4); assert.ok(b.every((x) => !x.includes('kg'))); assert.match(b[0].replace(/\s+/g, ' '), /^23\/12 4\/4/); return d;
  });
  t('S04-5 Mở và đóng 10 lần, xen bài khác và S03: luôn một khung 3D, chỉ xin bộ nhớ đồ họa một lần', async () => {
    const d = await on({ docs: ALL, gl3d: true }); await d.tap('Thư viện'); for (let k = 0; k < 10; k++) { await d.tap(k % 2 ? /^Archer/ : /^Weighted Pull/); await d.see3d(); assert.deepEqual(await canvases(d), [1, 1], `lần ${k + 1}`); assert.equal(await d.page.locator('.care-mark').count(), 4); await d.tap('Quay lại'); assert.equal((await canvases(d))[0], 0); }
    await d.tap('Tập'); await begin(d, 'Upper 1'); await go(d, 'Weighted'); for (let k = 0; k < 10; k++) { await d.see3d(); await d.tap('Hướng dẫn'); await d.see3d(); assert.deepEqual(await canvases(d), [1, 1]); await d.tap('Về hiệp 1'); } await go(d, 'Passive'); await d.see3d(); assert.deepEqual(await canvases(d), [1, 1]); assert.equal(await d.page.locator('.care-mark').count(), 2); return d;
  });
  t('S04-6 Giảm chuyển động: đứng yên ở S03 và S04, có nút Phát', async () => {
    const d = await on({ docs: ALL, gl3d: true, opt: { ...PHONE, reducedMotion: 'reduce' } }); await lib(d, WPU); await d.see3d(); assert.ok(!(await moves(d, 2000))); const n = await d.page.evaluate(() => window.frames3d); await d.pass(1000); assert.equal(await d.page.evaluate(() => window.frames3d), n); await d.has('.phase', 'Kéo lên'); await d.b('Phát').waitFor();
    await d.tap('Phát'); assert.ok(await moves(d)); await d.tap('Tạm dừng'); assert.ok(!(await moves(d))); await d.tap('Quay lại'); await d.tap('Tập'); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await d.see3d(); assert.ok(!(await moves(d))); return d;
  });
  t('S04-7 Mở WPU từ Thư viện khi không tập: có 3D và đủ các phần', async () => {
    const d = await on({ docs: BASE, gl3d: true }); await lib(d, WPU); await d.see3d(); assert.deepEqual(await d.page.locator('.gdr h2').allInnerTexts(), ['Lỗi cần tránh', 'Vùng cần cẩn thận', 'Nhóm cơ', 'Chuẩn bị', 'Chuyển động và nhịp thở', 'Cảm nhận cơ']); await d.has('.gdr', 'Vai, khuỷu. Tạ đeo làm vai và khuỷu chịu tải lớn hơn ở đáy.'); await d.has('.gdr', 'Chính: Xô, cơ cánh tay. Hỗ trợ: Tay trước, giữa lưng, vai sau.'); await d.has('.src', 'Nội dung chưa được người có chuyên môn thẩm định.');
    await d.page.getByRole('img', { name: 'Mô hình Weighted Pull-ups. Cơ chính: xô, cơ cánh tay. Cẩn thận: vai, khuỷu.' }).waitFor(); assert.equal(await d.page.locator('.gd .rest').count(), 0); return d;
  });
  t('S04-8 Một lần tập ba mức: mỗi hiệp một dòng, đúng mức và thứ tự', async () => {
    const d = await on({ docs: [upper(1), session('h', 'u1', 'Upper 1', day(23), 50, [['wpu', [{ r: 7, kg: 8 }, { r: 11, kg: 3 }, { r: 9 }]], ['lsit', [{ r: 6, band: 30 }, { r: 5, band: 10 }, { r: 4 }]]])] }); await lib(d, WPU); await d.tap('Kết quả'); await d.has('.two', 'Nhiều rep nhất 11 rep, 3 kg Nặng nhất 7 rep, 8 kg'); const rows = (d) => d.page.locator('.kv b > span:not(.sr)').allInnerTexts();
    assert.deepEqual(await rows(d), ['7 rep, 8 kg', '11 rep, 3 kg', '9 rep, không tạ']); assert.equal(await d.text('.kv > span'), '23/12'); await d.tap('Quay lại'); await d.tap(/^L-Sit/); await d.tap('Kết quả'); assert.deepEqual(await rows(d), ['6 rep, dây 30 kg', '5 rep, dây 10 kg', '4 rep, không dây']); return d;
  });
  t('S04-9 WPU hai mục trong một buổi: một lần tập đủ ba hiệp, đúng hai kết quả tốt nhất', async () => {
    const d = await on({ docs: [upper(1), session('h', 'u1', 'Upper 1', day(23), 50, [['wpu', [{ r: 7, kg: 8 }]], ['apu', [{ r: 4, l: 4 }]], ['wpu', [{ r: 11, kg: 3 }, { r: 5, kg: 12 }]]])] }); await lib(d, WPU); await d.tap('Kết quả'); assert.equal(await d.page.locator('.kv').count(), 1); assert.deepEqual(await d.page.locator('.kv b > span:not(.sr)').allInnerTexts(), ['7 rep, 8 kg', '11 rep, 3 kg', '5 rep, 12 kg']); await d.has('.two', 'Nhiều rep nhất 11 rep, 3 kg Nặng nhất 5 rep, 12 kg'); return d;
  });
  t('G7-6 Khớp bị thân che thì không khoanh: khuỷu kéo của Archer khi xoay quanh, lưng dưới của Đẩy vai nhìn từ trước', async () => {
    const d = await on({ docs: ALL, gl3d: true, opt: { ...PHONE, reducedMotion: 'reduce' } }), shown = () => d.page.locator('.care-mark:visible').count(); await d.tap('Thư viện');
    const around = async () => { const box = d.page.locator('.host'), all = []; await box.focus(); for (let k = 0; k < 24; k++) { await box.press('ArrowRight'); all.push(await shown()); } return { first: all[0], few: Math.min(...all), many: Math.max(...all) }; };
    await d.tap(/^Archer/); await d.see3d(); const a = await around(); assert.equal(a.first, 2, 'xoay một nấc là cả vai và khuỷu tay kéo khuất sau thân'); assert.equal(a.few, 2); assert.equal(a.many, 4);
    await d.tap('Quay lại'); await d.tap(/^Đẩy vai/); await d.see3d(); assert.equal(await shown(), 2); assert.equal((await around()).many, 3, 'xoay ra sau lưng thì thấy vòng ở lưng dưới'); return d;
  });
  t('S04-10 Tạm dừng, Phát, Chậm 40%, xoay rồi Góc đầu, tắt bật Cẩn thận', async () => {
    const d = await on({ docs: BASE, gl3d: true }); await lib(d, WPU); await d.see3d(); await d.tap('Tạm dừng'); assert.ok(!(await moves(d, 1500))); await d.tap('Phát'); assert.ok(await moves(d));
    /** Số giây của giai đoạn “Hạ có kiểm soát”, dài 2 giây khi chạy thường. */
    const time = () => d.page.evaluate(() => new Promise((ok) => { let from = 0, was = document.querySelector('.phase').textContent; const o = new MutationObserver(() => { const p = document.querySelector('.phase').textContent; if (p === was) return; if (p === 'Hạ có kiểm soát') from = performance.now(); else if (from) { o.disconnect(); ok((performance.now() - from) / 1000); } was = p; }); o.observe(document.querySelector('.phase'), { childList: true, characterData: true, subtree: true }); }));
    /* Dừng đồng hồ thật để máy chậm không làm lệch số đo. */ const measure = async () => { let v; void time().then((x) => { v = x; }); await d.page.clock.pauseAt(await d.page.evaluate(() => Date.now() + 500)); for (let k = 0; k < 300 && v === undefined; k++) await d.pass(50); await d.page.clock.resume(); return v; };
    const fast = await measure(); assert.ok(Math.abs(fast - 2) < 0.1, `thường ${fast}`); await d.tap('Chậm'); assert.equal(await d.b('Chậm').getAttribute('aria-pressed'), 'true'); const slow = await measure(); assert.ok(Math.abs(slow - 5) < 0.1, `chậm ${slow}, thường ${fast}`); await d.tap('Chậm');
    await d.tap('Tạm dừng'); const a = await spots(d); await spin(d); assert.notDeepEqual(await spots(d), a); await d.tap('Góc đầu'); assert.deepEqual(await spots(d), a);
    const ring = () => d.page.locator('.care-mark:visible').count(), line = () => d.page.evaluate(() => getComputedStyle([...document.querySelectorAll('.lg')].find((e) => e.textContent === 'Cẩn thận')).textDecorationLine); const n = await ring(); assert.ok(n >= 2); assert.equal(await line(), 'none'); await d.tap('Cẩn thận'); assert.equal(await ring(), 0); assert.equal(await line(), 'line-through'); await d.tap('Cẩn thận'); assert.equal(await ring(), n); assert.equal(await line(), 'none'); return d;
  });

  // ---------- S05
  const names = (d) => d.page.locator('.exc b').allInnerTexts(), type = (d, x) => d.page.getByRole('searchbox').fill(x);
  t('S05-1 Gõ “dips”: L-Sit Dips, Ring Dips, Weighted Dips', async () => { const d = await on({ docs: ALL }); await d.tap('Thư viện'); await type(d, 'dips'); await d.page.waitForFunction(() => document.querySelectorAll('.exc b').length === 3); assert.deepEqual(await names(d), ['L-Sit Dips', 'Ring Dips', 'Weighted Dips']); assert.equal(await d.text('[role=status].sr'), '3 bài'); return d; });
  t('S05-2 Gõ “day vai”: có Đẩy vai', async () => { const d = await on({ docs: ALL }); await d.tap('Thư viện'); await type(d, 'day vai'); await d.page.waitForFunction(() => document.querySelectorAll('.exc b').length === 1); assert.deepEqual(await names(d), ['Đẩy vai']); return d; });
  t('S05-3 Bật Có 3D: chỉ bài có 3D', async () => { const d = await on({ docs: ALL }); await d.tap('Thư viện'); assert.equal((await names(d)).length, 26); await d.tap('Có 3D'); assert.deepEqual(await names(d), ['Archer Pull-ups', 'Dang vai', 'Đẩy vai', 'L-Sit Dips', 'Passive Hang', 'Pike Push-ups', 'Ring Skin The Cat', 'Skin The Cat', 'Tricep extension', 'Weighted Pull-ups', 'Xoay vai']); assert.equal(await d.page.locator('.exc .d3').count(), 11); assert.equal(await d.b('Có 3D').getAttribute('aria-pressed'), 'true'); await d.tap('Có 3D'); assert.equal((await names(d)).length, 26); return d; });
  t('S05-4 Chọn Vai và Tạ đơn, mở một bài rồi quay lại: bộ lọc còn nguyên', async () => {
    const d = await on({ docs: ALL }); await d.tap('Thư viện'); await d.tap('Vai'); await d.page.getByLabel('Lọc theo dụng cụ').selectOption('Tạ đơn'); const l = ['Dang vai', 'Đẩy vai', 'Frontal raise', 'Xoay vai']; assert.deepEqual(await names(d), l); await d.tap(/^Đẩy vai/); await d.has('.gd', 'Đẩy vai'); await d.tap('Quay lại'); assert.deepEqual(await names(d), l); assert.equal(await d.b('Vai').getAttribute('aria-pressed'), 'true'); assert.equal(await d.page.getByLabel('Lọc theo dụng cụ').inputValue(), 'Tạ đơn');
    await d.tap(/^Dang vai/); await d.page.goBack(); await d.page.waitForSelector('.exc'); assert.deepEqual(await names(d), l); await d.tap('Vai'); assert.equal((await names(d)).length, 5); return d;
  });

  t('S05-6 Các hàng theo nhóm, chạm Vai thì còn bài tập vai, chạm lần nữa thì trở lại các hàng', async () => {
    const d = await on({ docs: ALL }); await d.tap('Thư viện'); const rows = () => d.page.locator('.shelf h2').allInnerTexts(); const all = (await rows()).map((x) => x.replace(/\s+/g, ' '));
    assert.deepEqual(all, ['Lưng 8 bài', 'Vai 7 bài', 'Ngực 5 bài', 'Tay 1 bài', 'Bụng 3 bài', 'Bài của tôi 2 bài']); await d.tap('Vai'); assert.deepEqual(await rows(), []); assert.equal((await names(d)).length, 7); await d.tap('Vai'); assert.equal((await rows()).length, 6); return d;
  });
  t('S04-11 Biểu đồ: ba lần cao nhất 8, 10, 12, cũ bên trái, cột sau cao hơn. Mới tập một lần thì không có', async () => {
    const x = (id, n, l) => session(id, 'u1', 'Upper 1', day(n), 30, [['push-up', l.map((r) => ({ r }))]]), d = await on({ docs: [x('a', 20, [8, 7]), x('b', 22, [9, 10]), x('c', 24, [12, 6]), session('e', 'u1', 'Upper 1', day(25), 30, [['pike', [{ r: 9 }]]])] });
    await lib(d, 'Push up'); await d.tap('Kết quả'); assert.deepEqual(await d.page.locator('.trend b').allInnerTexts(), ['8', '10', '12']); assert.deepEqual(await d.page.locator('.trend small').allInnerTexts(), ['20/12', '22/12', '24/12']);
    const h = await d.page.evaluate(() => [...document.querySelectorAll('.trend i')].map((e) => e.getBoundingClientRect().height)); assert.ok(h[0] < h[1] && h[1] < h[2], h.join()); assert.ok(Math.abs(h[0] / h[2] - 8 / 12) < 0.03, h.join()); await d.tap('Quay lại'); await d.tap(/^Pike/); await d.tap('Kết quả'); await d.has('.gdr', 'Nhiều rep nhất'); assert.equal(await d.page.locator('.trend').count(), 0); return d;
  });

  // ---------- chuyển động (CR-04)
  const way = (d) => d.page.evaluate(() => document.querySelector('[data-way]')?.dataset.way ?? '');
  t('CR-04 đi sâu, quay lại, đổi thẻ trượt đúng chiều. Nút cố định ở đáy không trượt theo', async () => {
    const d = await on({ docs: ALL }); await d.page.evaluate(() => { window.ran = []; document.addEventListener('animationstart', (e) => window.ran.push([e.animationName, e.target.className]), true); }); const ran = () => d.page.evaluate(() => window.ran.splice(0)), just = async () => [...new Set((await ran()).map((x) => x[0]))];
    await d.tap(/^Upper 1/); await d.has('main', 'Bắt đầu tập'); await d.pass(100); assert.equal(await way(d), 'in'); const l = await ran(); assert.ok(l.some((x) => x[0] === 'come-in')); assert.ok(l.every((x) => x[1] !== 'dock'), JSON.stringify(l));
    await d.tap('Buổi khác'); await d.has('main', 'Hôm nay tập gì?'); await d.pass(100); assert.equal(await way(d), 'out'); assert.ok((await just()).includes('come-out')); await d.tap('Thư viện'); await d.has('main', 'Tìm bài tập').catch(() => {}); await d.pass(100); assert.equal(await way(d), 'tab'); assert.ok((await just()).includes('come')); return d;
  });
  t('CR-04 máy bật Giảm chuyển động: không có chuyển động hay chuyển dần nào ở mọi màn hình', async () => {
    const d = await on({ docs: ALL, opt: { ...PHONE, reducedMotion: 'reduce' } }), still = async (n) => assert.deepEqual(await d.page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => { const c = getComputedStyle(e); return c.animationName !== 'none' || c.transitionDuration.split(', ').some((x) => parseFloat(x) > 0); }).map((e) => e.className || e.tagName)), [], n);
    await still('S01'); await d.tap('Thư viện'); await still('S05'); await d.tap(/^Pike/); await still('S04'); await d.tap('Quay lại'); await d.tap('Tập'); await d.tap(/^Upper 1/); await still('S02'); await d.tap('Bắt đầu tập'); await reps(d, 1); await still('S03'); await d.tap('Danh sách'); await still('B01'); await d.tap('Kết thúc buổi'); await d.page.waitForSelector('.fin'); await still('S08'); return d;
  });

  // ---------- ca bổ sung
  t('Thêm P2: không có kết quả thì mời Xóa bộ lọc. Quay lại giữ từ khóa và chỗ cuộn', async () => {
    const d = await on({ docs: ALL }); await d.tap('Thư viện'); await type(d, 'zzz'); await d.has('main', 'Không có bài nào khớp.'); assert.equal(await d.text('[role=status].sr'), '0 bài'); await d.tap('Xóa bộ lọc'); assert.equal((await names(d)).length, 26); assert.equal(await d.page.getByRole('searchbox').inputValue(), '');
    await type(d, 'pull'); await d.tap(/^Pull up normal/); await d.has('.slot', 'Nhóm cơ, bài này chưa có 3D'); await d.tap('Quay lại'); assert.equal(await d.page.getByRole('searchbox').inputValue(), 'pull'); await type(d, ''); await d.page.evaluate(() => scrollTo(0, 700)); await d.pass(100); await d.b(/^Ring Dips/).first().scrollIntoViewIfNeeded(); const at = await d.page.evaluate(() => scrollY); assert.ok(at > 200, `${at}`); await d.pass(100); await d.tap(/^Ring Dips/); await d.has('.gd', 'Ring Dips'); assert.equal(await d.page.evaluate(() => scrollY), 0); await d.tap('Quay lại'); await d.page.waitForFunction((y) => Math.abs(scrollY - y) < 60, at); return d;
  });
  t('Thêm P2: thẻ Tập và Thư viện, nút lùi, mở bài từ S02 rồi về đúng S02', async () => {
    const d = await on({ docs: ALL }); await d.tap('Thư viện'); await d.tap('Thư viện'); await d.page.goBack(); await d.has('main', 'Hôm nay tập gì?'); await d.tap('Thư viện'); await d.tap('Tập'); await d.has('main', 'Hôm nay tập gì?'); await d.tap(/^Upper 1/); assert.equal(await d.page.locator('.tabs').count(), 0); await d.tap(/^Pike/); await d.has('.gd', 'Hạ đầu giữa hai tay'); await d.tap('Quay lại'); await d.has('main', '10 bài, 25 hiệp'); await d.tap('Bắt đầu tập'); await d.has('.pan', 'Skin The Cat'); assert.equal(await d.page.locator('.tabs').count(), 0); return d;
  });
  t('Thêm P2: mọi bài có sẵn đều đủ hai lưu ý và sáu phần hướng dẫn', async () => {
    const d = await on({ docs: [upper(1)] }); await d.tap('Thư viện'); const l = await names(d); assert.equal(l.length, 24); for (const n of l) { await d.tap(new RegExp(`^${n}`)); await d.has('.gd h1', n); assert.equal(await d.page.locator('.gdr h2').count(), 6, n); assert.equal(await d.page.locator('.src').count(), 1); await d.tap('Quay lại'); } return d;
  });
  t('Thêm P2: bài tự thêm chưa có hướng dẫn. Bài đã xóa vẫn xem được kết quả với tên đã chép', async () => {
    const d = await on({ docs: [...OWN, one('my-plank', 2, { lo: 20, hi: 30 }), session('h', 'p', 'Buổi thử', day(23), 20, [['my-plank', [{ r: 18, l: 20 }, { r: 30, l: 25 }]]])] }); await lib(d, 'Side plank'); await d.has('.slot', 'Bài tự thêm, không có 3D'); await d.has('.gdr', 'Chưa có hướng dẫn cho bài này.'); await d.tap('Kết quả'); await d.has('.two', 'Giữ lâu nhất Trái 25, phải 30 giây'); await d.tap('Quay lại'); await d.tap('Tập');
    await begin(d, 'Buổi thử'); await d.seed([{ ...OWN[0], deleted: true }]); await d.reopen(); await d.tap('Hướng dẫn'); await d.has('.gd h1', 'Side plank'); await d.tap('Kết quả'); await d.has('.two', 'Trái 25, phải 30 giây'); await d.tap('Quay lại').catch(() => d.tap('Về hiệp 1')); await d.has('.big', 'Hiệp 1/2'); return d;
  });
  t('Thêm P2: đang nghỉ mà ở S04, tới mốc thì đồng hồ đổi màu và báo một lần, vẫn giữ màn hình sáng', async () => {
    const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await reps(d, 1); await d.has('.pan', 'Hướng dẫn'); await d.tap('Hướng dẫn'); await d.has('.gd .top', 'Về hiệp 1'); assert.equal(await d.page.locator('.gd .rest').count(), 0); await d.tap('Về hiệp 1'); await d.has('.big', 'Xong hiệp 1/3'); await d.tap('Bắt đầu nghỉ'); await d.tap('Hướng dẫn'); await d.page.evaluate(() => { window.heard.length = 0; }); await d.pass(85_000); assert.equal(await d.page.locator('.gd .rest.due').count(), 0); await d.pass(5000); await d.has('.gd .rest.due', 'Đủ 1:30 1:3'); assert.equal(await d.page.evaluate(() => window.heard.length), 1); assert.equal(await d.page.evaluate(() => window.lit), 1);
    await d.reopen(1000); await d.has('.big', 'Hiệp 2/3'); return d;
  });
  t('Thêm P2: 3D tải chậm thì có ảnh và ghi hiệp được ngay, tải xong thì tự thay', async () => {
    const d = await on({ docs: [one('wpu', 4, { kg: 8 })], gl3d: true, opt: { ...PHONE, serviceWorkers: 'block' } }); let free; const gate = new Promise((ok) => { free = ok; }); await d.page.route('**/*.glb', async (r) => { await gate; await r.continue(); }); await begin(d, 'Buổi thử'); await loaded(d); assert.equal(await d.page.locator('.slot canvas').count(), 0); assert.ok(!(await d.text('.slot')).includes('Chưa tải được')); await reps(d, 1); assert.equal(total((await d.db()).live.s), 1); free(); await d.see3d(); await d.has('.big', 'Xong hiệp 1/4'); return d;
  });
  t('Thêm P2: mô hình không tải được, Thử lại khi đã có mạng thì 3D hiện, buổi tập không đổi', async () => {
    const d = await on({ docs: [one('wpu', 4, { kg: 8 })], gl3d: true, opt: { ...PHONE, serviceWorkers: 'block' } }); await d.page.route('**/*.glb', (r) => r.abort()); await begin(d, 'Buổi thử'); await d.has('.slot', FAIL); await loaded(d); await reps(d, 1); const was = (await d.db()).live; await d.page.unroute('**/*.glb'); await d.tap('Thử lại 3D'); await d.see3d(); assert.ok(await moves(d)); assert.deepEqual((await d.db()).live, was); d.errors.length = 0; return d;
  });
  t('Thêm P2: mất mạng sau khi đã tải đủ: 3D vẫn mở được', async () => {
    const d = await on({ docs: ALL, gl3d: true }); await d.page.evaluate(() => navigator.serviceWorker.ready); await d.page.waitForFunction(() => navigator.serviceWorker.controller); await d.page.waitForFunction(() => !document.body.innerText.includes('Chưa tải xong'));
    s.down = true; try { await d.reopen(); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await d.see3d(); assert.ok(await moves(d)); await d.tap('Hướng dẫn'); await d.see3d(); } finally { s.down = false; } return d;
  });
  t('Thêm P2: trang mở mà bộ tải trước chưa nhận thì được nhận lại ngay, nên mất mạng vẫn có 3D', async () => {
    const d = await on({ docs: ALL, gl3d: true }); await d.page.evaluate(() => navigator.serviceWorker.ready); await d.page.waitForFunction(() => navigator.serviceWorker.controller); const c = await d.ctx.newCDPSession(d.page); await d.page.evaluate(() => { window.old = true; }); await c.send('Page.reload', { ignoreCache: true }); await d.page.waitForFunction(() => !window.old && document.querySelector('.plan'));
    await d.page.waitForFunction(() => navigator.serviceWorker.controller); s.down = true; try { await lib(d, WPU); await d.see3d(); } finally { s.down = false; } return d;
  });
  // Lần mở đầu tải hỏng: bộ tải trước không cài được, trình duyệt bỏ luôn đăng ký. b-tricep là ảnh mà trang đầu không tự tải, nên lượt tải nào cũng là của bộ tải trước
  const LATE = 'Chưa tải xong để tập khi mất mạng', first = async (broken) => { s.hits.length = 0; s.broken = broken; const d = await on({ docs: ALL }); await d.has('main', LATE); return d; };
  const failed = (d, n = 1) => d.wait(async () => !(await navigator.serviceWorker.getRegistration())).then(() => { assert.ok(s.hits.filter((u) => u.includes('sw.js')).length >= n); });
  const cured = async (d) => { await d.page.waitForFunction((x) => !document.body.innerText.includes(x), LATE); await d.page.waitForFunction(() => navigator.serviceWorker.controller); s.down = true; try { await d.reopen(); await d.has('main', 'Upper 3 9 bài, 26 hiệp'); assert.ok(!(await d.text()).includes(LATE)); } finally { s.down = false; } };
  t('G7-2-07 Lần mở đầu một tệp hỏng một lần: tự tải lại, dòng báo mất, không cần tải lại trang, rồi mất mạng vẫn mở được', async () => {
    try { const d = await first((u) => u.includes('b-tricep')); await failed(d); await d.page.evaluate(() => { window.same = 1; }); s.broken = null; s.hits.length = 0; await d.pass(7000); await d.page.waitForFunction((x) => window.same === 1 && !document.body.innerText.includes(x), LATE);
      assert.deepEqual(s.hits.filter((u) => /\.(webp|png|woff2|glb|css)$/.test(u)).map((u) => u.replace(/^.*(b-tricep).*$/, '$1')), ['b-tricep'], 'chỉ tải tiếp phần thiếu'); await cured(d); return d; } finally { s.broken = null; }
  });
  t('G7-2-07 Máy chủ hỏng lâu: thử lại thưa dần, không quá một lần mỗi phút, khỏi thì tự xong', async () => {
    try { const d = await first((u) => u.includes('b-tricep')); await failed(d); for (let k = 0; k < 40; k++) { await d.pass(3000); await new Promise((ok) => setTimeout(ok, 40)); } await d.has('main', LATE); const n = s.hits.filter((u) => u.includes('b-tricep')).length; assert.ok(n >= 3 && n <= 8, `2 phút thử ${n} lần`); s.hits.length = 0; for (let k = 0; k < 20; k++) { await d.pass(3000); await new Promise((ok) => setTimeout(ok, 40)); } const m = s.hits.filter((u) => u.includes('b-tricep')).length; assert.ok(m >= 1 && m <= 2, `phút sau thử ${m} lần`);
      s.broken = null; for (let k = 0; k < 25 && (await d.text()).includes(LATE); k++) { await d.pass(3000); await new Promise((ok) => setTimeout(ok, 60)); } await cured(d); return d; } finally { s.broken = null; }
  });
  t('G7-2-07 Có mạng lại hoặc quay lại từ nền thì thử ngay, không đợi giờ. Ở nền và mất mạng thì không thử', async () => {
    for (const way of ['online', 'nền', 'tệp sw.js']) { try {
      const d = await first((u) => u.includes(way === 'tệp sw.js' ? 'sw.js' : 'b-tricep')); if (way !== 'tệp sw.js') await failed(d); await new Promise((ok) => setTimeout(ok, 200)); const put = (k, v) => d.page.evaluate(([a, x]) => { Object.defineProperty(a === 'hidden' ? document : navigator, a, { value: x, configurable: true }); if (a === 'hidden') document.dispatchEvent(new Event('visibilitychange')); else dispatchEvent(new Event(x ? 'online' : 'offline')); }, [k, v]);
      await put(...(way === 'online' ? ['onLine', false] : ['hidden', true])); s.broken = null; s.hits.length = 0; await d.pass(150_000); await new Promise((ok) => setTimeout(ok, 200)); assert.deepEqual(s.hits, [], `${way}: không được thử`); await put(...(way === 'online' ? ['onLine', true] : ['hidden', false])); await cured(d); d.errors.splice(0, 9, ...d.errors.filter((x) => !/bad HTTP response code \(503\)/.test(x))); assert.deepEqual(d.errors, []); if (way === 'tệp sw.js') return d; /* câu 503 là trình duyệt tự ghi */ await d.ctx.close(); } finally { s.broken = null; } }
  });
  t('Thêm P2: hệ thống thu hồi bộ nhớ đồ họa thì tự dựng lại, mất tiếp ngay thì dùng ảnh và Thử lại', async () => {
    const d = await on({ docs: ALL, gl3d: true }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await d.see3d(); const lose = () => d.page.evaluate(() => window.gl3d.getExtension('WEBGL_lose_context').loseContext()); await lose(); await d.page.waitForFunction(() => window.made3d === 2); await d.see3d(); assert.ok(await moves(d)); assert.equal((await canvases(d))[0], 1);
    await lose(); await d.has('.slot', FAIL); await reps(d, 1); await d.tap('Thử lại 3D'); await d.see3d(); assert.deepEqual(await canvases(d), [1, 3]); assert.equal(total((await d.db()).live.s), 1);
    // mất lúc ở nền: đợi quay lại mới dựng
    await d.sleep(20_000); const hide = (v) => d.page.evaluate((x) => { Object.defineProperty(document, 'hidden', { value: x, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v); await hide(true); await lose(); await d.pass(500); assert.equal((await canvases(d))[1], 3); await hide(false); await d.see3d(); assert.deepEqual(await canvases(d), [1, 4]); return d;
  });
  t('Thêm P2: không vẽ khi không nhìn thấy: S01, đang giữ tư thế, ở nền, tạm dừng', async () => {
    const d = await on({ docs: ALL, gl3d: true }); const drawn = async (ms = 1000) => { await d.pass(100); const n = await d.page.evaluate(() => window.frames3d); await d.pass(ms); return (await d.page.evaluate(() => window.frames3d)) - n; }; await begin(d, 'Upper 1'); await go(d, 'Passive'); await d.see3d(); assert.ok((await drawn()) > 20); await d.tap('Bắt đầu'); assert.equal(await drawn(), 0); await d.pass(6000); assert.equal(await drawn(), 0); await d.tap('Dừng'); await d.see3d(); assert.ok((await drawn()) > 20);
    const hide = (v) => d.page.evaluate((x) => { Object.defineProperty(document, 'hidden', { value: x, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v); await hide(true); assert.equal(await drawn(), 0); await hide(false); assert.ok((await drawn()) > 20); await d.tap('Hướng dẫn'); await d.tap('Tạm dừng'); assert.equal(await drawn(), 0); await d.tap('Phát'); await d.tap(/^Về hiệp/); await d.tap('Ra ngoài'); assert.equal(await drawn(), 0);
    await d.page.evaluate(() => { const r = requestAnimationFrame; window.beats = 0; window.requestAnimationFrame = (f) => { window.beats++; return r(f); }; }); await d.pass(1000); assert.equal(await d.page.evaluate(() => window.beats), 0, 'vòng lặp vẽ phải dừng hẳn'); return d;
  });
  t('Thêm P2: hai ngón phóng to trong giới hạn, không cuộn trang. Phím mũi tên xoay 15 độ', async () => {
    const d = await on({ docs: BASE, gl3d: true }); await lib(d, WPU); await d.see3d(); await d.tap('Tạm dừng'); const wide = async () => { const l = await spots(d), x = l.map((p) => p[0]); return Math.max(...x) - Math.min(...x); }, a = await spots(d), w = await wide(), b = await slot(d), y = b.y + b.height / 2;
    await touch(d, [[180, y], [210, y]], [[120, y], [270, y]]); const near = await wide(); assert.ok(near > w * 1.2, `${w} → ${near}`); for (let k = 0; k < 4; k++) await touch(d, [[185, y], [205, y]], [[40, y], [350, y]]); const max = await wide(); await touch(d, [[185, y], [205, y]], [[40, y], [350, y]]); assert.ok(Math.abs((await wide()) - max) <= 2 && max < w * 4, `gần nhất ${w} → ${max}`); for (let k = 0; k < 4; k++) await touch(d, [[40, y], [350, y]], [[185, y], [205, y]]); const min = await wide(); assert.ok(min < w && min > w * 0.6, `xa nhất ${w} → ${min}`); assert.equal(await d.page.evaluate(() => scrollY), 0); await d.tap('Góc đầu'); assert.deepEqual(await spots(d), a);
    const box = d.page.locator('.host'); await box.focus(); const seen = []; for (let k = 0; k < 24; k++) { await box.press('ArrowRight'); seen.push(JSON.stringify(await spots(d))); } assert.notEqual(seen[0], JSON.stringify(a)); assert.equal(seen[23], JSON.stringify(a), '24 lần 15 độ là đúng một vòng'); assert.equal(new Set(seen).size, 24); await box.press('ArrowUp'); assert.notDeepEqual(await spots(d), a); await box.press('ArrowDown'); assert.deepEqual(await spots(d), a); for (let k = 0; k < 3; k++) await box.press('ArrowDown'); await new Promise((ok) => setTimeout(ok, 400)); assert.equal(await d.page.evaluate(() => scrollY), 0); return d;
  });
  t('Thêm P2: Weighted Pull-ups lúc cằm qua xà vẫn thấy đủ đầu, cả ở ảnh tĩnh', async () => {
    const d = await on({ docs: BASE, gl3d: true, opt: { ...PHONE, reducedMotion: 'reduce', serviceWorkers: 'block' } }); let free; const gate = new Promise((ok) => { free = ok; }); await d.page.route('**/*.glb', async (r) => { await gate; await r.continue(); }); await lib(d, WPU); await loaded(d);
    /** Phần thân người và xà: điểm xám sáng. Nền có màu nên không tính. */
    const mask = async () => { const b = await slot(d), png = (await d.page.screenshot({ clip: b })).toString('base64'); return d.page.evaluate(async (x) => { const i = new Image(); i.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(x), (c) => c.charCodeAt(0))])); await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const p = g.getImageData(0, 0, i.width, i.height).data; let top = i.height; for (let y = 0; y < i.height; y++) for (let x = 0; x < i.width; x++) { const k = (y * i.width + x) * 4; const [r, g, b] = p.slice(k, k + 3); if (r + g + b > 210 && Math.max(r, g, b) - Math.min(r, g, b) < 40) top = Math.min(top, y); } return { top }; }, png); };
    const a = await mask(); free(); await d.see3d(); const b = await mask(); assert.ok(a.top > 3 && b.top > 3, JSON.stringify([a, b])); await d.tap('Phát'); await freeze(d, 'Cằm qua xà'); const c = await mask(); assert.ok(c.top > 3, `đầu bị cắt ${JSON.stringify(c)}`); return d;
  });
  t('Thêm P2: khớp nằm sau thân thì ẩn vòng, bài đổi thì vòng và màu theo bài mới', async () => {
    const d = await on({ docs: BASE, gl3d: true, opt: { ...PHONE, reducedMotion: 'reduce' } }); await lib(d, 'L-Sit'); await d.see3d(); const box = d.page.locator('.host'), shown = () => d.page.locator('.care-mark:visible').count(); await box.focus(); const l = []; for (let k = 0; k < 24; k++) { l.push(await shown()); await box.press('ArrowRight'); } assert.ok(Math.max(...l) === 4 && Math.min(...l) < 4, l.join()); await d.tap('Quay lại'); await d.tap(/^Tricep/); await d.see3d(); assert.equal(await d.page.locator('.care-mark').count(), 2); await d.has('.phase', 'Gập khuỷu, trán về phía tay'); return d;
  });
  t('Thêm P2: đang xoay ở S03 mà ghi hiệp thì vẫn giữ góc. Sang bài khác thì về góc đầu', async () => {
    const d = await on({ docs: ALL, gl3d: true, opt: { ...PHONE, reducedMotion: 'reduce' } }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await d.see3d(); const side = async () => { const l = await spots(d); return Math.sign(l[0][0] - l[1][0]); }, a = await side(); await spin(d, 165); await spin(d, 60); const b = await side(); assert.equal(b, -a); const h = (await slot(d)).height; await reps(d, 1); await d.pass(200); assert.notEqual((await slot(d)).height, h); assert.equal(await side(), b); await d.tap(/^Không nghỉ/); await go(d, 'Archer'); await go(d, 'Weighted'); await d.see3d(); assert.equal(await side(), a); return d;
  });
  t('Thêm P2: S04, S05 không tràn, vùng chạm từ 44 px ở mọi cỡ, chữ lớn và nằm ngang', async () => {
    for (const gl3d of [true, false]) { const d = await on({ docs: ALL, gl3d }); for (const [w, h, f] of [[390, 844], [375, 667], [320, 568], [844, 390], [667, 375], [390, 844, 23], [320, 568, 23]]) { await d.page.setViewportSize({ width: w, height: h }); await xl(d, f ?? 17); const look = async (n) => { await d.pass(200); assert.deepEqual(await d.page.evaluate(() => [...document.querySelectorAll('button,input,select')].filter((e) => !e.closest('.shelf .row')).map((e) => [e.textContent || e.ariaLabel, e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.height < 43.5 || r.right > innerWidth + 1 || r.left < -1)).map(([x, r]) => `${x} ${Math.round(r.width)}×${Math.round(r.height)}`).concat(document.documentElement.scrollWidth > innerWidth ? ['tràn ngang'] : [])), [], `${n} ${w}×${h} ${f ?? ''}`); };
      await d.tap('Thư viện'); await look('S05'); await d.page.evaluate(() => scrollTo(0, 1e5)); const last = await d.page.locator('.exc').last().boundingBox(), bar = await d.page.locator('.tabs').boundingBox(); assert.ok(last.y + last.height <= bar.y, 'thẻ che bài cuối'); await d.tap(/^Weighted Pull/); if (gl3d) await d.see3d(); await look('S04'); const b = await slot(d); assert.ok(b.height <= Math.min(420, h * 0.46) + 1); await d.tap('Kết quả'); await look('S04 kết quả'); await d.tap('Quay lại'); await d.tap('Tập'); }
      if (!gl3d) return d; assert.deepEqual(d.errors, []); await d.ctx.close(); }
  });
  t('Thêm P2: S03 có Hướng dẫn và dòng lỗi 3D: tên dài không đè nút ở mọi cỡ', async () => {
    const d = await on({ docs: [plan('p', 'Buổi thử', [{ ex: 'flutter', sets: 2, lo: 20, hi: 20 }, { ex: 'wpu', sets: 3, lo: 6, hi: 8, kg: 8, r1: 90, r2: 120 }])] }); await begin(d, 'Buổi thử'); const size = async () => { for (const [w, h, f] of [[390, 844], [375, 667], [320, 568], [844, 390], [667, 375], [390, 844, 23]]) { await d.page.setViewportSize({ width: w, height: h }); await xl(d, f ?? 17); await d.pass(250);
      assert.deepEqual(await d.page.evaluate(() => { const bad = [...document.querySelectorAll('.tap button, .pan > *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.top < -1 || (e.tagName === 'BUTTON' && r.height < 43.5); }).map((e) => e.className || e.textContent), b = document.querySelector('.how').getBoundingClientRect(); for (const x of document.querySelectorAll('.nm *, .big, .rest, .cue')) { const r = x.getBoundingClientRect(); if (r.width && r.right > b.left + 1 && r.left < b.right && r.bottom > b.top + 1 && r.top < b.bottom - 1) bad.push(`đè: ${x.className || x.textContent}`); } for (const x of document.querySelectorAll('.tap button')) { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!(x === t || x.contains(t))) bad.push(`bị che: ${x.textContent}`); } return bad; }), [], `${w}×${h} ${f ?? ''}`); } await d.page.setViewportSize({ width: 390, height: 844 }); await xl(d, 17); };
    await size(); await go(d, 'Weighted'); await d.has('.slot', FAIL); await size(); await reps(d, 1); await size(); await d.tap('Bắt đầu nghỉ'); await d.sleep(95_000); await size(); return d;
  });
  t('Thêm P2: máy tính có thanh trái, 3D đứng yên khi cuộn chữ', async () => {
    const d = await on({ docs: ALL, gl3d: true, opt: { viewport: { width: 1440, height: 700 } } }); assert.deepEqual(await d.page.locator('.rail button').allInnerTexts(), ['Tập', 'Thư viện', 'Lịch sử', 'Cài đặt']); await d.tap('Cài đặt'); await d.tap('Thư viện'); const x = await d.page.evaluate(() => new Set([...document.querySelectorAll('.exc')].map((e) => Math.round(e.getBoundingClientRect().left))).size); assert.equal(x, 6); await d.tap(/^Weighted Pull/); await d.see3d(); assert.equal(await d.page.locator('.rail').count(), 0); const a = await slot(d), g = await d.page.locator('.gdr').boundingBox(); assert.ok(g.x >= a.x + a.width); await d.page.mouse.move(g.x + 50, g.y + 300); await d.page.mouse.wheel(0, 150); await d.page.waitForFunction(() => scrollY > 60); const b = await slot(d); assert.ok(b.y >= 20 && b.y <= a.y); await d.tap('Quay lại'); await d.page.goBack(); await d.has('main', 'Hôm nay tập gì?'); return d;
  });
  // ---------- review vòng 1 của G7-2: đường lùi và tiến của trình duyệt
  const spot = (d) => d.page.evaluate(() => [history.state?.r.s, history.state?.d]), HANG = 'Passive Hang';
  /** Tiến hoặc lùi như nút của trình duyệt, rồi đợi mọi bước trong lịch sử chạy xong. */
  const step = async (d, n) => { await d.page.evaluate((k) => history.go(k), n); await new Promise((ok) => setTimeout(ok, 250)); await d.pass(50); };
  /** Tải lại ngay tại chỗ, lịch sử của trình duyệt còn nguyên. */
  const refresh = async (d) => { await d.page.evaluate(() => { window.stale = true; }); await d.page.reload(); await d.page.waitForFunction(() => !window.stale && document.querySelector('.phone,.desk')); await new Promise((ok) => setTimeout(ok, 250)); await d.pass(50); };
  /** Số giây đang hiện khi giữ tư thế. */
  const held = async (d) => +(await d.text('.giant'));
  /** Ghi một hiệp WPU, nghỉ, mở rồi đóng Hướng dẫn của WPU, để lại mục cũ ở phía trước, rồi sang Passive Hang. */
  const trail = async (d) => { await begin(d, 'Upper 1'); await go(d, 'Weighted'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.tap('Hướng dẫn'); await d.has('.gd h1', WPU); await d.tap('Về hiệp 2'); await go(d, HANG); await d.has('.pan', HANG); };
  t('G7-2-01 đổi bài rồi Tiến: không mở hướng dẫn bài cũ, S03 và đồng hồ nghỉ còn nguyên', async () => {
    const d = await on({ docs: ALL }); await trail(d); const was = (await d.db()).live; for (let k = 0; k < 2; k++) { await step(d, 1); assert.equal(await d.page.locator('.gd').count(), 0); await d.has('.pan', HANG); await d.has('.rest', 'Nghỉ'); assert.deepEqual(await spot(d), ['tap', 1]); }
    await d.tap('Danh sách'); await step(d, 1); assert.equal(await d.page.locator('.sheet').count(), 1); await d.tap('Đóng'); assert.deepEqual((await d.db()).live, was);
    await d.tap('Hướng dẫn'); await d.has('.gd h1', HANG); await d.tap('Về hiệp 1'); await step(d, -1); await d.has('main', 'Đang tập dở Upper 1'); return d;
  });
  t('G7-2-01 Tiến khi đếm ngược và khi đang giữ: không mở S04, đồng hồ chạy tiếp, Dừng ghi một hiệp đúng số giây', async () => {
    const d = await on({ docs: ALL }); await trail(d); await d.tap('Bắt đầu'); await d.pass(2000); await d.has('.mid', 'Vào tư thế'); await step(d, 1); await d.has('.mid', 'Vào tư thế'); assert.ok((await held(d)) <= 3); assert.equal(await d.page.locator('.gd').count(), 0);
    while (!(await d.b('Dừng').count())) await d.pass(200); await d.pass(9000); const a = await held(d); assert.ok(a >= 8, `đang ${a}`); await step(d, 1); assert.equal(await d.page.locator('.gd').count(), 0); assert.ok((await held(d)) >= a); await d.pass(4000); await step(d, 1); const b = await held(d); assert.ok(b >= a + 4 && b <= a + 7, `${a} → ${b}`); await d.tap('Dừng', 0);
    const l = doneOf((await d.db()).live.s, 'hang'); assert.equal(l.length, 1); assert.ok(l[0].r >= b && l[0].r <= b + 1, `${b}, ghi ${l[0].r}`); await d.has('.pan', `Đã ghi ${l[0].r} giây`); return d;
  });
  t('G7-2-01 hướng dẫn của chính bài đang giữ, và mục mở từ S02 trước khi tập: Tiến cũng không cắt hiệp', async () => {
    const d = await on({ docs: ALL }); await d.tap(/^Upper 1/); await d.tap(/^Pike/); await d.has('.gd', 'Hạ đầu giữa hai tay'); await d.tap('Quay lại'); await d.tap('Bắt đầu tập'); await go(d, HANG); await step(d, 1); await d.has('.pan', HANG); await d.tap('Bắt đầu'); await d.pass(9000); const a = await held(d); await step(d, 1); assert.ok((await held(d)) >= a); await d.tap('Dừng'); await d.tap(/^Không nghỉ/);
    await d.tap('Hướng dẫn'); await d.tap('Về hiệp 2'); await d.tap('Bắt đầu'); await d.pass(9000); const b = await held(d); await step(d, 1); assert.equal(await d.page.locator('.gd').count(), 0); assert.ok((await held(d)) >= b); await d.tap('Dừng'); assert.equal(doneOf((await d.db()).live.s, 'hang').length, 2); return d;
  });
  t('G7-2-01 đang nghỉ mà chưa đổi bài: Lùi rồi Tiến vẫn mở lại đúng hướng dẫn, đồng hồ nghỉ chạy tiếp', async () => {
    const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.pass(20_000); const was = (await d.db()).live; await d.tap('Hướng dẫn'); await step(d, -1); await d.has('.big', 'Hiệp 2/4'); await step(d, 1); await d.has('.gd h1', WPU); await d.has('.gd .top', 'Về hiệp 2 Nghỉ 0:2'); await d.tap('Về hiệp 2'); await d.has('.rest', 'Nghỉ 0:2'); assert.deepEqual(await spot(d), ['tap', 1]); assert.deepEqual((await d.db()).live, was); return d;
  });
  t('G7-2-01 đổi buổi hoặc hết buổi rồi Tiến: không mở hướng dẫn của buổi cũ, kể cả nhảy hai mục từ S01', async () => {
    const d = await on({ docs: ALL }); await trail(d); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await d.has('main', '4%'); await step(d, 1); assert.equal(await d.page.locator('.gd').count(), 0); await d.has('main', '4%'); await d.tap('Xong'); await d.has('main', 'Hôm nay tập gì?'); await step(d, 2); await d.has('main', 'Hôm nay tập gì?'); assert.deepEqual(await spot(d), ['home', 0]);
    await begin(d, 'Upper 1'); await go(d, 'Weighted'); await d.tap('Hướng dẫn'); await d.tap('Về hiệp 1'); await go(d, HANG); await d.tap('Ra ngoài'); await step(d, 2); await d.has('main', 'Đang tập dở Upper 1'); assert.deepEqual(await spot(d), ['home', 0]);
return d;
  });
  t('G7-2-01 cửa sổ khác đổi bài hoặc đổi buổi: hướng dẫn đang mở về S03 đúng bài, mục cũ không mở lại', async () => {
    const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await d.tap('Hướng dẫn'); const w = await two(d); w.b(); await go(d, HANG); w.a(); await d.has('.gd h1', WPU); await wake(d); await d.has('.pan', HANG); assert.deepEqual(await spot(d), ['tap', 1]); await step(d, 1); assert.equal(await d.page.locator('.gd').count(), 0); await d.has('.pan', HANG);
    // buổi mới cũng đang ở Weighted Pull-ups, nhưng mục cũ thuộc buổi trước
    await go(d, 'Weighted'); await d.tap('Hướng dẫn'); await d.tap('Về hiệp 1'); const old = (await d.db()).live.id; w.b(); await wake(d); await reps(d, 1); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await d.tap('Xong'); await begin(d, 'Upper 1'); await go(d, 'Weighted'); const now = (await d.db()).live; assert.notEqual(now.id, old); w.a(); await wake(d); await d.has('.pan', WPU); await step(d, 1); assert.equal(await d.page.locator('.gd').count(), 0); await d.has('.pan', WPU); await d.tap('Hướng dẫn'); await d.has('.gd .top', 'Về hiệp 1'); assert.deepEqual((await d.db()).live, now); return d;
  });
  t('G7-2-02 tải lại ở S04 mở từ S03, đang nghỉ: Lùi một lần từ S03 về S01, hiệp và mốc nghỉ còn nguyên', async () => {
    const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await reps(d, 1); await d.tap('Bắt đầu nghỉ'); await d.tap('Hướng dẫn'); const was = (await d.db()).live; await refresh(d); await d.has('.big', 'Hiệp 2/4'); await d.has('.rest', 'Nghỉ'); assert.deepEqual(await spot(d), ['tap', 1]); await step(d, -1); await d.has('main', 'Đang tập dở Upper 1 1/25 hiệp'); assert.deepEqual(await spot(d), ['home', 0]); assert.deepEqual((await d.db()).live, was); await d.tap('Tập tiếp'); await d.has('.rest', 'Nghỉ'); return d;
  });
  t('G7-2-02 tải lại ở S04 rồi giữ tư thế: Lùi một lần về S01, hiệp đang giữ không tự ghi', async () => {
    const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await go(d, 'Weighted'); await reps(d, 1); await d.tap(/^Không nghỉ/); await go(d, HANG); await d.tap('Hướng dẫn'); await refresh(d); await d.has('.pan', HANG); await d.tap('Bắt đầu'); await d.pass(12_000); assert.ok((await held(d)) >= 5); await step(d, -1); await d.has('main', 'Đang tập dở Upper 1 1/25 hiệp'); await d.pass(3000); assert.equal(total((await d.db()).live.s), 1); await d.tap('Tập tiếp'); await d.has('.pan', HANG); await d.b('Bắt đầu').waitFor(); return d;
  });
  t('G7-2-02 có buổi dở, tải lại ở hướng dẫn mở từ Thư viện, từ Cài đặt, và ở S03: Lùi một lần luôn về S01', async () => {
    const d = await on({ docs: ALL }); await begin(d, 'Upper 1'); await d.tap('Ra ngoài'); await lib(d, WPU); assert.deepEqual(await spot(d), ['guide', 2]); const back = async () => { await refresh(d); await d.has('.pan', 'Skin The Cat'); assert.deepEqual(await spot(d), ['tap', 1]); await step(d, -1); await d.has('main', 'Hôm nay tập gì?'); assert.deepEqual(await spot(d), ['home', 0]); }; await back(); await d.tap('Cài đặt'); await back(); await d.tap('Tập tiếp'); await back(); await back();
    // không có buổi dở thì vẫn ở đúng màn hình đang xem
    await d.tap('Tập tiếp'); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); await lib(d, WPU); await refresh(d); await d.has('.gd h1', WPU); await step(d, -1); await d.page.waitForSelector('.exc'); await step(d, -1); await d.has('main', 'Hôm nay tập gì?');
    // buổi vừa hết ở cửa sổ khác thì tải lại ở S04 về thẳng S01, không để lại mục thừa
    await begin(d, 'Upper 2'); await d.tap('Hướng dẫn'); const w = await two(d); w.b(); await d.tap('Danh sách'); await d.tap('Kết thúc buổi'); w.a(); await refresh(d); await d.has('main', 'Hôm nay tập gì?'); assert.deepEqual(await spot(d), ['home', 0]); return d;
  });
  t('G7-2-04 L-Sit Dips: S03, S04 và nhãn 3D nói cùng một điều, nhìn ngang thì vai còn cao hơn khuỷu ở cả đầu và đáy', async () => {
    const d = await on({ docs: BASE, gl3d: true }), depth = /ngang (khớp )?khuỷu/i; await begin(d, 'Upper 1'); await go(d, 'L-Sit'); await d.has('.cue', 'Chân giữ ngang Hạ có kiểm soát'); assert.doesNotMatch(await d.text('.pan'), depth);
    await d.tap('Hướng dẫn'); await d.see3d(); await d.has('.gdr', 'Hạ quá sâu Dừng khi còn kiểm soát được'); await d.has('.gdr', 'Hạ người có kiểm soát tới điểm dừng, hít vào. Đẩy lên thẳng tay, thở ra.'); await d.has('.gdr', 'Nội dung chưa được người có chuyên môn thẩm định'); assert.doesNotMatch(await d.text('.gd'), depth);
    const seen = new Set(); for (let k = 0; k < 100; k++) { seen.add(await d.text('.phase')); await d.pass(50); } assert.deepEqual([...seen].sort(), ['Chống thẳng tay', 'Hạ người', 'Điểm dừng', 'Đẩy lên'].sort());
    // Từ góc đầu 32 độ xoay bốn lần 15 độ là nhìn ngang người. Vòng khoanh theo thứ tự vai trái, vai phải, khuỷu trái, khuỷu phải
    await d.page.locator('.host').focus(); for (let k = 0; k < 4; k++) await d.page.locator('.host').press('ArrowRight');
    const up = async (f) => { await freeze(d, f); const p = await spots(d); assert.equal(p.length, 4); const v = [p[2][1] - p[0][1], p[3][1] - p[1][1]]; if (process.env.SHOT) await d.page.screenshot({ path: `${process.env.SHOT}/${f}.png`, clip: await slot(d) }); await d.tap('Phát', 0); return v; };
    const top = await up('Chống thẳng tay'), low = await up('Điểm dừng'); for (const k of [0, 1]) { assert.ok(low[k] > 25, `đáy: ${low}`); assert.ok(top[k] > low[k] + 15, `đầu ${top}, đáy ${low}`); } return d;
  });
  t('G7-2 khung 3D: L-Sit Dips thấy trọn người ở đầu và đáy, Pike và Tricep không bị cắt', async () => {
    const d = await on({ docs: BASE, gl3d: true });
    /** Khoảng trống từ mép khung tới thân người. Xương, cơ sáng hơn vòng sàn và cột xà nhiều nên lọc theo độ sáng và bề dày. */
    const gap = async () => { const b = await slot(d), png = (await d.page.screenshot({ clip: b })).toString('base64'); return d.page.evaluate(async (x) => { const i = new Image(); i.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(x), (c) => c.charCodeAt(0))])); await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const p = g.getImageData(0, 0, i.width, i.height).data, on = (x, y) => { const k = (y * i.width + x) * 4; return p[k] + p[k + 1] + p[k + 2] > 210; }; let l = i.width, r = 0; for (let y = 3; y < i.height - 3; y++) for (let x = 3; x < i.width - 3; x++) if (on(x, y) && on(x - 3, y) && on(x + 3, y) && on(x, y - 3) && on(x, y + 3)) { l = Math.min(l, x); r = Math.max(r, x); } return [l, i.width - r]; }, png); };
    for (const [n, phases] of [['L-Sit', ['Chống thẳng tay', 'Điểm dừng']], ['Pike', ['Hông cao, tay thẳng', 'Gần chạm sàn']], ['Tricep', ['Người thẳng, tay thẳng', 'Dừng']]]) { await lib(d, n); await d.see3d(); for (const f of phases) { await freeze(d, f); const g = await gap(); assert.ok(g[0] > 8 && g[1] > 8, `${n}, ${f}: ${g}`); await d.tap('Phát', 0); } await d.tap('Quay lại'); } return d;
  });
}
