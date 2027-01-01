// Bộ tải trước và bản ứng dụng mới. Khi nào được thay là do app.ts quyết định.
let reg: ServiceWorkerRegistration | null = null, late = false;
let told: (ready: boolean) => void = () => {}, idle: () => void = () => {};
const sw = navigator.serviceWorker as ServiceWorkerContainer | undefined;

/** Hỏi bộ tải trước xem đã đủ tệp chưa. Thiếu mà có mạng thì nó tự tải thêm. */
const check = () => new Promise<boolean>((ok) => {
  const w = reg?.active; if (!w) return ok(false);
  const c = new MessageChannel(); c.port1.onmessage = (e) => ok(e.data === true); w.postMessage('check', [c.port2]);
});
/** Hẹn thử lại thưa dần khi trang đang mở và có mạng. Máy hết chỗ thì giãn tới 30 phút. */
let timer: ReturnType<typeof setTimeout> | undefined, wait = 0, full = false;
const later = () => {
  clearTimeout(timer);
  if (document.hidden || !navigator.onLine) return;
  wait = Math.min(full ? 1_800_000 : 60_000, wait * 2 || 3000);
  timer = setTimeout(() => void mend(), wait);
};
const reset = () => { wait = 0; full = false; };
const tell = async () => { later(); const ok = await check(); if (ok) { clearTimeout(timer); reset(); } told(ok); };
/** Lần cài đầu hỏng thì trình duyệt bỏ luôn đăng ký, phải đăng ký lại. Đang cài dở thì chỉ hỏi lại sau. */
const mend = async () => { if (!sw || document.hidden || !navigator.onLine) return; if (reg?.active || reg?.installing || reg?.waiting) return tell(); await join(); };
const retry = () => { reset(); void mend(); };
async function join() {
  try {
    reg = await sw!.register('./sw.js', { updateViaCache: 'none' }); const mine = reg;
    const follow = (w: ServiceWorker | null) => w?.addEventListener('statechange', () => { if (w.state === 'activated') void tell(); if (w.state === 'installed') idle(); });
    follow(mine.installing); follow(mine.waiting); mine.addEventListener('updatefound', () => follow(mine.installing));
    void tell();
  } catch { later(); told(false); }
}

export async function begin(ready: (r: boolean) => void, free: () => void) {
  told = ready; idle = free;
  if (!sw) return told(false);
  sw.addEventListener('message', (event) => { if (event.data === 'precache-quota') full = true; });
  let ours = !!sw.controller; // lần cài đầu tiên cũng đổi bộ điều khiển, khi đó không có gì phải tải lại
  sw.addEventListener('controllerchange', () => { if (ours) { late = true; idle(); } ours = true; void tell(); });
  addEventListener('online', retry); await join();
  sw.controller?.postMessage('clean'); // trang này chạy bằng bản đang điều khiển, tệp của bản cũ không ai dùng nữa
  idle();
}
export const look = async () => { if (reg?.active) try { await reg.update(); } catch { /* mất mạng */ } retry(); };
/** Gọi khi đang rảnh. free được hỏi lại ngay trước khi tải lại, vì người dùng có thể vừa bắt đầu tập. */
export function take(free: () => boolean) {
  if (late) { if (free()) { late = false; location.reload(); } return; }
  reg?.waiting?.postMessage('swap');
}
