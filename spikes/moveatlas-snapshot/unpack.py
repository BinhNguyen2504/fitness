#!/usr/bin/env python3
"""Giải nén gói ứng dụng (Godot PCK, nén gzip, không mã hóa) từ data/raw vào data/app."""
import gzip, pathlib, shutil, struct, sys
ROOT = pathlib.Path(__file__).resolve().parent / 'data'
b = gzip.decompress((ROOT / 'raw/index.pck.bin').read_bytes())
assert b[:4] == b'GDPC', b[:4]
ver, ma, mi, pa, flags, base = struct.unpack_from('<IIIIIQ', b, 4); p = 32
if ver >= 3: p, = struct.unpack_from('<Q', b, p)
else: p += 64
if flags & 1: sys.exit('Thư mục gói bị mã hóa, dừng lại')
n, = struct.unpack_from('<I', b, p); p += 4; out = ROOT / 'app'; shutil.rmtree(out, ignore_errors=True); rows = []
for _ in range(n):
    l, = struct.unpack_from('<I', b, p); p += 4
    name = b[p:p + l].rstrip(b'\0').decode(); p += l
    ofs, size = struct.unpack_from('<QQ', b, p); fl, = struct.unpack_from('<I', b, p + 32); p += 36
    if fl & 1: print('bỏ qua tệp mã hóa', name); continue
    f = (out / name.removeprefix('res://').lstrip('/')).resolve()
    if not f.is_relative_to(out.resolve()): sys.exit('đường dẫn lạ ' + name)
    s = (base if flags & 2 or ver >= 3 else 0) + ofs
    f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(b[s:s + size]); rows.append((name, size))
print(f'Godot {ma}.{mi}.{pa}, gói v{ver}, {len(rows)} tệp')
