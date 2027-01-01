// Bước 4. Đóng gói lớp da: dùng lại khung xương và tên cấu trúc của body-lite.glb, chỉ thay lưới.
import { NodeIO } from '@gltf-transform/core'; import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { reorder, prune } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import fs from 'node:fs';
const [, , OUT = 'skinB', to = '../../src/assets/body-skin.glb'] = process.argv; await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read('../../../spikes/3d-body/body-lite.glb'), mesh = doc.getRoot().listMeshes()[0], prim = mesh.listPrimitives()[0], names = JSON.parse(fs.readFileSync('w/names.json'));
const raw = (k, T) => { const b = fs.readFileSync(`w/${OUT}_${k}.bin`); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const P = raw('P', Float32Array), N = raw('N', Float32Array), J = raw('J', Uint16Array), W = raw('W', Float32Array), S = raw('S', Uint16Array), D = raw('D', Uint16Array), n = S.length;
const w8 = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { let left = 255; for (let k = 3; k > 0; k--) left -= w8[i * 4 + k] = Math.round(W[i * 4 + k] * 255); w8[i * 4] = left; }
const put = (sem, a, type, norm = false) => { const old = prim.getAttribute(sem), x = doc.createAccessor(sem).setType(type).setArray(a).setNormalized(norm).setBuffer(doc.getRoot().listBuffers()[0]); prim.setAttribute(sem, x); old?.dispose(); };
put('POSITION', Int16Array.from(P, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767)), 'VEC3', true); put('NORMAL', Int8Array.from(N, (v) => Math.round(v * 127)), 'VEC3', true);
put('JOINTS_0', Uint8Array.from(J), 'VEC4'); put('WEIGHTS_0', w8, 'VEC4', true); put('_STRUCTURE', S, 'SCALAR'); put('_DEEP', D, 'SCALAR');
const col = prim.getAttribute('COLOR_0'); prim.setAttribute('COLOR_0', null); col?.dispose(); prim.getIndices().setArray(Uint16Array.from(raw('I', Uint32Array)));
const used = [...new Set([...S, ...D])].filter((i) => names[i]).sort((a, b) => a - b); mesh.setExtras({ structures: Object.fromEntries(used.map((i) => [i, names[i]])) });
doc.getRoot().getAsset().generator = 'app/tools/skin'; // da nhỉnh hơn khoảng lượng tử hóa vài mm ở đỉnh đầu và gót: cắt bớt, không co khung xương
await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'size' }), prune({ keepAttributes: true }));
await io.write(to, doc); console.log(to, n, 'đỉnh', prim.getIndices().getCount() / 3, 'tam giác', (fs.statSync(to).size / 1024).toFixed(0), 'KB', used.length, 'cấu trúc', Math.max(...P.map(Math.abs)));
