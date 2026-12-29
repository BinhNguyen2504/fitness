// Bộ tải trước và bản ứng dụng mới. Khi nào được thay là do app.ts quyết định.
let reg: ServiceWorkerRegistration | null = null, late = false;
let told: (ready: boolean) => void = () => {}, idle: () => void = () => {};
const sw = navigator.serviceWorker as ServiceWorkerContainer | undefined;

/** Hỏi bộ tải trước xem đã đủ tệp chưa. Thiếu mà có mạng thì nó tự tải thêm. */
const check = () => new Promise<boolean>((ok) => {
  const w = reg?.active; if (!w) return ok(false);
  const c = new MessageChannel(); c.port1.onmessage = (e) => ok(e.data === true); w.postMessage('check', [c.port2]);
});
const tell = async () => told(await check());

export async function begin(ready: (r: boolean) => void, free: () => void) {
  told = ready; idle = free;
  if (!sw) return told(false);
  let ours = !!sw.controller; // lần cài đầu tiên cũng đổi bộ điều khiển, khi đó không có gì phải tải lại
  sw.addEventListener('controllerchange', () => { if (ours) { late = true; idle(); } ours = true; void tell(); });
  try {
    reg = await sw.register('./sw.js', { updateViaCache: 'none' });
    const follow = (w: ServiceWorker | null) => w?.addEventListener('statechange', () => { if (w.state === 'activated') void tell(); if (w.state === 'installed') idle(); });
    follow(reg.installing); follow(reg.waiting); reg.addEventListener('updatefound', () => follow(reg!.installing));
    sw.controller?.postMessage('clean'); // trang này chạy bằng bản đang điều khiển, tệp của bản cũ không ai dùng nữa
    void tell(); idle(); addEventListener('online', () => void tell());
  } catch { told(false); }
}
export const look = async () => { try { await reg?.update(); } catch { /* mất mạng */ } if (reg) void tell(); };
/** Gọi khi đang rảnh. free được hỏi lại ngay trước khi tải lại, vì người dùng có thể vừa bắt đầu tập. */
export function take(free: () => boolean) {
  if (late) { if (free()) { late = false; location.reload(); } return; }
  reg?.waiting?.postMessage('swap');
}
