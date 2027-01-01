// Dựng ảnh từ chính sân khấu 3D của ứng dụng. node tools/shots.mjs jobs.json, hoặc truyền thẳng chuỗi JSON.
// Mỗi việc: {"id":"weighted-pull-up","f":0.31,"w":390,"h":480,"view":{"yaw":205},"care":false,"muscles":true,"prime":[],"out":"a.webp"}. Nền trong suốt.
import { chromium } from 'playwright'; import fs from 'node:fs'; import path from 'node:path'; import { createServer } from 'vite';
const arg = process.argv[2], jobs = JSON.parse(arg.trim().startsWith('[') ? arg : fs.readFileSync(arg, 'utf8')), root = path.resolve(import.meta.dirname, '..');
const srv = await createServer({ root, configFile: false, logLevel: 'error', server: { port: 0, host: '127.0.0.1' }, optimizeDeps: { include: ['three', 'three/addons/controls/OrbitControls.js', 'three/addons/loaders/GLTFLoader.js', 'three/addons/libs/meshopt_decoder.module.js'] } }); await srv.listen();
const url = `http://127.0.0.1:${srv.httpServer.address().port}/tools/shots.html`, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), sizes = Map.groupBy(jobs, (j) => `${j.w}x${j.h}x${j.dpr ?? 2}`);
for (const list of sizes.values()) {
  const { w, h, dpr = 2 } = list[0], p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); p.on('pageerror', (e) => { console.error(String(e)); process.exitCode = 1; }); await p.goto(url); await p.waitForFunction(() => window.shot);
  for (const j of list) {
    if (j.regions) { const r = await p.evaluate((x) => window.layers(x), { ...j, w: w * dpr, h: h * dpr }); fs.writeFileSync(`${j.out}.webp`, Buffer.from(r.base)); fs.writeFileSync(`${j.out}-muscles.webp`, Buffer.from(r.sheet)); fs.writeFileSync(`${j.out}.json`, JSON.stringify(r.map)); continue; }
    await p.evaluate((x) => window.shot(x), j); const png = await p.screenshot({ omitBackground: true }); fs.mkdirSync(path.dirname(path.resolve(j.out)), { recursive: true }); if (j.out.endsWith('.png')) { fs.writeFileSync(j.out, png); continue; }
    const webp = await p.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); const r = new FileReader(); r.readAsDataURL(await c.convertToBlob({ type: 'image/webp', quality: 0.86 })); await new Promise((ok) => { r.onload = ok; }); return r.result.split(',')[1]; }, png.toString('base64')); fs.writeFileSync(j.out, Buffer.from(webp, 'base64'));
  }
  await p.close();
}
await b.close(); await srv.close();
