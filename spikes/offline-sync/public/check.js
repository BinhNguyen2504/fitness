// Kiểm tra tệp sao lưu trước khi ghi bất cứ thứ gì. Hàm thuần, không đọc kho, chạy được trong Node.
export class BadFile extends Error {}
export class NewerFile extends Error {}
const bad = (why) => { throw new BadFile(why); };
const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const int = (v, lo, hi = Number.MAX_SAFE_INTEGER) => Number.isInteger(v) && v >= lo && v <= hi;
const num = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
const str = (v, max = 80) => typeof v === 'string' && v.length > 0 && v.length <= max;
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
const MAX = 200000; // cùng mức với bảng docs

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
    const t = JSON.stringify(x.data); if (t.length >= MAX || t.includes('\\u0000')) bad(`mục ${n + 1} không gửi được`); // Postgres không nhận ký tự rỗng
  });
  // Buổi đang tập không bao giờ nằm trong tệp, nên cũng không nhận từ tệp.
  f.local.forEach((x, n) => { if (!obj(x) || !str(x.id) || !/^(draft|ask)(:.+)?$/.test(x.id) || !obj(x.data)) bad(`mục trên máy ${n + 1}`); });
  const img = f.img.map((i, n) => {
    if (!obj(i) || !str(i.id) || typeof i.type !== 'string' || !/^image\/[a-z0-9.+-]+$/.test(i.type) || typeof i.bytes !== 'string' || !i.bytes) bad(`ảnh ${n + 1}`);
    let s; try { s = atob(i.bytes); } catch { bad(`ảnh ${n + 1}`); }
    return { id: i.id, type: i.type, bytes: Uint8Array.from(s, (c) => c.charCodeAt(0)).buffer };
  });
  if (!uniq(f.docs.map((x) => `${x.kind}/${x.id}`)) || !uniq(f.local.map((x) => x.id)) || !uniq(img.map((i) => i.id))) bad('trùng mã');
  return { docs: f.docs.map(({ kind, id, data, deleted }) => ({ kind, id, data, deleted })), local: f.local.map(({ id, data }) => ({ id, data })), img };
}
