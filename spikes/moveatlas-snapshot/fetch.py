#!/usr/bin/env python3
"""Tải MoveAtlas về data/raw một lần. Chạy lại chỉ tải phần còn thiếu.

  python3 fetch.py                 tải mọi thứ còn thiếu
  python3 fetch.py --refresh pull-up   tải lại riêng các địa chỉ có chứa chữ này
  python3 fetch.py --refresh app       tải lại gói ứng dụng, nơi chứa toàn bộ dữ liệu JSON
"""
import argparse, concurrent.futures as cf, hashlib, json, pathlib, re, sys, time, urllib.request
BASE = 'https://moveatlas-3d.pages.dev'
ROOT = pathlib.Path(__file__).resolve().parent / 'data'
RAW = ROOT / 'raw'
MANIFEST = ROOT / 'manifest.json'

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

def main():
    a = argparse.ArgumentParser(); a.add_argument('--refresh', default=''); o = a.parse_args()
    man = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    site = path_for(BASE + '/sitemap.xml')
    if not site.exists() or o.refresh == 'sitemap':
        site.parent.mkdir(parents=True, exist_ok=True); site.write_bytes(get(BASE + '/sitemap.xml')[0])
    urls = re.findall(r'<loc>([^<]+)</loc>', site.read_text()) + [BASE + '/ATTRIBUTION.md', BASE + '/index.js']
    def wanted(u): return u == BASE + '/' or 'index.pck' in u if o.refresh == 'app' else bool(o.refresh) and o.refresh in u[len(BASE):]
    def job(url):
        data, etag = get(url); f = path_for(url); f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(data)
        return url, {'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data), 'etag': etag, 'fetched_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
    def run(urls):
        todo = [u for u in dict.fromkeys(urls) if wanted(u) or not path_for(u).exists()]
        bad = []
        with cf.ThreadPoolExecutor(4) as ex:
            fs = {ex.submit(job, u): u for u in todo}
            for n, f in enumerate(cf.as_completed(fs), 1):
                try: u, m = f.result(); man[u] = m
                except Exception as e: bad.append((fs[f], str(e)))
                if n % 200 == 0: print(n, '/', len(todo), flush=True)
        MANIFEST.write_text(json.dumps(man, ensure_ascii=False, indent=1, sort_keys=True)); return len(todo), bad
    n, bad = run(urls)
    home = path_for(BASE + '/').read_text()
    files = json.loads(re.search(r'window\.FILES = (\{.*?\});', home).group(1))
    n2, bad2 = run([f'{BASE}/index.pck.bin?h={files["index.pck"][0]}'])
    imgs = {BASE + '/img/' + m for f in RAW.rglob('*.html') for m in re.findall(r'img/([\w.-]+\.(?:webp|png|jpg|svg))', f.read_text(encoding='utf-8'))}
    n3, bad3 = run(sorted(imgs))
    print(f'trang {n}, gói ứng dụng {n2}, ảnh {n3} vừa tải; lỗi {len(bad + bad2 + bad3)}')
    for b in bad + bad2 + bad3: print('LỖI', *b)
    return bool(bad + bad2 + bad3)
sys.exit(main())
