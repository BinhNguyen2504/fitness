// Ảnh của bài tự thêm (S07): thu nhỏ, bỏ vị trí chụp, và hiện từ kho trên máy.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { image } from './store.ts';
import type { Photo } from './types.ts';

const LONG = 1600;
/** Vẽ lại lên khung mới nên tệp lưu chỉ còn điểm ảnh, không còn vị trí hay thông tin máy chụp. */
export async function readPhoto(file: Blob): Promise<Photo> {
  const url = URL.createObjectURL(file), img = new Image();
  try {
    img.src = url; await img.decode(); // thẻ ảnh tự xoay theo hướng chụp, và đọc được HEIC trên Safari
    const k = Math.min(1, LONG / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext('2d'); if (!g || !img.naturalWidth) throw new Error('ảnh trống'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise<Blob>((ok, no) => c.toBlob((x) => (x ? ok(x) : no(new Error('không nén được ảnh'))), 'image/jpeg', 0.84)); c.width = c.height = 0;
    return { id: crypto.randomUUID(), type: b.type, bytes: await b.arrayBuffer() };
  } finally { URL.revokeObjectURL(url); }
}

const urls = new Map<string, string>(), waiting = new Set<() => void>(); let round = 0;
/** Kho vừa có thêm ảnh từ máy khác: chỗ nào đang trống thì đọc lại. */
export const recheck = () => { round++; for (const f of waiting) f(); };
export const showPhoto = (p: Photo) => { let u = urls.get(p.id); if (!u) urls.set(p.id, (u = URL.createObjectURL(new Blob([p.bytes], { type: p.type })))); return u; };
/** Đường dẫn của một ảnh trong kho. undefined khi chưa đọc xong hoặc không có. */
export function usePhoto(id?: string) {
  const [, again] = useState(0), turn = useSyncExternalStore((f) => { waiting.add(f); return () => waiting.delete(f); }, () => round), url = id ? urls.get(id) : undefined;
  useEffect(() => { if (!id || urls.has(id)) return; let on = true; image(id).then((p) => { if (p) { showPhoto(p); if (on) again((n) => n + 1); } }).catch((e) => console.warn('Chưa đọc được ảnh', e)); return () => { on = false; }; }, [id, turn]);
  return url;
}
