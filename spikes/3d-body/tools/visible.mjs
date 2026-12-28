import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { build } from 'esbuild';
const { chromium } = createRequire(import.meta.url)('playwright'), here = path.resolve(import.meta.dirname, '..');
const glb = process.argv[2] || path.resolve(here, '../moveatlas-snapshot/data/model/body.glb');
const js = (await build({ entryPoints: [here + '/tools/visible-page.js'], bundle: true, write: false, format: 'iife' })).outputFiles[0].contents;
const srv = http.createServer((q, r) => { if (q.url === '/body.glb') return fs.createReadStream(glb).pipe(r); r.setHeader('content-type', q.url === '/a.js' ? 'text/javascript' : 'text/html'); r.end(q.url === '/a.js' ? js : '<!doctype html><script src=/a.js></script>'); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log(e));
await p.goto(`http://127.0.0.1:${srv.address().port}/`); const o = await p.evaluate(() => window.run()); fs.mkdirSync(here + '/work', { recursive: true });
fs.writeFileSync(here + '/work/visible.bin', Buffer.from(o.bits, 'base64')); console.log(`${o.seen}/${o.n} tam giác nhìn thấy được`); await b.close(); srv.close();
