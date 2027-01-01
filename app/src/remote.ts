// Gọi ba hàm của supabase/schema.sql qua Data API. Chỉ dịch lỗi của dịch vụ sang Stop và Refused, không có quy tắc đồng bộ nào ở đây.
import { Refused, Stop, type Link } from './sync.ts';

const LIMIT = 8000;
/** Thư viện đăng nhập tự thử lại tới nửa phút khi mạng hỏng. Đồng bộ không chờ lâu như vậy. */
const soon = <T,>(p: Promise<T>) => { let t: ReturnType<typeof setTimeout>; return Promise.race([p, new Promise<never>((_, no) => { t = setTimeout(() => no(new Error('quá lâu')), LIMIT); })]).finally(() => clearTimeout(t)); };
const SLOW = 60_000;
/** token(true) là xin phiên mới vì nơi lưu không nhận phiên đang có. null là phải đăng nhập lại. Lỗi mạng thì ném lỗi. owner là mã tài khoản, tên thư mục ảnh. */
export const remote = (url: string, apikey: string, token: (renew: boolean) => Promise<string | null>, owner: string): Link => {
  /** Gửi một yêu cầu, xin phiên mới một lần khi bị từ chối. Trả về phản hồi chưa đọc nội dung. */
  async function ask<T>(path: string, init: RequestInit, limit: number, read: (r: Response) => Promise<T>): Promise<T> {
    for (const renew of [false, true]) {
      try {
        const access = await soon(token(renew)); if (!access) throw new Stop('auth');
        const r = await fetch(url + path, { ...init, cache: 'no-store', credentials: 'omit', headers: { ...init.headers, apikey, authorization: `Bearer ${access}` }, signal: AbortSignal.timeout(limit) });
        if (r.status !== 401) return await read(r);
      } catch (e) { throw e instanceof Stop || e instanceof Refused ? e : new Stop(navigator.onLine ? 'service' : 'offline'); }
    }
    throw new Stop('service'); // vừa có phiên mới mà vẫn bị từ chối: lỗi ở dịch vụ, đăng nhập lại cũng không giúp được
  }
  /** Kho tệp có thể trả mã thật trong nội dung, còn mã HTTP là 400. */
  const real = async (r: Response) => Number((await r.json().catch(() => null) as { statusCode?: unknown } | null)?.statusCode) || r.status;
  /** Gửi lại ngay cũng không khác. 408 và 429 là tạm thời. */
  const lasting = (code: number) => code >= 400 && code < 500 && code !== 401 && code !== 408 && code !== 429;
  return {
    call: (name, body) => ask(`/rest/v1/rpc/${name}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }, LIMIT, async (r) => {
      const answer: unknown = await r.json().catch(() => null); if (r.ok) return answer;
      // Lớp 22 và 23 của Postgres: chính nội dung của mục không hợp lệ. 23514 là cách tính, mã trùng hoặc quá mức kích thước.
      const code = (answer as { code?: unknown } | null)?.code;
      if (name === 'push_doc' && (r.status === 413 || (typeof code === 'string' && /^2[23]/.test(code)))) throw new Refused(r.status === 413 ? 'big' : code === '23514' ? 'calc' : 'other');
      throw new Stop('service');
    }),
    put: (p) => ask(`/storage/v1/object/photos/${owner}/${encodeURIComponent(p.id)}`, { method: 'POST', headers: { 'content-type': p.type, 'x-upsert': 'false' }, body: p.bytes }, SLOW, async (r) => {
      const code = r.ok ? 200 : await real(r); if (code === 200 || code === 409) return; // đã có: ảnh không bao giờ đổi, nên đó chính là ảnh này
      if (code === 413 || code === 415) throw new Refused('photo');
      if (lasting(code)) throw new Refused('store'); // kho ảnh chưa dựng hoặc không cho ghi: chỉ bài có ảnh nằm lại, buổi tập vẫn phải gửi được
      throw new Stop('service');
    }),
    get: (id) => ask(`/storage/v1/object/authenticated/photos/${owner}/${encodeURIComponent(id)}`, {}, SLOW, async (r) => {
      if (!r.ok) { if (lasting(await real(r))) return null; throw new Stop('service'); }
      const type = r.headers.get('content-type')?.split(';')[0]?.trim() ?? '', bytes = await r.arrayBuffer(); if (!type.startsWith('image/') || !bytes.byteLength) throw new Stop('service');
      return { id, type, bytes };
    }),
  };
};
