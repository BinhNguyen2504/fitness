// body.glb (10 MB) -> body-lite.glb: bỏ tam giác khuất, giản lược theo từng cấu trúc, lượng tử hóa, nén meshopt.
import { NodeIO, PropertyType } from '@gltf-transform/core'; import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { quantize, reorder, prune, dedup } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import fs from 'node:fs'; import path from 'node:path';
const here = path.resolve(import.meta.dirname, '..'), glb = path.resolve(here, '../moveatlas-snapshot/data/model/body.glb'), RATIO = +(process.argv[2] || .5), ERR = +(process.argv[3] || .0015);
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(glb), mesh = doc.getRoot().listMeshes()[0], prim = mesh.listPrimitives()[0], names = mesh.getExtras().structures;
const idx = prim.getIndices().getArray(), P = prim.getAttribute('POSITION').getArray(), N = prim.getAttribute('NORMAL').getArray(), SID = prim.getAttribute('_STRUCTURE').getArray(), bits = fs.readFileSync(here + '/work/visible.bin');
const nt = idx.length / 3, keep = new Uint8Array(nt), near = new Uint8Array(SID.length), vis = (t) => (bits[t >> 3] >> (t & 7)) & 1;
// Giữ thêm một vòng tam giác quanh phần thấy được để không hở khi cử động. Đỉnh trùng vị trí tính là một.
const key = new Map(), weld = new Uint32Array(SID.length); for (let i = 0; i < weld.length; i++) { const k = `${SID[i]}|${P[i * 3].toFixed(5)}|${P[i * 3 + 1].toFixed(5)}|${P[i * 3 + 2].toFixed(5)}`; if (!key.has(k)) key.set(k, i); weld[i] = key.get(k); }
for (let t = 0; t < nt; t++) if (vis(t)) for (let k = 0; k < 3; k++) near[weld[idx[t * 3 + k]]] = 1;
const by = new Map(); for (let t = 0; t < nt; t++) { keep[t] = vis(t) || (near[weld[idx[t * 3]]] && near[weld[idx[t * 3 + 1]]] && near[weld[idx[t * 3 + 2]]]) ? 1 : 0; if (keep[t]) { const s = SID[idx[t * 3]]; if (!by.has(s)) by.set(s, []); by.get(s).push(idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]); } }
let kept = 0; const out = [];
for (const [, a] of by) { kept += a.length / 3; const target = Math.max(3 * 12, Math.floor(a.length / 3 * RATIO) * 3); const r = a.length <= target ? a : MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(a), P, 3, N, 3, [.4, .4, .4], null, target, ERR, ['ErrorAbsolute'])[0]; for (const v of r) out.push(v); }
// Đánh số lại các đỉnh còn dùng
const map = new Int32Array(SID.length).fill(-1), old = []; const ni = new Uint32Array(out.length); out.forEach((v, i) => { if (map[v] < 0) { map[v] = old.length; old.push(v); } ni[i] = map[v]; });
for (const sem of prim.listSemantics()) { const a = prim.getAttribute(sem), src = a.getArray(), w = a.getElementSize(), T = sem === '_STRUCTURE' ? Uint16Array : src.constructor, d = new T(old.length * w); old.forEach((v, i) => { for (let k = 0; k < w; k++) d[i * w + k] = src[v * w + k]; }); a.setArray(d); }
prim.getIndices().setArray(old.length < 65535 ? new Uint16Array(ni) : ni);
const used = [...new Set(prim.getAttribute('_STRUCTURE').getArray())]; mesh.setExtras({ structures: Object.fromEntries(used.sort((a, b) => a - b).map((i) => [i, names[i].replace(/^ZA_/, '')])) });
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
doc.getRoot().getAsset().generator = 'spikes/3d-body/tools/lite.mjs';
await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'size' }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeWeight: 8, pattern: /^(POSITION|NORMAL|WEIGHTS_0)$/ }));
const f = here + '/body-lite.glb'; await io.write(f, doc);
console.log(`giữ ${kept} -> ${out.length / 3} tam giác, ${old.length} đỉnh, ${used.length} cấu trúc, ${(fs.statSync(f).size / 1024).toFixed(0)} KB`);
