#!/usr/bin/env python3
"""Chuyển mô hình cơ thể Godot (data/app/models/body_web.res) sang data/model/body.glb.

Cần: pip install zstandard numpy
Mô hình phái sinh từ Z-Anatomy, CC BY-SA 4.0. Tệp GLB giữ cùng giấy phép và phải ghi công.
"""
import json, pathlib, struct
import numpy as np, zstandard
ROOT = pathlib.Path(__file__).resolve().parent / 'data'
body = json.loads((ROOT / 'app/data/body.json').read_text(encoding='utf-8'))
b = (ROOT / 'app/models/body_web.res').read_bytes(); assert b[:4] == b'RSCC'
mode, block, total = struct.unpack_from('<III', b, 4); assert mode == 2
sizes = struct.unpack_from(f'<{total // block + 1}I', b, 16); p = 16 + 4 * len(sizes); out = []
for s in sizes: out.append(zstandard.ZstdDecompressor().decompress(b[p:p + s], max_output_size=block)); p += s
o = b''.join(out); assert len(o) == total
def blob(key):
    i = o.index(struct.pack('<II', 5, len(key) + 1) + key.encode() + b'\0') + 9 + len(key)
    t, n = struct.unpack_from('<II', o, i); assert t == 31, t; return o[i + 8:i + 8 + n]
def num(key, t=3):
    i = o.index(struct.pack('<II', 5, len(key) + 1) + key.encode() + b'\0') + 9 + len(key); return struct.unpack_from('<Ii', o, i)[1]
n, ni = num('vertex_count'), num('index_count')
vd, ad, sd = blob('vertex_data'), blob('attribute_data'), blob('skin_data')
assert (len(vd), len(ad), len(sd)) == (20 * n, 12 * n, 16 * n)
pos = np.frombuffer(vd, '<f4', 3 * n).reshape(n, 3)
e = np.frombuffer(vd, '<u2', offset=12 * n).reshape(n, 4)[:, :2] / 65535 * 2 - 1
nz = 1 - np.abs(e).sum(1); t = np.clip(-nz, 0, 1)[:, None]
nor = np.c_[e + np.where(e >= 0, -t, t), nz]; nor = (nor / np.linalg.norm(nor, axis=1)[:, None]).astype('<f4')
col = np.frombuffer(ad, 'u1').reshape(n, 12)[:, :4]
tissue = col[:, 1]; sid = col[:, 2].astype('<u2') + col[:, 3].astype('<u2') * 256
sk = np.frombuffer(sd, '<u2').reshape(n, 8); joints = sk[:, :4].astype('u1'); w = sk[:, 4:].astype(np.int64)
assert joints.max() < len(body['segments']) and sid.max() < len(body['structures'])
w = np.round(w / w.sum(1)[:, None] * 65535).astype(np.int64); w[np.arange(n), w.argmax(1)] += 65535 - w.sum(1); w = w.astype('<u2')
idx = np.frombuffer(blob('index_data'), '<u4').reshape(-1, 3); assert idx.size == ni and idx.max() < n
a, c, d = (pos[idx[:, k]] for k in range(3)); agree = ((np.cross(c - a, d - a) * nor[idx].mean(1)).sum(1) > 0).mean()
if agree < .5: idx = idx[:, ::-1]                       # Godot quay mặt theo chiều kim đồng hồ, glTF thì ngược lại
print(f'{n} đỉnh, {len(idx)} tam giác, mặt cùng chiều pháp tuyến {max(agree, 1 - agree):.1%}')
# Mỗi cấu trúc phải nằm đúng chỗ ghi trong body.json
off = []; empty = []
for i, s in enumerate(body['structures']):
    q = pos[sid == i]
    if len(q): off.append(max(np.abs(np.r_[q.min(0), q.max(0)] - s['box'])))
    else: empty.append(s['id'])
print(f'{len(off)}/{len(body["structures"])} cấu trúc có lưới; lệch khung bao: trung vị {np.median(off)*1000:.1f} mm, lớn nhất {max(off)*1000:.1f} mm; không có lưới: {empty[:8]}')
pal = np.array([[237, 229, 214], [229, 222, 207], [225, 217, 203], [232, 224, 209], [225, 217, 203], [184, 105, 98], [230, 227, 219], [51, 43, 38]]) / 255
rgb = np.where(pal <= .04045, pal / 12.92, ((pal + .055) / 1.055) ** 2.4)[np.minimum(tissue, 7)]
color = np.c_[np.round(rgb * 255), np.full(n, 255)].astype('u1')
seg = body['segments']; name = {s['name']: i for i, s in enumerate(seg)}; cen = np.array([s['centre'] for s in seg])
nodes = [{'name': s['name'], 'translation': (cen[i] - (cen[name[s['parent']]] if s['parent'] else 0)).tolist()} for i, s in enumerate(seg)]
for i, s in enumerate(seg):
    if s['parent']: nodes[name[s['parent']]].setdefault('children', []).append(i)
ibm = np.tile(np.eye(4, dtype='<f4').reshape(-1), (len(seg), 1)); ibm[:, 12:15] = -cen
views, acc, bin_ = [], [], b''
def add(x, ct, ty, target=None, norm=False, mm=False):
    global bin_
    x = np.ascontiguousarray(x); raw = x.tobytes(); v = {'buffer': 0, 'byteOffset': len(bin_), 'byteLength': len(raw)}
    if target: v['target'] = target
    views.append(v); bin_ += raw + b'\0' * (-len(raw) % 4); q = {'bufferView': len(views) - 1, 'componentType': ct, 'count': len(x), 'type': ty}
    if norm: q['normalized'] = True
    if mm: q['min'], q['max'] = x.min(0).tolist(), x.max(0).tolist()
    acc.append(q); return len(acc) - 1
A = 34962
attr = {'POSITION': add(pos, 5126, 'VEC3', A, mm=True), 'NORMAL': add(nor, 5126, 'VEC3', A), 'COLOR_0': add(color, 5121, 'VEC4', A, True),
        'JOINTS_0': add(joints, 5121, 'VEC4', A), 'WEIGHTS_0': add(w, 5123, 'VEC4', A, True), '_STRUCTURE': add(sid.astype('<f4'), 5126, 'SCALAR', A)}
ii = add(idx.reshape(-1).astype('<u4'), 5125, 'SCALAR', 34963)
roots = [i for i, s in enumerate(seg) if not s['parent']]; mesh = len(nodes); nodes.append({'name': 'body', 'mesh': 0, 'skin': 0})
g = {'asset': {'version': '2.0', 'generator': 'moveatlas-snapshot/model.py', 'copyright': 'Z-Anatomy, CC BY-SA 4.0; BodyParts3D, CC BY 4.0; bản web của MoveAtlas'},
     'scene': 0, 'scenes': [{'nodes': roots + [mesh]}], 'nodes': nodes, 'meshes': [{'name': 'body', 'primitives': [{'attributes': attr, 'indices': ii, 'material': 0}],
     'extras': {'structures': [s['id'] for s in body['structures']]}}], 'materials': [{'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .7}}],
     'skins': [{'joints': list(range(len(seg))), 'inverseBindMatrices': add(ibm, 5126, 'MAT4')}], 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}]}
j = json.dumps(g, ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4)
f = ROOT / 'model/body.glb'; f.parent.mkdir(exist_ok=True)
f.write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(bin_)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(bin_), b'BIN\0') + bin_)
print(f, f'{f.stat().st_size / 1e6:.1f} MB')
