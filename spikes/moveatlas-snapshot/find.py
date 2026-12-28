#!/usr/bin/env python3
"""Tra cứu trong bản lưu. Bỏ qua dấu tiếng Việt.

  python3 find.py "hít xà"         liệt kê bài khớp tên hoặc tên gọi khác
  python3 find.py --show pull_up   in toàn bộ dữ liệu một bài
  thêm --offline                   không tự hỏi trang gốc

Trigger: khi không tìm thấy, tự hỏi trang gốc có bản mới không, tối đa một lần mỗi ngày.
Có bản mới thì cập nhật phần đã đổi rồi tìm lại.
"""
import json, pathlib, sys, time, unicodedata
D = pathlib.Path(__file__).resolve().parent / 'data'; J = D / 'json'
flat = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('đ', 'd').replace('-', ' ').replace('_', ' ')) if not unicodedata.combining(c))
def search(q):
    w = flat(q).split(); hits = []
    for f in sorted((J / 'exercises').glob('*.json')):
        e = json.loads(f.read_text(encoding='utf-8')); t = flat(' '.join([e['id'], e['name']['vi'], e['name']['en'], *e.get('aka', [])])).replace(',', ' ').split()
        if w and all(any(y == x or len(x) > 2 and y.startswith(x) for y in t) for x in w): hits.append(f"{e['id']} · {e['name']['vi']} · {', '.join(e.get('equipment', []))}")
    return hits
def show(i):
    f = J / f'exercises/{pathlib.Path(i).name}.json'; return [f.read_text(encoding='utf-8')] if f.exists() else []
def trigger():
    """True nếu vừa cập nhật từ trang gốc."""
    f = D / 'sync.json'; age = time.time() - json.loads(f.read_text())['checked_at'] if f.exists() else 1e9
    if age < 86400: print(f'(đã hỏi trang gốc {age / 3600:.0f} giờ trước, chưa có bản mới)'); return False
    import sync
    return sync.sync() == 'updated'
def main(a):
    off = '--offline' in a; a = [x for x in a if x != '--offline']
    if not a: sys.exit(__doc__)
    if not J.exists(): sys.exit('Chưa có bản lưu. Giải nén tệp zip vào data/, hoặc chạy: python3 fetch.py && python3 unpack.py && python3 build.py')
    fn, qs = (show, a[1:]) if a[0] == '--show' else (search, a); found = {q: fn(q) for q in qs}
    if not off and not all(found.values()) and trigger(): found = {q: fn(q) for q in qs}
    for q, h in found.items():
        if fn is show: print(h[0] if h else f'{q}: không có trong bản lưu')
        else: print(f'{q}: {len(h)}', *h, sep='\n   ')
    return 0 if all(found.values()) else 1
if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
