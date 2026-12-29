// Kiểm tra tệp sao lưu trước khi ghi bất cứ thứ gì. Hàm thuần, không đọc kho, chạy được trong Node.
export class BadFile extends Error {}
export class NewerFile extends Error {}
const bad = (why) => { throw new BadFile(why); };
const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const int = (v, lo, hi = Number.MAX_SAFE_INTEGER) => Number.isInteger(v) && v >= lo && v <= hi;
const num = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
// Postgres không nhận ký tự rỗng và nửa ký tự (surrogate đứng lẻ).
const plain = (s) => !s.includes('\u0000') && !/\p{Surrogate}/u.test(s);
const str = (v, max = 80) => typeof v === 'string' && v.length > 0 && v.length <= max && plain(v);
const calc = (c) => Array.isArray(c) && c.length === 3 && ['rep', 'giây'].includes(c[0]) && typeof c[1] === 'boolean' && str(c[2]);
const uniq = (l) => new Set(l).size === l.length;
// null là chưa đặt, giống như thiếu trường.
const opt = (v, ok) => v === undefined || v === null || ok(v);
const load = (v) => opt(v, (n) => num(n, 0, 300));

const set = (s) => obj(s) && str(s.id) && int(s.n, 0) && int(s.r, 0, 999) && opt(s.l, (l) => int(l, 0, 999)) && load(s.kg) && load(s.band) && num(s.ed, 0, Number.MAX_SAFE_INTEGER) && int(s.x, 0);
const fields = (f) => obj(f) && Object.values(f).every((c) => obj(c) && 'v' in c && num(c.ed, 0, Number.MAX_SAFE_INTEGER));
const shape = {
  plan: (d) => str(d.name, 200) && Array.isArray(d.items) && d.items.every((i) => obj(i) && str(i.id) && str(i.ex) && int(i.sets, 1, 20) && load(i.kg) && load(i.band)) && uniq(d.items.map((i) => i.id)),
  // Hiệp trộn theo mã, nên mã hiệp phải khác nhau trong cả buổi, không chỉ trong một mục.
  session: (d) => int(d.fin, 1) && Array.isArray(d.items) && d.items.every((i) => obj(i) && str(i.id) && int(i.n, 0) && str(i.ex) && str(i.name, 200) && calc(i.calc) && int(i.sets, 1, 20) && int(i.fin, 1, d.fin) && Array.isArray(i.done) && i.done.every(set))
    && uniq(d.items.map((i) => i.id)) && uniq(d.items.flatMap((i) => i.done.map((s) => s.id))),
  exercise: (d) => calc(d.calc) && fields(d.f),
  override: (d) => fields(d.f),
  settings: (d) => fields(d.f),
};

// Mức của mỗi tài liệu: số byte UTF-8 khi Postgres viết jsonb ra chữ, đúng phép đo octet_length(data::text) ở bảng docs.
// Không đo bằng độ dài chuỗi JavaScript (một chữ Việt là 1 đến 3 byte) hay pg_column_size (máy không tính lại được).
export const MAX = 200000;
const DEEP = 32, utf8 = new TextEncoder();
// Postgres viết số dưới dạng đủ chữ số, không dùng số mũ như JavaScript: 1e+21 thành 1 và 21 số 0.
const digits = (n) => { const [, sign, a, b = '', e] = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(JSON.stringify(n)); if (!e) return JSON.stringify(n).length; return sign.length + (e > 0 ? Math.max(+e + 1, a.length + b.length) : 2 + b.length - e); };
// Trả về Infinity khi Postgres không nhận được: ký tự hỏng, hoặc lồng quá sâu.
export function size(v, deep = 0) {
  if (deep > DEEP) return Infinity;
  if (v === null || v === undefined) return 4;
  if (typeof v === 'string') return plain(v) ? utf8.encode(JSON.stringify(v)).length : Infinity;
  if (typeof v === 'number') return digits(v);
  if (typeof v === 'boolean') return v ? 4 : 5;
  // Postgres viết ": " và ", " có dấu cách.
  const parts = Array.isArray(v) ? v.map((x) => size(x, deep + 1)) : Object.keys(v).filter((k) => v[k] !== undefined).map((k) => size(k) + 2 + size(v[k], deep + 1));
  return 2 + parts.reduce((a, b) => a + b, 0) + 2 * Math.max(0, parts.length - 1);
}
export const fits = (data) => size(data) < MAX;

