// S12 — Cài đặt. Dữ liệu và tài khoản ở phần 5.
import { useState, type ReactNode } from 'react';
import * as A from '../app.ts';
import { num } from '../fmt.ts';
import { addLevel, dropLevel, levelError } from '../plans.ts';
import { Icon } from './Icon.tsx';
import { Offline } from './Offline.tsx';
import { Seg, Stepper, Top } from './parts.tsx';

const Toggle = (p: { label: string; on: boolean; set: (v: boolean) => void }) => <Seg {...p} list={[['Bật', true], ['Tắt', false]]} />;

function Levels({ s, k, title }: { s: A.State; k: 'kgs' | 'bands'; title: string }) {
  const [t, setT] = useState(''), [err, setErr] = useState(''), l = A.gear(s)[k], add = () => { const e = levelError(k, t); setErr(e); if (!e) { addLevel(k, t); setT(''); } };
  return <section aria-label={title}><h2>{title}</h2>
    {l.length ? <div className="chips">{l.map((v) => <button key={v} className="chip" aria-label={`Bỏ mức ${num(v)} kg`} onClick={() => dropLevel(k, v)}>{num(v)} kg, bỏ</button>)}</div> : <p className="q">Chưa có mức nào.</p>}
    <div className="addl"><input className="inp" inputMode="decimal" autoComplete="off" maxLength={6} placeholder="Mức mới, kg" aria-label={`Mức mới, kg, ${title.toLowerCase()}`} value={t} aria-invalid={!!err || undefined} aria-describedby={err ? `err-${k}` : undefined} onChange={(e) => { setT(e.target.value); setErr(''); }} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} /><button className="btn" aria-label={`Thêm mức vào ${title.toLowerCase()}`} onClick={add}>Thêm</button></div>
    {err ? <p className="bad" id={`err-${k}`} role="alert">{err}</p> : null}
  </section>;
}

export function Settings({ s, desk, account }: { s: A.State; desk: boolean; account?: ReactNode }) {
  const d = s.device;
  return <main className="pg set">
    {desk ? <Top left={<h1>Cài đặt</h1>} /> : <Top left={<button className="txt ico" onClick={A.back}><Icon k="back" />Quay lại</button>} mid="Cài đặt" />}
    <h2>Khi tập</h2>
    <div className="fld"><span><Icon k="slow" />Đếm ngược, giây</span><Stepper field="count" v={d.count} label="đếm ngược chuẩn bị, giây" onChange={(count) => A.setDevice({ count })} /></div>
    <div className="fld"><span><Icon k="bell" />Âm báo</span><Toggle label="Âm báo" on={d.sound} set={(sound) => A.setDevice({ sound })} /></div>
    {d.sound ? <div className="fld"><span className="q">Phát chung với nhạc đang mở</span><button className="btn" onClick={A.tryBeep}>Nghe thử</button></div> : null}
    <div className="fld"><span><Icon k="sun" />Giữ màn hình sáng</span><Toggle label="Giữ màn hình sáng khi tập" on={d.awake} set={(awake) => A.setDevice({ awake })} /></div>
    <Levels s={s} k="kgs" title="Tạ đang có" />
    <Levels s={s} k="bands" title="Dây đang có" />
    {account ?? <Offline />}
    <h2>Giới thiệu</h2>
    <div className="kv"><span>Phiên bản</span><b>{__VERSION__}{A.SAMPLE ? ', chạy thử' : ''}</b></div>
    <p className="q">Hình cơ thể: Z-Anatomy và MoveAtlas (<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.vi">CC BY-SA 4.0</a>), BodyParts3D © The Database Center for Life Science (<a href="https://creativecommons.org/licenses/by/4.0/deed.vi">CC BY 4.0</a>). Đã giản lược, phủ da và tô lại nhóm cơ, hình giữ giấy phép CC BY-SA 4.0. Chữ Archivo: <a href="./OFL.txt">SIL OFL 1.1</a>. Phần mềm: <a href="./licenses.txt">React, three.js, meshoptimizer, MIT</a>.</p>
  </main>;
}
