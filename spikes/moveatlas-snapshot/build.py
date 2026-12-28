#!/usr/bin/env python3
"""Tạo data/json từ gói đã giải nén, rồi đối chiếu với các trang HTML đã tải."""
import html, json, pathlib, re, shutil, sys
ROOT = pathlib.Path(__file__).resolve().parent; D = ROOT / 'data'; OUT = D / 'json'; APP = D / 'app/data'
BASE = 'https://moveatlas-3d.pages.dev'
lib, moves, body = (json.loads((APP / f'{n}.json').read_text(encoding='utf-8')) for n in ('library', 'moves', 'body'))
def save(path, obj):
    f = OUT / path; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding='utf-8')
shutil.rmtree(OUT, ignore_errors=True); index = []
for i, e in lib['exercises'].items():
    s = i.replace('_', '-'); url = {'vi': f'{BASE}/vi/bai-tap/{s}/', 'en': f'{BASE}/en/exercises/{s}/'}
    img = D / f'raw/img/ex_{i}.webp'
    save(f'exercises/{i}.json', {**e, 'joint_angles': moves.get(i), 'url': url, 'image': f'raw/img/{img.name}' if img.exists() else None})
    index.append({'id': i, 'vi': e['name']['vi'], 'en': e['name']['en'], 'equipment': e.get('equipment', []), 'fields': e.get('fields', []), 'url': url['vi']})
for k in ('muscles', 'joints', 'goals', 'courses', 'programs', 'symptoms', 'templates', 'frames', 'featured', 'groups'): save(f'{k}.json', lib[k])
save('body-structures.json', body); save('index.json', index)
save('licenses.json', {'checked': '2026-12-28', 'source': [BASE + '/vi/nguon-giay-phep/', BASE + '/ATTRIBUTION.md'],
  'body_model_and_thumbnails': 'CC BY-SA 4.0 (Z-Anatomy, BodyParts3D CC BY 4.0)', 'motion': 'không thấy ghi giấy phép', 'text': 'không thấy ghi giấy phép',
  'rule': 'Chỉ để đối chiếu. Không chép lời hay chuyển động vào sản phẩm hoặc repository công khai.'})
# Đối chiếu: mỗi câu trên trang phải có trong JSON
def strings(o):
    if isinstance(o, str): yield o
    elif isinstance(o, dict):
        for v in o.values(): yield from strings(v)
    elif isinstance(o, list):
        for v in o: yield from strings(v)
norm = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()
def pages(kind): return {p.parent.name for p in (D / 'raw/vi' / kind).glob('*/index.html')}
bad = 0
for kind, ids in (('bai-tap', lib['exercises']), ('co', lib['muscles']), ('khop', lib['joints'])):
    a, b = pages(kind), {re.sub(r'^JT_', '', i).replace('_', '-') for i in ids}
    print(f'{kind}: trang {len(a)}, JSON {len(b)}, chỉ có trên trang {sorted(a - b)}, chỉ có trong JSON {sorted(b - a)}'); bad += len(a ^ b)
import collections
missing = collections.Counter(); total = 0
for i, e in lib['exercises'].items():
    have = {norm(s) for s in strings(e)}; joined = ' '.join(have)
    for lang, seg in (('vi', 'vi/bai-tap'), ('en', 'en/exercises')):
        h = (D / f'raw/{seg}/{i.replace("_", "-")}/index.html').read_text(encoding='utf-8'); m = h[h.index('<main'):h.index('</main>')]
        for sec in re.findall(r'<section class="phase">(.*?)</section>', m, re.S) + re.findall(r'<dl class="fix">(.*?)</dl>', m, re.S):
            for t in re.findall(r'<(?:p|li|dt|dd)>(.*?)</(?:p|li|dt|dd)>', sec, re.S):
                total += 1; t = norm(t)
                if t not in joined: missing[t] += 1
# Tiêu đề mục của trang lặp lại ở nhiều bài, không phải nội dung
labels = {t for t, n in missing.items() if n >= 10 and len(t) < 50}
print('tiêu đề mục trên trang:', {t: missing[t] for t in sorted(labels)})
left = [t for t in missing if t not in labels]; miss = len(left)
for t in left[:8]: print('không thấy trong JSON:', t[:140])
print(f'đối chiếu {total} câu của {len(index)} bài, hai ngôn ngữ: thiếu {miss}')
print('bài không có chuyển động:', [i for i, e in lib['exercises'].items() if not moves.get(i) or not e['motion'].get('keys')], '| không có ảnh:', sum(1 for i in lib['exercises'] if not (D / f'raw/img/ex_{i}.webp').exists()))
# Từng trường trong JSON của mỗi bài phải y như dữ liệu gốc
lost = [i for i, e in lib['exercises'].items() if any(json.loads((OUT / f'exercises/{i}.json').read_text(encoding='utf-8')).get(k) != v for k, v in e.items())]
print('bài bị thiếu hoặc sai trường so với dữ liệu gốc:', len(lost))
sys.exit(bool(bad or miss or lost))
