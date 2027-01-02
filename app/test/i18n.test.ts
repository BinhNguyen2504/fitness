// Hai ngôn ngữ (CR-05): mọi chữ của ứng dụng đi qua tr() và có bản tiếng Anh.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { EN } from '../src/en.ts';
import { gearText, result, section, spec, word } from '../src/fmt.ts';
import { GEAR, GROUPS } from '../src/groups.ts';
import { lang, setLang, tr } from '../src/i18n.ts';
import { MOVES } from '../src/three/moves.js';
// @ts-expect-error tệp .mjs của bộ thử không có kiểu
import { scan } from './texts.mjs';

const VI = /[À-ɏḀ-ỿ]/, src = new URL('../src', import.meta.url).pathname;
const { keys, left } = scan(src) as { keys: Map<string, string>; left: string[] };
/** Chữ đi qua tr() bằng biến: việc bị bỏ ở store.ts, mã nhóm cơ, dụng cụ, pha của chuyển động 3D. */
const dynamic = new Set(['xóa', 'khôi phục', ...GROUPS, ...GEAR, ...Object.values(MOVES as Record<string, { phases: [string, number][] }>).flatMap((m) => m.phases.map((p) => p[0]))]);
const dir = new URL('../src/exercises/', import.meta.url), all = fs.readdirSync(dir).map((f) => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')));
const english = <T,>(f: () => T) => { setLang('en'); try { return f(); } finally { setLang('vi'); } };

test('mọi câu trong mã có bản tiếng Anh, và không có bản dịch thừa', () => {
  assert.ok(keys.size > 500, `chỉ đọc được ${keys.size} câu`);
  assert.deepEqual([...keys].filter(([k]) => !(k in EN)).map(([k, at]) => `${at} ${k}`), []);
  assert.deepEqual([...dynamic].filter((k) => !(k in EN)), []);
  assert.deepEqual(Object.keys(EN).filter((k) => !keys.has(k) && !dynamic.has(k)), []);
});

test('chữ tiếng Việt ngoài tr() chỉ còn mã dữ liệu. tr() không gọi ở mức tệp', () => {
  const codes = new Set(['giây', 'không', 'dây', 'đeo', 'mỗi tay', 'Bài tập', 'Thêm hôm nay', 'Nhóm mới', '`Nhóm mới `', 'Lưng', 'máy tính', 'đ', 'Tiếng Việt', 'xóa', 'khôi phục', ' và ', 'Khởi động', 'Đẩy', 'Kéo', 'Bụng', '` tháng `', '<kg>', '<Email>', '<CC BY-SA 4.0>', '<), BodyParts3D © The Database Center for Life Science (>', '<CC BY 4.0>', '<SIL OFL 1.1>', '<React, three.js, meshoptimizer, MIT>']);
  const fine = (l: string) => { const [at, ...t] = l.split(' '), file = at!.split(':')[0]!; return codes.has(l.slice(at!.length + 1)) || ['groups.ts', 'three/kit.ts', 'sample.ts'].includes(file) || (file === 'library.ts' && !/^[A-ZĐ]/.test(t.join(' '))) || (file === 'store.ts' && !/^[A-ZĐ]/.test(t.join(' '))); };
  assert.deepEqual(left.filter((l) => !fine(l)), []);
});

test('bản tiếng Anh: không còn chữ Việt, đủ chỗ thay, số ít số nhiều đúng', () => {
  for (const [k, w] of Object.entries(EN)) {
    const n = Math.max(-1, ...[...k.matchAll(/\{(\d)\}/g)].map((m) => +m[1]!)) + 1, t = typeof w === 'function' ? w(...Array.from({ length: n }, (_, i) => `<${i}>`)) : w;
    assert.ok(!VI.test(t), `${k}: ${t}`);
    for (let i = 0; i < n; i++) assert.ok(t.includes(typeof w === 'function' ? `<${i}>` : `{${i}}`), `${k} thiếu chỗ thay ${i}: ${t}`);
  }
  english(() => { assert.equal(tr`${1} hiệp`, '1 set'); assert.equal(tr`${3} hiệp`, '3 sets'); assert.equal(tr`${1} bài, ${12} hiệp`, '1 exercise, 12 sets'); });
  assert.equal(tr`${1} hiệp`, '1 hiệp');
});

test('24 bài có tên, lưu ý và hướng dẫn ở cả hai ngôn ngữ, lưu ý tối đa 32 ký tự', () => {
  assert.equal(all.length, 24);
  for (const e of all) {
    assert.ok(e.name && e.en?.name && e.name !== e.en.name && !VI.test(e.en.name), `${e.id}: ${e.name} / ${e.en?.name}`);
    assert.equal(e.en.cue?.length ?? 0, e.cue?.length ?? 0, e.id); for (const c of [...(e.cue ?? []), ...(e.en.cue ?? [])]) assert.ok(c.length <= 32, `${e.id}: ${c}`);
    assert.equal(!!e.en.guide, !!e.guide, e.id); if (!e.guide) continue;
    assert.ok(!VI.test(JSON.stringify(e.en)), e.id); assert.equal(e.en.guide.errors.length, e.guide.errors.length, e.id);
    for (const k of Object.keys(e.guide)) assert.equal(!!e.en.guide[k]?.length, !!e.guide[k]?.length, `${e.id}.${k}`);
  }
  for (const f of ['name', 'en'] as const) assert.equal(new Set(all.map((e) => (f === 'en' ? e.en.name : e.name))).size, 24);
});

test('số, đơn vị và mã trong dữ liệu viết theo ngôn ngữ, chữ người dùng gõ giữ nguyên', () => {
  const c = ['rep', false, 'mỗi tay'] as const, h = ['giây', true, 'không'] as const, item = { id: 'a', ex: 'x', sec: '', sets: 1, lo: 8, hi: 12, kg: 2.5, band: 0, r1: 0, r2: 0 };
  const read = () => [result([...c], { r: 1, kg: 2.5, band: 0 }), result([...h], { l: 20, r: 18, kg: 0, band: 0 }), spec([...c], item), word('Nhóm mới 2'), word('Warm up'), word('Hủy'), gearText('Xà đơn, đai tạ')];
  assert.deepEqual(read(), ['1 rep, 2,5 kg mỗi tay', 'Trái 20, phải 18 giây', '1 hiệp, 8–12 rep, 2,5 kg mỗi tay', 'Nhóm mới 2', 'Khởi động', 'Hủy', 'Xà đơn, đai tạ']);
  assert.deepEqual(english(read), ['1 rep, 2.5 kg per hand', 'Left 20, right 18 sec', '1 set, 8–12 reps, 2.5 kg per hand', 'New group 2', 'Warm-up', 'Hủy', 'Pull-up bar, dip belt']);
  assert.equal(lang(), 'vi');
});

test('G7-5-04: tên nhóm tự gõ trùng mã nhóm cơ thì giữ nguyên, tên có sẵn và mã nhóm cơ vẫn dịch', () => {
  assert.deepEqual(english(() => [...GROUPS, 'Nhóm của tôi'].map(section)), [...GROUPS, 'Nhóm của tôi']);
  assert.deepEqual(english(() => ['Warm up', 'Push up', 'Nhóm mới 2'].map(section)), ['Warm-up', 'Push', 'New group 2']); assert.equal(english(() => word('Lưng')), 'Back'); assert.equal(section('Push up'), 'Đẩy');
});
