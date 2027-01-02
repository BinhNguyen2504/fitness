// Kiểm tra thư viện bài lúc dựng (D06A mục 3.1): đủ trường, lưu ý tối đa 32 ký tự, ảnh có thật.
import fs from 'node:fs';
import { MOVES } from '../src/three/moves.js';
const dir = new URL('../src/exercises/', import.meta.url), img = new URL('../src/assets/img/', import.meta.url), err = [], ids = new Set();
const MAP = JSON.parse(fs.readFileSync(new URL('../src/assets/body-muscles.json', import.meta.url), 'utf8'));
// Chữ ở mục Nhóm cơ phải tô được trên hình gộp ở S01. Cơ trên gai nằm dưới cơ khác nên không thấy từ ngoài. Cách tách chữ như zones() ở library.ts.
const seen = new Set([...Object.keys(MAP.front), ...Object.keys(MAP.back), 'cơ trên gai', 'ngực', 'vai']), lost = (s) => s.toLowerCase().split(', ').map((x) => x.replace(/ bên (kéo|kia)$/, '').trim()).filter((x) => !seen.has(x));
const text = (v) => typeof v === 'string' && v.trim().length > 0;
for (const f of fs.readdirSync(dir)) {
  const e = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')), bad = (m) => err.push(`${f}: ${m}`);
  if (`${e.id}.json` !== f) bad('mã bài khác tên tệp'); ids.add(e.id);
  for (const k of ['name', 'group', 'gear', 'pic']) if (!text(e[k])) bad(`thiếu ${k}`);
  const c = e.calc; if (!Array.isArray(c) || c.length !== 3 || !['rep', 'giây'].includes(c[0]) || typeof c[1] !== 'boolean' || !['không', 'mỗi tay', 'đeo', 'dây'].includes(c[2])) bad('sai cách tính');
  if (!(Number.isInteger(e.lo) && Number.isInteger(e.hi) && e.lo >= 1 && e.hi >= e.lo && e.hi <= 999)) bad('sai mục tiêu');
  for (const k of ['pic', 'still']) if (e[k] && !fs.existsSync(new URL(`${e[k]}.webp`, img))) bad(`không có ảnh ${e[k]}`);
  for (const t of e.cue ?? []) if (!text(t) || [...t].length > 32) bad(`lưu ý quá 32 ký tự: ${t}`);
  if (e.move && !(MOVES[e.move] && e.still)) bad('3D phải có chuyển động trong moves.js và ảnh tĩnh cùng tư thế');
  for (const g of e.gear?.split(', ') ?? []) if (!['Xà đơn', 'Xà kép', 'Vòng treo', 'Tạ đơn', 'Đai tạ', 'Không dụng cụ'].some((x) => x.toLowerCase() === g.toLowerCase())) bad(`dụng cụ không có trong bộ lọc: ${g}`);
  if (!['Lưng', 'Vai', 'Ngực', 'Tay', 'Bụng'].includes(e.group)) bad('nhóm không có trong bộ lọc');
  for (const k of ['prime', 'assist']) if (text(e.guide?.[k])) for (const m of lost(e.guide[k])) bad(`nhóm cơ không có trên hình cơ thể: ${m}`);
  // Mọi bài có sẵn phải có đủ hướng dẫn chữ, kể cả bài chưa có 3D (D01 mục 7).
  if (e.cue?.length !== 2) bad('phải có đúng hai lưu ý'); for (const k of ['care', 'why', 'prime', 'assist', 'setup', 'motion', 'feel']) if (!text(e.guide?.[k])) bad(`thiếu hướng dẫn ${k}`); if (!e.guide?.errors?.length || !e.guide.errors.every((x) => x.length === 2 && x.every(text))) bad('thiếu lỗi cần tránh hoặc cách sửa');
  // CR-05: bản tiếng Anh phải đủ như bản tiếng Việt.
  if (!text(e.en?.name)) bad('thiếu tên tiếng Anh'); if (e.en?.cue?.length !== 2 || e.en.cue.some((x) => !text(x) || [...x].length > 32)) bad('lưu ý tiếng Anh phải có hai dòng, tối đa 32 ký tự');
  for (const k of ['care', 'why', 'prime', 'assist', 'setup', 'motion', 'feel']) if (!text(e.en?.guide?.[k])) bad(`thiếu hướng dẫn tiếng Anh ${k}`); if (e.en?.guide?.errors?.length !== e.guide?.errors?.length) bad('số lỗi cần tránh ở hai ngôn ngữ khác nhau');
}
for (const id of ['skin-the-cat', 'xoay-vai', 'dang-vai', 'day-vai', 'pike', 'tricep-ring', 'wpu', 'apu', 'lsit', 'hang']) if (!ids.has(id)) err.push(`thiếu bài ${id} của Upper 1`);
if (err.length) { console.error(err.join('\n')); process.exit(1); }
console.log(`Thư viện: ${ids.size} bài, đạt`);
