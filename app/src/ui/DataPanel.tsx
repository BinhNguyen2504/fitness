// Mục Dữ liệu của S12: tải và nạp bản sao lưu. Chỉ có ở bản kết nối.
import { tr } from '../i18n.ts';
import { useEffect, useRef, useState } from 'react';
import { flush, look, refresh, useApp } from '../app.ts';
import * as B from '../backup.ts';
import { changeLine, lastLine, previewLines, stuck, why } from '../backup-words.ts';
import * as store from '../store.ts';
import { nameOf } from '../sync-words.ts';
import type { Sync } from '../sync.ts';
import { Seg, Sheet } from './parts.tsx';

const two = (n: number) => String(n).padStart(2, '0');
/** closed: người dùng đóng bảng chia sẻ, tức là chưa lưu tệp. tap: tạo tệp lâu quá nên trình duyệt đòi chạm lại. */
async function save(text: string): Promise<'saved' | 'closed' | 'tap'> {
  const d = new Date(), name = `tap-sao-luu-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`, file = new File([text], name, { type: 'application/json' });
  // Trên iPhone, bảng chia sẻ cho biết người dùng có lưu thật hay không. Nơi khác thì tải thẳng.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'saved'; } catch (e) { const n = (e as DOMException).name; if (n === 'AbortError') return 'closed'; if (n === 'NotAllowedError') return 'tap'; }
  }
  const url = URL.createObjectURL(file), a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'saved';
}

export function useData(sync: Sync | null, reauth: boolean) {
  const { live } = useApp(), [last, setLast] = useState<number | null | undefined>(), [note, setNote] = useState(''), [busy, setBusy] = useState(''), [view, setView] = useState<B.Preview | null>(null), [take, setTake] = useState<ReadonlySet<string>>(new Set()), [warn, setWarn] = useState('');
  const file = useRef<HTMLInputElement>(null), running = useRef(false), ready = useRef<Awaited<ReturnType<typeof B.make>> | null>(null);
  useEffect(() => { if (sync) store.lastBackup().then(setLast, () => {}); }, [sync]);
  /** Mỗi lần một việc, chạm đúp thì lần sau không làm gì. */
  const one = async <T,>(what: string, f: () => Promise<T>, no: T): Promise<T> => { if (running.current) return no; running.current = true; setBusy(what); setNote(''); try { return await f(); } finally { running.current = false; setBusy(''); } };
  /** Lưu xong thì trả về true, không thì câu nói vì sao, để hộp thoại đăng xuất cũng nói được. */
  const download = () => one<true | string>(tr('Đang tạo tệp'), async () => {
    const no = (text: string) => { setNote(text); return text; };
    try {
      await flush(); // phần còn chờ ghi phải xuống kho và trộn với cửa sổ kia trước
      const kept = ready.current, b = kept && Date.now() - kept.cover.at < 120_000 ? kept : await B.make(); ready.current = null;
      const r = await save(b.file); if (r === 'tap') { ready.current = b; return no(tr('Tệp đã sẵn sàng. Chạm Tải bản sao lưu lần nữa để lưu.')); }
      if (r === 'closed') return no(tr('Chưa lưu tệp nào.'));
      const { cover } = b;
      await store.saveCover(cover); setLast(cover.at); setNote(tr('Đã tải bản sao lưu.')); return true;
    } catch (e) { console.warn('Chưa tạo được bản sao lưu', e); return no(e instanceof B.Broken ? tr`Chưa tạo được bản sao lưu. Bản nháp “${e.draft}” quá dài, bớt bài hoặc bỏ nháp rồi thử lại.` : tr('Chưa tạo được bản sao lưu. Thử lại.')); }
  }, tr('Đang làm việc khác. Thử lại sau giây lát.'));
  const say = (e: unknown) => { if (e instanceof B.Unusable) return why(e.why); console.warn('Chưa nạp được', e); return tr('Chưa nạp được tệp này. Thử lại.'); };
  const show = async (text: string) => { const p = await B.preview(text); setTake(new Set()); setView(p); };
  const source = useRef('');
  const open = (f: File) => one(tr('Đang đọc tệp'), async () => {
    try {
      source.current = await f.text();
      // Có mạng thì đồng bộ trước, để biết hết cách tính và bản mới của máy khác. Không được thì vẫn cho nạp.
      if (navigator.onLine && !reauth) await sync?.now();
      await flush(); setWarn(''); await show(source.current);
    } catch (e) { setNote(say(e)); }
  }, undefined);
  const close = () => { if (!running.current) setView(null); };
  const load = () => one(tr('Đang nạp'), async () => {
    if (!view) return;
    try { await flush(); await B.restore(view, take); setView(null); setNote(tr('Đã nạp bản sao lưu.')); refresh(); void sync?.now(); }
    catch (e) { setWarn(say(e)); if (e instanceof B.Unusable && e.why === 'changed') try { await show(source.current); } catch (x) { setView(null); setNote(say(x)); } }
  }, undefined);
  const panel = <section aria-label={tr('Dữ liệu')}>
    <h2>{tr('Dữ liệu')}</h2>
    <button className="btn wide" disabled={!!busy} onClick={() => void download()}>{tr('Tải bản sao lưu')}</button>
    {last === undefined ? null : <p className="q after">{lastLine(last, Date.now())}</p>}
    {live ? <p className="q">{tr('Buổi đang tập chưa nằm trong tệp này.')}</p> : null}
    <button className="btn wide" disabled={!!busy} onClick={() => file.current?.click()}>{tr('Nạp bản sao lưu')}</button>
    <input ref={file} type="file" accept=".json,application/json" hidden aria-label={tr('Chọn bản sao lưu')} onChange={(x) => { const f = x.target.files?.[0]; x.target.value = ''; if (f) void open(f); }} />
    <p role="status">{view ? '' : busy || note}</p>
  </section>;
  const some = view && (view.add.length || view.drafts || view.questions || view.parsed.img.length || take.size);
  const sheet = view ? <Sheet kind="list" label={tr('Nạp bản sao lưu')} onClose={close}>
    <div className="grip"><h2 className="nm">{tr('Nạp bản sao lưu')}</h2><button className="txt" onClick={close}>{tr('Hủy')}</button></div>
    {warn ? <p className="bad" role="alert">{warn}</p> : null}
    {previewLines(view).map((t) => <p key={t}>{t}</p>)}
    <div className="scr">{view.diff.map((c) => { const name = (c.kind === 'override' ? tr('Hướng dẫn ') : '') + nameOf(c.file.deleted ? { ...c, data: c.here.data } : { ...c, data: c.file.data }, (id) => look(id)?.name), line = changeLine(c); return <div key={c.key} className="took">
      <b>{name}</b>{line ? <p className="q">{line}</p> : null}
      {c.stuck ? <p className="q">{stuck(c.stuck)}</p> : <Seg label={name} on={take.has(c.key)} set={(v: boolean) => setTake((t) => { const n = new Set(t); if (v) n.add(c.key); else n.delete(c.key); return n; })} list={[[tr('Giữ bản đang có'), false], [tr('Lấy bản trong tệp'), true]]} />}
    </div>; })}</div>
    <button className="btn wide pri" disabled={!!busy || !some} onClick={() => void load()}>{busy || tr('Nạp')}</button>
  </Sheet> : null;
  return { panel, sheet, open: !!view, download };
}
