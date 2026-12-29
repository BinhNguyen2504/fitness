// Kiểm tra thư viện bài lúc dựng (D06A mục 3.1): đủ trường, lưu ý tối đa 32 ký tự, ảnh có thật.
import fs from 'node:fs';
const dir = new URL('../src/exercises/', import.meta.url), img = new URL('../src/assets/img/', import.meta.url), err = [], ids = new Set();
const text = (v) => typeof v === 'string' && v.trim().length > 0;
for (const f of fs.readdirSync(dir)) {
  const e = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')), bad = (m) => err.push(`${f}: ${m}`);
  if (`${e.id}.json` !== f) bad('mã bài khác tên tệp'); ids.add(e.id);
  for (const k of ['name', 'group', 'gear', 'pic']) if (!text(e[k])) bad(`thiếu ${k}`);
  const c = e.calc; if (!Array.isArray(c) || c.length !== 3 || !['rep', 'giây'].includes(c[0]) || typeof c[1] !== 'boolean' || !['không', 'mỗi tay', 'đeo', 'dây'].includes(c[2])) bad('sai cách tính');
  if (!(Number.isInteger(e.lo) && Number.isInteger(e.hi) && e.lo >= 1 && e.hi >= e.lo && e.hi <= 999)) bad('sai mục tiêu');
  for (const k of ['pic', 'still']) if (e[k] && !fs.existsSync(new URL(`${e[k]}.webp`, img))) bad(`không có ảnh ${e[k]}`);
  for (const t of e.cue ?? []) if (!text(t) || [...t].length > 32) bad(`lưu ý quá 32 ký tự: ${t}`);
  // draft: chưa soạn hướng dẫn, làm ở phần 2. Mười bài của Upper 1 phải có đủ.
  if (!e.draft) { if (e.cue?.length !== 2) bad('phải có đúng hai lưu ý'); for (const k of ['care', 'why', 'prime', 'assist', 'setup', 'motion', 'feel']) if (!text(e.guide?.[k])) bad(`thiếu hướng dẫn ${k}`); if (!e.guide?.errors?.length) bad('thiếu lỗi cần tránh'); }
}
for (const id of ['skin-the-cat', 'xoay-vai', 'dang-vai', 'day-vai', 'pike', 'tricep-ring', 'wpu', 'apu', 'lsit', 'hang']) if (!ids.has(id)) err.push(`thiếu bài ${id} của Upper 1`);
if (err.length) { console.error(err.join('\n')); process.exit(1); }
console.log(`Thư viện: ${ids.size} bài, đạt`);
