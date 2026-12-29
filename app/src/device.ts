// Âm báo và giữ màn hình sáng (QC-14). Không làm được thì im lặng bỏ qua, đổi màu vẫn chạy.
let ac: AudioContext | null = null;
/** Gọi trong lúc chạm: iOS chỉ cho phát âm sau một cú chạm, và dừng âm sau mỗi lần ở nền. */
export function wakeSound() {
  try {
    const s = (navigator as { audioSession?: { type: string } }).audioSession; if (s && s.type !== 'ambient') s.type = 'ambient'; // phát chung với nhạc đang mở
    ac ??= new AudioContext(); if (ac.state !== 'running') void ac.resume().catch(() => {});
  } catch { /* máy không có âm */ }
}
const TONE = { tick: [700, 0.1], log: [660, 0.1], go: [1200, 0.4], mark: [880, 0.5] } as const;
function play(k: keyof typeof TONE) {
  if (!ac) return;
  const [hz, sec] = TONE[k], o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.value = hz; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + sec);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + sec);
}
export function beep(k: keyof typeof TONE) {
  try {
    wakeSound(); if (ac?.state === 'running') return play(k);
    const t = Date.now(); void ac?.resume().then(() => { if (Date.now() - t < 400) play(k); }, () => {}); // mở được trễ thì bỏ, không phát muộn
  } catch { /* như trên */ }
}

let want = false, held: WakeLockSentinel | null = null, asking = false;
async function ask() {
  if (!want || held || asking || document.hidden || !navigator.wakeLock) return;
  asking = true;
  try {
    const l = await navigator.wakeLock.request('screen');
    if (want) { held = l; l.addEventListener('release', () => { if (held === l) held = null; }); } else void l.release();
  } catch { /* hệ thống từ chối */ } finally { asking = false; }
}
/** Hệ thống tự bỏ giữ sáng khi ở nền, nên phải xin lại khi quay về. */
export function keepAwake(on: boolean) { want = on; if (on) void ask(); else { void held?.release().catch(() => {}); held = null; } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) void ask(); });
