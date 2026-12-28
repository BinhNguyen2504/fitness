#!/usr/bin/env python3
"""Tải MoveAtlas về data/raw một lần. Chạy lại chỉ tải phần còn thiếu.

  python3 fetch.py                     tải mọi thứ còn thiếu
  python3 fetch.py --refresh pull-up   tải lại riêng các địa chỉ có chứa chữ này
Muốn biết trang gốc có bản mới hay không thì dùng sync.py.
"""
import argparse, concurrent.futures as cf, hashlib, json, pathlib, re, sys, time, urllib.request
BASE = 'https://moveatlas-3d.pages.dev'
ROOT = pathlib.Path(__file__).resolve().parent / 'data'
RAW = ROOT / 'raw'
MANIFEST = ROOT / 'manifest.json'
EXTRA = ['ATTRIBUTION.md', 'OFL.txt', 'robots.txt', 'pages.css', 'icon.svg', 'manifest.webmanifest', 'sw.js', 'index.js', 'index.png',
         'index.icon.png', 'index.apple-touch-icon.png', 'index.audio.worklet.js', 'index.audio.position.worklet.js']

def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'exercise-reference-snapshot/1.0'}), timeout=60) as r:
                return r.read(), r.headers.get('ETag')
        except Exception as e:
            if getattr(e, 'code', None) in (403, 404, 410) or i == tries - 1: raise
            time.sleep(2 ** (i + 1))

def path_for(url):
    p = url[len(BASE):].split('?')[0].lstrip('/')
    return RAW / (p + 'index.html' if not p or p.endswith('/') else p)

def download(urls, force=False):
    """Tải các địa chỉ chưa có (hoặc tất cả, nếu force). Trả về số tệp cần tải và danh sách lỗi."""
    man = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    todo = [u for u in dict.fromkeys(urls) if force or not path_for(u).exists()]; bad = []
    def job(url):
        data, etag = get(url); f = path_for(url); f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(data)
        return url, {'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data), 'etag': etag, 'fetched_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
    with cf.ThreadPoolExecutor(4) as ex:
        fs = {ex.submit(job, u): u for u in todo}
        for f in cf.as_completed(fs):
            try: u, m = f.result(); man[u] = m
            except Exception as e: bad.append((fs[f], str(e)))
    if todo: MANIFEST.write_text(json.dumps(man, ensure_ascii=False, indent=1, sort_keys=True))
    return len(todo), bad

def home_info(text):
    """Mã bản dựng và địa chỉ hai gói lớn, đọc từ trang chủ."""
    files = json.loads(re.search(r'window\.FILES = (\{.*?\});', text).group(1))
    return re.search(r"window\.BUILD = '([^']+)'", text).group(1), [f'{BASE}/{n}.bin?h={v[0]}' for n, v in files.items()]

def page_urls():
    return re.findall(r'<loc>([^<]+)</loc>', path_for(BASE + '/sitemap.xml').read_text())

def image_urls():
    return sorted({BASE + '/img/' + m for f in RAW.rglob('*.html') for m in re.findall(r'img/([\w.-]+\.(?:webp|png|jpg|svg))', f.read_text(encoding='utf-8'))})

def main():
    a = argparse.ArgumentParser(); a.add_argument('--refresh', default=''); o = a.parse_args(); total, bad = 0, []
    def step(urls):
        nonlocal total
        urls = list(urls); again = [u for u in urls if o.refresh and o.refresh in u[len(BASE):]]
        for n, b in (download(again, True), download([u for u in urls if u not in again])): total += n; bad.extend(b)
    step([BASE + '/sitemap.xml', BASE + '/'])
    step(page_urls() + [f'{BASE}/{x}' for x in EXTRA])
    step(home_info(path_for(BASE + '/').read_text(encoding='utf-8'))[1])
    step(image_urls())
    print(f'tải {total} tệp, lỗi {len(bad)}')
    for b in bad: print('LỖI', *b)
    return bool(bad)
if __name__ == '__main__': sys.exit(main())
