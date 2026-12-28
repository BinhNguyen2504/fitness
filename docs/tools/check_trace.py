"""Kiểm tra bảng truy vết: đủ mã, mã nghiệm thu có thật, liên kết trong docs mở được."""
import glob, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
rd = lambda p: open(p, encoding='utf-8').read()
d01, tr = rd('01-product.md'), rd('05-traceability.md')
err = []
for k in ('YC', 'QT', 'NT', 'LS'):
    err += [f'thiếu {c} trong bảng truy vết' for c in sorted(set(re.findall(rf'\b{k}-\d\d\b', d01)) - set(re.findall(rf'\b{k}-\d\d\b', tr)))]
defs = [c for f in glob.glob('screens/S*.md') for c in re.findall(r'^\| (S\d\d-\d+) \|', rd(f), re.M)]
err += [f'trùng {c}' for c in sorted(set(defs)) if defs.count(c) > 1]
used = set(re.findall(r'\bS\d\d-\d+\b', tr))
err += [f'{c} không tồn tại' for c in sorted(used - set(defs))]
mock = {os.path.basename(f)[:-5] for f in glob.glob('../design/g3/v1.1/*.webp') + glob.glob('../design/g5/v1.1/*.webp')}
for m in re.finditer(r'^\| (YC-\d\d) \| (.*?) \| .*? \| (.*?) \| (.*?) \|$', tr, re.M):
    err += [f'{m[1]}: không có bản thiết kế {x}' for x in m[3].split(', ') if x not in mock]
    if not re.search(rf'^\|.*\b{m[2]} \| \[', tr, re.M): err.append(f'{m[1]}: không có luồng {m[2]}')
if len(re.findall(r'^\| YC-\d\d \| L\d+ \|', tr, re.M)) != len(set(re.findall(r'\bYC-\d\d\b', d01))): err.append('có YC thiếu cột luồng')
qc = set(re.findall(r'^### (QC-\d\d)', rd('screens/README.md'), re.M))
for f in glob.glob('screens/*.md') + ['05-traceability.md']:
    err += [f'{f}: {c} không tồn tại' for c in sorted(set(re.findall(r'QC-\d\d', rd(f))) - qc)]
phase = [f'{m[1]}-{n}' for r in re.finditer(r'^\| \d \| \d+ \| (S\d\d: .*?) \|', rd('06-delivery-plan.md'), re.M) for m in re.finditer(r'(S\d\d): ([\d, ]+)', r[1]) for n in re.findall(r'\d+', m[2])]
err += [f'{c}: xuất hiện {phase.count(c)} lần trong các phần triển khai' for c in sorted(set(defs) | set(phase)) if phase.count(c) != 1 or c not in defs]
# Ca của một phần chỉ được dùng màn hình đã có ở phần đó hoặc phần trước. Không bắt được ca chỉ ghi "lịch sử" mà không nêu mã màn hình.
plan = rd('06-delivery-plan.md')
born = {}
for m in re.finditer(r'^\| \*\*(\d)\..*?\(G7-\d\) \| .*? \| (.*?) \|', plan, re.M):
    for c in re.findall(r'\bS\d\d\b', m[2]): born.setdefault(c, int(m[1]))
at = {f'{m[1]}-{n}': int(r[1]) for r in re.finditer(r'^\| (\d) \| \d+ \| (S\d\d: .*?) \|', plan, re.M) for m in re.finditer(r'(S\d\d): ([\d, ]+)', r[2]) for n in re.findall(r'\d+', m[2])}
text = {m[1]: m[2] for f in glob.glob('screens/S*.md') for m in re.finditer(r'^\| (S\d\d-\d+) \| (.*)$', rd(f), re.M)}
for c, p in sorted(at.items()):
    for s in sorted({c[:3]} | set(re.findall(r'\bS\d\d\b(?!-\d)', text.get(c, '')))):
        if born.get(s, 99) > p: err.append(f'{c}: xếp ở phần {p} nhưng cần {s}, tới phần {born.get(s, "?")} mới có')
for r in re.finditer(r'^\| (\d) \| (\d+) \| S\d\d: ', plan, re.M):
    if (n := sum(p == int(r[1]) for p in at.values())) != int(r[2]): err.append(f'phần {r[1]}: ghi {r[2]} ca, đếm được {n}')
# Yêu cầu chỉ được ghi là đủ ca ở phần cuối cùng có ca của nó.
done = {c: int(r[1]) for r in re.finditer(r'^\| (\d) \| \d+ \| S\d\d: .*? \| (YC-.*?) \|$', plan, re.M) for c in re.findall(r'YC-\d\d', r[2])}
for m in re.finditer(r'^\| (YC-\d\d) \| L\d+ \|.* \| (.*?) \|$', tr, re.M):
    need = max((at[c] for c in re.findall(r'S\d\d-\d+', m[2]) if c in at), default=0)
    if done.get(m[1]) != need: err.append(f'{m[1]}: ghi đủ ca ở phần {done.get(m[1])}, ca cuối nằm ở phần {need}')
for f in glob.glob('**/*.md', recursive=True):
    for t in re.findall(r'\]\(([^)\s#]+)', rd(f)):
        if not t.startswith('http') and not os.path.exists(os.path.join(os.path.dirname(f), t)): err.append(f'{f}: liên kết hỏng {t}')
print('\n'.join(err) or f'ĐẠT: {len(defs)} ca nghiệm thu, {len(qc)} quy tắc chung')
print('Chưa được dẫn trong bảng:', ', '.join(sorted(set(defs) - used)) or 'không')
sys.exit(bool(err))
