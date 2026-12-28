#!/usr/bin/env python3
"""Quay lại trang gốc khi cần. Hỏi một trang chủ nhỏ xem có bản mới không, có thì chỉ tải phần đã đổi.

  python3 sync.py           kiểm tra, có bản mới thì cập nhật
  python3 sync.py --check   chỉ kiểm tra. Mã thoát: 0 không đổi, 3 có bản mới, 4 không liên lạc được
"""
import json, pathlib, subprocess, sys, time
import fetch
HERE = pathlib.Path(__file__).resolve().parent; STATE = fetch.ROOT / 'sync.json'
JSON = fetch.ROOT / 'json'
read = lambda f: json.loads(f.read_text(encoding='utf-8')) if f.exists() else {}
def changed(new):
    """So với JSON đã dựng xong lần trước, nên lần cập nhật bị đứt giữa chừng vẫn được làm lại đủ."""
    ex = [i for i, e in new['exercises'].items() if any(read(JSON / f'exercises/{i}.json').get(k) != v for k, v in e.items())]
    out = {'exercises': ex}
    for k in ('muscles', 'joints'): old = read(JSON / f'{k}.json'); out[k] = [i for i, v in new[k].items() if old.get(i) != v]
    return out
def note(**k): STATE.write_text(json.dumps({'checked_at': time.time(), **k}, ensure_ascii=False))
def run(*names):
    for n in names:
        if subprocess.run([sys.executable, str(HERE / n)]).returncode: sys.exit(f'{n} báo lỗi, xem ở trên')
def sync(check=False):
    """'same' | 'new' | 'updated' | 'offline'"""
    home = fetch.path_for(fetch.BASE + '/')
    try: data, _ = fetch.get(fetch.BASE + '/', tries=2); new, packs = fetch.home_info(data.decode())
    except Exception as e: print('Không đọc được trang gốc:', e); return 'offline'
    old = fetch.home_info(home.read_text(encoding='utf-8'))[0] if home.exists() else None
    if new == old: note(build=new); print(f'Trang gốc không đổi (bản {new}).'); return 'same'
    print(f'Trang gốc có bản mới: {old} → {new}')
    if check: return 'new'
    B = fetch.BASE; bad = fetch.download([B + '/sitemap.xml', *packs, *[f'{B}/{x}' for x in fetch.EXTRA]], True)[1]
    if bad: print('Chưa cập nhật, tải lỗi:', bad); return 'offline'
    run('unpack.py'); diff = changed(read(fetch.ROOT / 'app/data/library.json')); urls = []
    for kind, vi, en in (('exercises', 'bai-tap', 'exercises'), ('muscles', 'co', 'muscles'), ('joints', 'khop', 'joints')):
        ch = diff[kind]
        if ch: print(f'{kind}: {len(ch)} mục mới hoặc đã sửa:', ', '.join(ch[:20]))
        for i in ch: s = i.removeprefix('JT_').replace('_', '-'); urls += [f'{B}/vi/{vi}/{s}/', f'{B}/en/{en}/{s}/']
    bad = fetch.download(urls, True)[1] + fetch.download(fetch.page_urls())[1] + fetch.download(fetch.image_urls())[1]
    if bad: print('Chưa cập nhật xong, tải lỗi:', bad); return 'offline'
    run('build.py'); fetch.download([B + '/'], True); note(build=new); return 'updated'       # ghi trang chủ sau cùng: hỏng giữa chừng thì lần sau làm lại
if __name__ == '__main__': sys.exit({'same': 0, 'updated': 0, 'new': 3, 'offline': 4}[sync('--check' in sys.argv)])
