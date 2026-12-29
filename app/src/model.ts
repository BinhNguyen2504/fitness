// Khung 3D duy nhất của ứng dụng (QC-09). Màn hình nào cần thì mượn khung, rời đi thì trả lại. three.js tải riêng, không chặn màn hình đầu.
import { useSyncExternalStore } from 'react';
import type { Look, Stage } from './three/stage.ts';

interface View { status: 'wait' | 'on' | 'fail'; phase: string; look: Look }
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let chosen: boolean | null = null; // người dùng đã tự chạm Phát hoặc Tạm dừng, nhớ tới khi đóng ứng dụng
const playing = () => chosen ?? !calm.matches;
let V: View = { status: 'wait', phase: '', look: { playing: playing(), slow: false, muscles: true, care: true } };
const subs = new Set<() => void>(), set = (p: Partial<View>) => { V = { ...V, ...p }; for (const f of subs) f(); };
export const useModel = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => V);

const holder = document.createElement('div'); holder.className = 'holder';
let stage: Stage | null = null, busy = false, want: { box: HTMLElement; move: string } | null = null, lostAt = 0;
const code = () => import('./three/stage.ts');
/** Tải sẵn mã và mô hình khi sắp cần. Hỏng thì thôi, lúc mở bài sẽ tải lại và báo. */
export const warm = () => { void code().then((m) => m.loadBody()).catch(() => {}); };

async function open() {
  if (!want || busy) return;
  try {
    if (!stage) {
      busy = true; if (V.status !== 'wait') set({ status: 'wait' });
      stage = await (await code()).createStage(holder, { phase: (phase) => set({ phase }), lost });
    }
    if (want) { stage.show(want.move, V.look); if (V.status !== 'on') set({ status: 'on' }); }
  } catch (e) { console.warn('Không mở được 3D', e); stage?.dispose(); stage = null; set({ status: 'fail' }); } finally { busy = false; }
}
/** iOS có thể thu hồi bộ nhớ đồ họa khi ở nền. Dựng lại một lần, mất tiếp ngay thì dùng ảnh. */
function lost() {
  stage = null; const again = Date.now() - lostAt < 10_000; lostAt = Date.now(); if (again) return set({ status: 'fail' });
  set({ status: 'wait' }); if (!document.hidden) void open(); // đang ở nền thì đợi quay lại
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !stage && V.status === 'wait') void open(); });
calm.addEventListener('change', () => change({}));

/** Gắn khung 3D vào box. Trả về hàm gỡ ra. */
export function mount(box: HTMLElement, move: string) {
  const me = { box, move }; want = me; box.append(holder); if (V.status !== 'fail') void open(); // đã hỏng thì chờ Thử lại, không thử ngầm mỗi lần đổi bài
  return () => { if (want !== me) return; want = null; stage?.hide(); holder.remove(); };
}
export const retry = () => { set({ status: 'wait' }); void open(); };
addEventListener('online', () => { if (V.status === 'fail') retry(); });

export function change(p: Partial<Look>) { if (p.playing !== undefined) chosen = p.playing; set({ look: { ...V.look, ...p, playing: playing() } }); stage?.set(V.look); }
export const home = () => stage?.home();
export const turn = (yaw: number, pitch: number) => stage?.turn(yaw, pitch);
