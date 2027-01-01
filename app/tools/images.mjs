// Dựng lại mọi ảnh bài, ảnh nhóm cơ và các mảnh tô cơ của S01 từ mô hình và động tác hiện tại. node tools/images.mjs
// Chạy lại sau khi đổi moves.js, body-skin.glb hoặc màu, để ảnh tĩnh và 3D luôn cùng một kiểu (CR-03).
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), img = path.join(root, 'src/assets/img'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anh-'));
/** Tên vùng là chữ trong mục Nhóm cơ của thư viện bài. Giá trị là phần đầu tên cấu trúc trong mô hình. */
const deltoid = (p) => `${p}_part_of_deltoid_muscle`;
const REGIONS = {
  'xô': ['latissimus_dorsi', 'teres_major'], 'giữa lưng': ['transverse_part_of_trapezius', 'ascending_part_of_trapezius', 'rhomboid'], 'lưng dưới': ['iliocostalis_lumborum', 'longissimus_thoracis', 'spinalis_thoracis', 'posterior_layer_of_thoracolumbar'],
  'cơ trên gai': ['supraspinatus'], 'cơ xoay vai': ['infraspinatus', 'teres_minor', 'supraspinatus', 'subscapularis'], 'vai trước': [deltoid('clavicular')], 'vai giữa': [deltoid('acromial')], 'vai sau': [deltoid('scapular_spinal')],
  'ngực dưới': ['sternocostal_head_of_pectoralis', 'abdominal_part_of_pectoralis'], 'ngực trên': ['clavicular_head_of_pectoralis'],
  'tay trước': ['long_head_of_biceps_brachii', 'short_head_of_biceps_brachii'], 'cơ cánh tay': ['brachialis'], 'tay sau': ['long_head_of_triceps', 'lateral_head_of_triceps', 'medial_head_of_triceps'],
  'cẳng tay': ['brachioradialis', 'flexor_carpi', 'humeral_head_of_flexor_carpi', 'ulnar_head_of_flexor_carpi', 'palmaris_longus', 'humero_ulnar_head_of_flexor_digitorum', 'radial_head_of_flexor_digitorum', 'flexor_digitorum_profundus', 'flexor_pollicis_longus', 'extensor_carpi', 'humeral_head_of_extensor_carpi', 'ulnar_head_of_extensor_carpi', 'extensor_digitorum_L', 'extensor_digitorum_R', 'extensor_digiti', 'superficial_head_of_pronator'],
  'bụng': ['rectus_abdominis', 'external_abdominal_oblique', 'internal_abdominal_oblique', 'anterior_layer_of_rectus_sheath'], 'gập hông': ['iliacus', 'psoas_major', 'sartorius', 'tensor_fasciae'], 'đùi trước': ['rectus_femoris', 'vastus'],
};
const STILL = Object.fromEntries([...fs.readFileSync(path.join(root, 'src/three/stage.ts'), 'utf8').match(/const STILL[^{]*\{([^}]*)\}/)[1].matchAll(/'([\w-]+)': ([\d.]+)/g)].map((m) => [m[1], +m[2]]));
const big = (id, name) => ({ id, f: STILL[id], w: 390, h: 330, care: true, out: `${img}/b-${name}.webp` }), thumb = (id, name, view) => ({ id, f: STILL[id], w: 132, h: 132, care: false, view, out: `${img}/t-${name}.webp` });
/** Bài chưa có động tác: người đứng, tô nhóm cơ. */
const group = (name, yaw, prime, assist = []) => ({ id: 'stand', w: 132, h: 132, care: false, view: { yaw, dist: 2.3, y: 1.3 }, prime: prime.flatMap((r) => REGIONS[r]), assist: assist.flatMap((r) => REGIONS[r]), out: `${img}/t-${name}.webp` });
const jobs = [
  ...[['weighted-pull-up', 'wpu'], ['archer-pull-up', 'apu'], ['passive-hang', 'ph'], ['l-sit-dip', 'dips'], ['pike-push-up', 'pike'], ['ring-triceps-extension', 'tricep'], ['xoay-vai', 'xoay-vai'], ['dang-vai', 'dang-vai'], ['day-vai', 'day-vai'], ['skin-the-cat', 'skin-the-cat'], ['ring-skin-the-cat', 'ring-skin-the-cat']].map(([id, n]) => big(id, n)),
  thumb('weighted-pull-up', 'wpu', { dist: 2.75 }), thumb('archer-pull-up', 'apu', { dist: 2.6, wide: 0, y: 2.02 }), thumb('passive-hang', 'ph', { dist: 2.9, y: 1.75 }), thumb('l-sit-dip', 'dips', { dist: 3, wide: 0, y: 1.3 }), thumb('pike-push-up', 'pike', { dist: 2.9, wide: 0 }), thumb('ring-triceps-extension', 'tricep', { dist: 3.5, wide: 0 }),
  thumb('xoay-vai', 'xoay-vai', { dist: 2.4, y: 1.4 }), thumb('dang-vai', 'dang-vai', { dist: 3.8, wide: 0, y: 1.15 }), thumb('day-vai', 'day-vai', { dist: 3, y: 1.05 }), thumb('skin-the-cat', 'skin-the-cat', { dist: 2.3, wide: 0, y: 1.92 }), thumb('ring-skin-the-cat', 'ring-skin-the-cat', { dist: 2.4, wide: 0, y: 1.98 }),
  group('xo', 205, ['xô'], ['vai sau', 'giữa lưng']), group('nguc', 25, ['ngực dưới', 'ngực trên'], ['vai trước']), group('bung', 25, ['bụng']), group('vai-truoc', 25, ['vai trước'], ['ngực trên']),
  ...[['front', 25], ['back', 205]].map(([s, yaw]) => ({ id: 'stand', w: 195, h: 440, view: { yaw, wide: 0.44, dist: 4.28, y: 0.94 }, regions: REGIONS, out: `${tmp}/body-${s}` })),
];
fs.writeFileSync(`${tmp}/jobs.json`, JSON.stringify(jobs)); const r = spawnSync(process.execPath, [path.join(import.meta.dirname, 'shots.mjs'), `${tmp}/jobs.json`], { stdio: 'inherit' }); if (r.status) process.exit(r.status);
for (const s of ['front', 'back']) for (const e of ['', '-muscles']) fs.copyFileSync(`${tmp}/body-${s}${e}.webp`, `${img}/body-${s}${e}.webp`);
const map = Object.fromEntries(['front', 'back'].map((s) => [s, JSON.parse(fs.readFileSync(`${tmp}/body-${s}.json`, 'utf8'))])); fs.writeFileSync(path.join(root, 'src/assets/body-muscles.json'), JSON.stringify(map) + '\n');
const none = Object.keys(REGIONS).filter((k) => !map.front[k] && !map.back[k]); if (none.length) { console.error('không thấy vùng', none.join(', ')); process.exitCode = 1; }
fs.rmSync(tmp, { recursive: true });
