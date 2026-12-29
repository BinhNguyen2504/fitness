// S12 — Cài đặt. Phần 1 có nhóm Khi tập và Giới thiệu. Tạ, dây ở phần 3. Dữ liệu, tài khoản ở phần 5.
import * as A from '../app.ts';
import { Stepper, Top } from './parts.tsx';

const Toggle = ({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) => <div className="seg" role="group" aria-label={label}>{([['Bật', true], ['Tắt', false]] as const).map(([t, v]) => <button key={t} className={on === v ? 'on' : ''} aria-pressed={on === v} onClick={() => set(v)}>{t}</button>)}</div>;

export function Settings({ s, desk }: { s: A.State; desk: boolean }) {
  const d = s.device;
  return <main className="pg set">
    {desk ? <Top left={<h1>Cài đặt</h1>} /> : <Top left={<button className="txt" onClick={A.back}>Quay lại</button>} mid="Cài đặt" />}
    <h2>Khi tập</h2>
    <div className="fld"><span>Đếm ngược chuẩn bị, giây</span><Stepper field="count" v={d.count} label="đếm ngược chuẩn bị, giây" onChange={(count) => A.setDevice({ count })} /></div>
    <div className="fld"><span>Âm báo</span><Toggle label="Âm báo" on={d.sound} set={(sound) => A.setDevice({ sound })} /></div>
    {d.sound ? <div className="fld"><span className="q">Phát chung với nhạc đang mở</span><button className="btn" onClick={A.tryBeep}>Nghe thử</button></div> : null}
    <div className="fld"><span>Giữ màn hình sáng khi tập</span><Toggle label="Giữ màn hình sáng khi tập" on={d.awake} set={(awake) => A.setDevice({ awake })} /></div>
    <h2>Giới thiệu</h2>
    <div className="kv"><span>Phiên bản</span><b>{__VERSION__}{A.SAMPLE ? ', chạy thử' : ''}</b></div>
    <p className="q">Hình cơ thể: Z-Anatomy và MoveAtlas (<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.vi">CC BY-SA 4.0</a>), BodyParts3D © The Database Center for Life Science (<a href="https://creativecommons.org/licenses/by/4.0/deed.vi">CC BY 4.0</a>). Đã giản lược và tô lại nhóm cơ, hình giữ giấy phép CC BY-SA 4.0. Chữ Archivo: <a href="./OFL.txt">SIL OFL 1.1</a>.</p>
  </main>;
}
