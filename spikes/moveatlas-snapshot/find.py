#!/usr/bin/env python3
"""Tra cứu trong bản lưu, không cần mạng. Bỏ qua dấu tiếng Việt.

  python3 find.py "hít xà"         liệt kê bài khớp tên hoặc tên gọi khác
  python3 find.py --show pull_up   in toàn bộ dữ liệu một bài
"""
import json, pathlib, sys, unicodedata
J = pathlib.Path(__file__).resolve().parent / 'data/json'
if not J.exists(): sys.exit('Chưa có bản lưu. Chạy: python3 fetch.py && python3 unpack.py && python3 build.py')
flat = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('đ', 'd').replace('-', ' ').replace('_', ' ')) if not unicodedata.combining(c))
a = sys.argv[1:]
if a[:1] == ['--show'] and len(a) == 2: print((J / f'exercises/{pathlib.Path(a[1]).name}.json').read_text(encoding='utf-8')); sys.exit()
if not a: sys.exit(__doc__)
for q in a:
    w = flat(q).split(); hits = []
    for f in sorted((J / 'exercises').glob('*.json')):
        e = json.loads(f.read_text(encoding='utf-8')); t = flat(' '.join([e['id'], e['name']['vi'], e['name']['en'], *e.get('aka', [])]))
        if all(any(y == x or len(x) > 2 and y.startswith(x) for y in t.replace(',', ' ').split()) for x in w): hits.append(f"{e['id']} · {e['name']['vi']} · {', '.join(e.get('equipment', []))}")
    print(f'{q}: {len(hits)}'); [print('  ', h) for h in hits]
