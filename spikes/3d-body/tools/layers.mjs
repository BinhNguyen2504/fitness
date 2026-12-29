// Các mảnh màu của từng vùng cơ trên người đứng, để ứng dụng ghép hình cho một buổi bất kỳ (S01).
// node tools/layers.mjs <thư mục ảnh> <tệp json>
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { build } from 'esbuild';
const { chromium } = createRequire(import.meta.url)('playwright'), here = path.resolve(import.meta.dirname, '..'), [dir, json] = process.argv.slice(2), w = 390, h = 880;
/** Tên vùng là chữ trong mục Nhóm cơ của thư viện bài. Giá trị là phần đầu tên cấu trúc trong mô hình. */
const deltoid = (p) => `${p}_part_of_deltoid_muscle`;
export const REGIONS = {
  'xô': ['latissimus_dorsi', 'teres_major'], 'giữa lưng': ['transverse_part_of_trapezius', 'ascending_part_of_trapezius', 'rhomboid'], 'lưng dưới': ['iliocostalis_lumborum', 'longissimus_thoracis', 'spinalis_thoracis', 'posterior_layer_of_thoracolumbar'],
  'cơ trên gai': ['supraspinatus'], 'cơ xoay vai': ['infraspinatus', 'teres_minor', 'supraspinatus', 'subscapularis'], 'vai trước': [deltoid('clavicular')], 'vai giữa': [deltoid('acromial')], 'vai sau': [deltoid('scapular_spinal')],
  'ngực dưới': ['sternocostal_head_of_pectoralis', 'abdominal_part_of_pectoralis'], 'ngực trên': ['clavicular_head_of_pectoralis'],
  'tay trước': ['long_head_of_biceps_brachii', 'short_head_of_biceps_brachii'], 'cơ cánh tay': ['brachialis'], 'tay sau': ['long_head_of_triceps', 'lateral_head_of_triceps', 'medial_head_of_triceps'],
  'cẳng tay': ['brachioradialis', 'flexor_carpi', 'humeral_head_of_flexor_carpi', 'ulnar_head_of_flexor_carpi', 'palmaris_longus', 'humero_ulnar_head_of_flexor_digitorum', 'radial_head_of_flexor_digitorum', 'flexor_digitorum_profundus', 'flexor_pollicis_longus', 'extensor_carpi', 'humeral_head_of_extensor_carpi', 'ulnar_head_of_extensor_carpi', 'extensor_digitorum_L', 'extensor_digitorum_R', 'extensor_digiti', 'superficial_head_of_pronator'],
  'bụng': ['rectus_abdominis', 'external_abdominal_oblique', 'internal_abdominal_oblique', 'anterior_layer_of_rectus_sheath'], 'gập hông': ['iliacus', 'psoas_major', 'sartorius', 'tensor_fasciae'], 'đùi trước': ['rectus_femoris', 'vastus'],
};
const SIDES = JSON.parse(process.env.SIDES ?? '{"front":{"yaw":25,"wide":0.44,"dist":4.28,"y":0.94},"back":{"yaw":205,"wide":0.44,"dist":4.28,"y":0.94}}');
const js = (await build({ entryPoints: [here + '/src/layers.js'], bundle: true, write: false, format: 'iife' })).outputFiles[0].contents;
const srv = http.createServer((q, r) => { if (q.url === '/body-lite.glb') return fs.createReadStream(here + '/body-lite.glb').pipe(r); r.setHeader('content-type', q.url === '/a.js' ? 'text/javascript' : 'text/html'); r.end(q.url === '/a.js' ? js : `<!doctype html><meta charset=utf-8><style>body{margin:0;background:transparent}#c{position:relative;width:${w / 2}px;height:${h / 2}px;overflow:hidden}</style><body><div id=c></div><script src=/a.js></script>`); }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r)); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), all = {};
await Promise.all(Object.entries(SIDES).map(async ([side, view]) => {
  const p = await b.newPage({ viewport: { width: w / 2, height: h / 2 }, deviceScaleFactor: 2 }); p.on('pageerror', (e) => console.log(side, String(e))); await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  const r = await p.evaluate((o) => window.make(o), { view, regions: REGIONS, w, h });
  for (const k of ['base', 'sheet']) { const f = path.join(dir, `body-${side}${k === 'sheet' ? '-muscles' : ''}.webp`); fs.writeFileSync(f, Buffer.from(r[k])); console.log(f, (r[k].length / 1024).toFixed(0) + ' KB'); }
  all[side] = r.map;
}));
fs.writeFileSync(json, JSON.stringify({ front: all.front, back: all.back }) + '\n'); for (const s of ['front', 'back']) console.log(s, Object.entries(all[s]).map(([k, v]) => `${k} ${v.n}`).join(', ')); await b.close(); srv.close();
