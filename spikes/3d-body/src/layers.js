// Chạy trong trang của tools/layers.mjs: vẽ người đứng, tô từng vùng cơ, tách riêng phần điểm ảnh bị đổi.
import { MOVES } from './moves.js'; import { createStage } from './stage.js';
window.make = async ({ view, regions, w, h }) => {
  const host = document.getElementById('c'), m = { ...MOVES.stand, prime: [], assist: [], care: [], view: { ...MOVES.stand.view, ...view } }, s = await createStage(host, m, { url: '/body-lite.glb', playing: false, interactive: false });
  await new Promise((r) => setTimeout(r, 200)); s.seek(0);
  const shot = () => { s.set({ muscles: true }); s.draw(); const c = new OffscreenCanvas(w, h), g = c.getContext('2d'); g.drawImage(s.canvas, 0, 0, w, h); return g.getImageData(0, 0, w, h); };
  const base = shot(), cut = [];
  for (const [name, list] of Object.entries(regions)) for (const role of ['prime', 'assist']) {
    m.prime = role === 'prime' ? list : []; m.assist = role === 'assist' ? list : []; const p = shot(); let x0 = w, y0 = h, x1 = -1, y1 = -1, n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (Math.abs(p.data[i] - base.data[i]) + Math.abs(p.data[i + 1] - base.data[i + 1]) + Math.abs(p.data[i + 2] - base.data[i + 2]) > 6) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } else p.data.fill(0, i, i + 4); }
    if (n > 60) cut.push({ name, role, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, n, img: p }); // vài chục điểm ở mép thì coi như không thấy từ phía này
  }
  // Xếp các mảnh vào một tấm, cao trước thấp sau.
  const W = 512; let x = 0, y = 0, row = 0; for (const c of [...cut].sort((a, b) => b.h - a.h)) { if (x + c.w > W) { x = 0; y += row + 2; row = 0; } c.at = [x, y]; x += c.w + 2; row = Math.max(row, c.h); }
  const sheet = new OffscreenCanvas(W, y + row), g = sheet.getContext('2d'), one = new OffscreenCanvas(w, h), o = one.getContext('2d');
  for (const c of cut) { o.putImageData(c.img, 0, 0); g.drawImage(one, c.x, c.y, c.w, c.h, c.at[0], c.at[1], c.w, c.h); }
  o.putImageData(base, 0, 0);
  const out = async (c, q) => { const b = await c.convertToBlob({ type: 'image/webp', quality: q }); return [...new Uint8Array(await b.arrayBuffer())]; };
  const map = {}; for (const c of cut) (map[c.name] ??= { n: c.n })[c.role] = [c.at[0], c.at[1], c.w, c.h, c.x, c.y];
  return { base: await out(one, .86), sheet: await out(sheet, .86), map };
};