// Cách tính cố định theo mã bài (D05 mục 2). Mỗi tài liệu cho biết vài điều không được đổi:
// mã bài có cách tính nào, mục thuộc bài nào, và hiệp đã ghi nằm ở mục nào. Phần tử thứ ba là true khi mục chưa có hiệp:
// hai bên đều chưa có thì khác bài cũng được, còn một bên có hiệp, kể cả hiệp đã xóa, thì phải cùng bài (G6-09).
const facts = (d) => {
  if (d.kind === 'exercise') return d.data?.calc ? [[`bài ${d.id}`, d.data.calc]] : [];
  if (d.kind !== 'session' || !Array.isArray(d.data?.items)) return [];
  return d.data.items.filter((i) => i?.calc).flatMap((i) => { const own = [i.id, i.ex, i.calc], done = Array.isArray(i.done) ? i.done : []; return [[`bài ${i.ex}`, i.calc], [`mục ${d.id}/${i.id}`, own, !done.length], ...done.map((s) => [`hiệp ${d.id}/${s.id}`, own])]; });
};
// Điều đầu tiên trong tệp trái với chính tệp đó hoặc với known, null nếu không có. known là tài liệu trên máy, buổi đang tập,
// và bài có sẵn của ứng dụng ở dạng { kind: 'exercise', id, data: { calc } }. Mục đã xóa vẫn được so.
export function clash(docs, known = []) {
  const F = new Map(), odd = ([k, v, empty]) => { const f = F.get(k); return f && f.t !== JSON.stringify(v) && !(f.empty && empty); };
  for (const d of docs) for (const x of facts(d)) { if (odd(x)) return x[0]; F.set(x[0], { t: JSON.stringify(x[1]), empty: x[2] }); }
  for (const d of known) for (const x of facts(d)) if (odd(x)) return x[0];
  return null;
}

// Sổ cách tính theo mã bài của những gì đang có trên máy, để xét từng dòng kéo về mà không phải so lại toàn bộ.
// add ghi thêm một tài liệu, odd trả về mã bài đầu tiên mà tài liệu đó tính khác với sổ.
export const ledger = () => {
  const F = new Map(), units = (d) => facts(d).filter(([k]) => k.startsWith('bài ')).map(([k, v]) => [k.slice(4), JSON.stringify(v)]);
  return { add: (d) => { for (const [k, v] of units(d)) if (!F.has(k)) F.set(k, v); }, odd: (d) => units(d).find(([k, v]) => F.has(k) && F.get(k) !== v)?.[0] ?? null };
};

// Trả về { docs, local, img } đã đọc xong, ảnh đã đổi ra byte. Sai một chỗ thì ném lỗi, không trả về phần nào.
export function readBackup(file, appv) {
  let f; try { f = JSON.parse(file); } catch { bad('không đọc được'); }
  if (!obj(f) || f.app !== 'tap' || !int(f.v, 1)) bad('vỏ tệp');
  // Xét phiên bản trước cấu trúc: tệp của bản mới hơn có thể có cấu trúc mà bản này chưa biết.
  if (f.v > appv) throw new NewerFile();
  for (const k of ['docs', 'local', 'img']) if (!Array.isArray(f[k])) bad('thiếu ' + k);
  // Bản cũ vẫn giữ được dữ liệu của bản mới hơn (QC-17), nên tệp vỏ cũ có thể chứa mục mới hơn.
  for (const x of [...f.docs, ...f.local]) if (obj(x) && obj(x.data) && int(x.data.v, appv + 1)) throw new NewerFile();
  f.docs.forEach((x, n) => {
    if (!obj(x) || !Object.hasOwn(shape, x.kind) || !str(x.id) || typeof x.deleted !== 'boolean' || !obj(x.data) || !int(x.data.v, 1) || !shape[x.kind](x.data)) bad(`mục ${n + 1}`);
    if (!fits(x.data)) bad(`mục ${n + 1} không gửi được`);
  });
  // Buổi đang tập không bao giờ nằm trong tệp, nên cũng không nhận từ tệp.
  f.local.forEach((x, n) => { if (!obj(x) || !str(x.id) || !/^(draft|ask)(:.+)?$/.test(x.id) || !obj(x.data)) bad(`mục trên máy ${n + 1}`); });
  const img = f.img.map((i, n) => {
    if (!obj(i) || !str(i.id) || typeof i.type !== 'string' || !/^image\/[a-z0-9.+-]+$/.test(i.type) || typeof i.bytes !== 'string' || !i.bytes) bad(`ảnh ${n + 1}`);
    let s; try { s = atob(i.bytes); } catch { bad(`ảnh ${n + 1}`); }
    return { id: i.id, type: i.type, bytes: Uint8Array.from(s, (c) => c.charCodeAt(0)).buffer };
  });
  if (!uniq(f.docs.map((x) => `${x.kind}/${x.id}`)) || !uniq(f.local.map((x) => x.id)) || !uniq(img.map((i) => i.id))) bad('trùng mã');
  const k = clash(f.docs); if (k) bad('cách tính không khớp: ' + k);
  return { docs: f.docs.map(({ kind, id, data, deleted }) => ({ kind, id, data, deleted })), local: f.local.map(({ id, data }) => ({ id, data })), img };
}
