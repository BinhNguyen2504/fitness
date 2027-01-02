// S12 — Cài đặt. Dữ liệu và tài khoản ở phần 5.
import { tr } from '../i18n.ts';
import { useState, type ReactNode } from 'react';
import * as A from '../app.ts';
import { lower, num } from '../fmt.ts';
import { addLevel, dropLevel, levelError } from '../plans.ts';
import { Icon } from './Icon.tsx';
import { Offline } from './Offline.tsx';
import { LangPick, Seg, Stepper, Top } from './parts.tsx';

const Toggle = (p: { label: string; on: boolean; set: (v: boolean) => void }) => <Seg {...p} list={[[tr('Bật'), true], [tr('Tắt'), false]]} />;

function Levels({ s, k, title }: { s: A.State; k: 'kgs' | 'bands'; title: string }) {
  const [t, setT] = useState(''), [err, setErr] = useState(''), l = A.gear(s)[k], add = () => { const e = levelError(k, t); setErr(e); if (!e) { addLevel(k, t); setT(''); } };
  return <section aria-label={title}><h2>{title}</h2>
    {l.length ? <div className="chips">{l.map((v) => <button key={v} className="chip" aria-label={tr`Bỏ mức ${num(v)} kg`} onClick={() => dropLevel(k, v)}>{tr`${num(v)} kg, bỏ`}</button>)}</div> : <p className="q">{tr('Chưa có mức nào.')}</p>}
    <div className="addl"><input className="inp" inputMode="decimal" autoComplete="off" maxLength={6} placeholder={tr('Mức mới, kg')} aria-label={tr`Mức mới, kg, ${lower(title)}`} value={t} aria-invalid={!!err || undefined} aria-describedby={err ? `err-${k}` : undefined} onChange={(e) => { setT(e.target.value); setErr(''); }} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} /><button className="btn" aria-label={tr`Thêm mức vào ${lower(title)}`} onClick={add}>{tr('Thêm')}</button></div>
    {err ? <p className="bad" id={`err-${k}`} role="alert">{err}</p> : null}
  </section>;
}

export function Settings({ s, desk, account }: { s: A.State; desk: boolean; account?: ReactNode }) {
  const d = s.device;
  return <main className="pg set">
    {desk ? <Top left={<h1>{tr('Cài đặt')}</h1>} /> : <Top left={<button className="txt ico" onClick={A.back}><Icon k="back" />{tr('Quay lại')}</button>} mid={tr('Cài đặt')} />}
    <div className="fld lang"><span><Icon k="globe" />{tr('Ngôn ngữ')}</span><LangPick /></div>
    <h2>{tr('Khi tập')}</h2>
    <div className="fld"><span><Icon k="slow" />{tr('Đếm ngược, giây')}</span><Stepper field="count" v={d.count} label={tr('đếm ngược chuẩn bị, giây')} onChange={(count) => A.setDevice({ count })} /></div>
    <div className="fld"><span><Icon k="bell" />{tr('Âm báo')}</span><Toggle label={tr('Âm báo')} on={d.sound} set={(sound) => A.setDevice({ sound })} /></div>
    {d.sound ? <div className="fld"><span className="q">{tr('Phát chung với nhạc đang mở')}</span><button className="btn" onClick={A.tryBeep}>{tr('Nghe thử')}</button></div> : null}
    <div className="fld"><span><Icon k="sun" />{tr('Giữ màn hình sáng')}</span><Toggle label={tr('Giữ màn hình sáng khi tập')} on={d.awake} set={(awake) => A.setDevice({ awake })} /></div>
    <Levels s={s} k="kgs" title={tr('Tạ đang có')} />
    <Levels s={s} k="bands" title={tr('Dây đang có')} />
    {account ?? <Offline />}
    <h2>{tr('Giới thiệu')}</h2>
    <div className="kv"><span>{tr('Phiên bản')}</span><b>{__VERSION__}{A.SAMPLE ? tr(', chạy thử') : ''}</b></div>
    <p className="q">{tr('Hình cơ thể: Z-Anatomy và MoveAtlas (')}<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.vi">CC BY-SA 4.0</a>), BodyParts3D © The Database Center for Life Science (<a href="https://creativecommons.org/licenses/by/4.0/deed.vi">CC BY 4.0</a>{tr('). Đã giản lược, phủ da và tô lại nhóm cơ, hình giữ giấy phép CC BY-SA 4.0. Chữ Archivo:')}{' '}<a href="./OFL.txt">SIL OFL 1.1</a>{tr('. Phần mềm:')}{' '}<a href="./licenses.txt">React, three.js, meshoptimizer, MIT</a>.</p>
  </main>;
}
