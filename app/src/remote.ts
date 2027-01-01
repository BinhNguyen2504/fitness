// Gọi ba hàm của supabase/schema.sql qua Data API. Chỉ dịch lỗi của dịch vụ sang Stop và Refused, không có quy tắc đồng bộ nào ở đây.
import { Refused, Stop, type Link } from './sync.ts';

const LIMIT = 8000;
/** Thư viện đăng nhập tự thử lại tới nửa phút khi mạng hỏng. Đồng bộ không chờ lâu như vậy. */
const soon = <T,>(p: Promise<T>) => { let t: ReturnType<typeof setTimeout>; return Promise.race([p, new Promise<never>((_, no) => { t = setTimeout(() => no(new Error('quá lâu')), LIMIT); })]).finally(() => clearTimeout(t)); };
/** token(true) là xin phiên mới vì nơi lưu không nhận phiên đang có. null là phải đăng nhập lại. Lỗi mạng thì ném lỗi. */
export const remote = (url: string, apikey: string, token: (renew: boolean) => Promise<string | null>): Link => ({
  async call(name, body) {
    for (const renew of [false, true]) {
      let response: Response, answer: unknown;
      try {
        const access = await soon(token(renew)); if (!access) throw new Stop('auth');
        response = await fetch(`${url}/rest/v1/rpc/${name}`, { method: 'POST', cache: 'no-store', credentials: 'omit', headers: { apikey, authorization: `Bearer ${access}`, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(LIMIT) });
        answer = await response.json().catch(() => null);
      } catch (e) { throw e instanceof Stop ? e : new Stop(navigator.onLine ? 'service' : 'offline'); }
      if (response.ok) return answer;
      if (response.status === 401) continue;
      // Lớp 22 và 23 của Postgres: chính nội dung của mục không hợp lệ. 23514 là cách tính, mã trùng hoặc quá mức kích thước.
      const code = (answer as { code?: unknown } | null)?.code;
      if (name === 'push_doc' && (response.status === 413 || (typeof code === 'string' && /^2[23]/.test(code)))) throw new Refused(response.status === 413 ? 'big' : code === '23514' ? 'calc' : 'other');
      throw new Stop('service');
    }
    throw new Stop('service'); // vừa có phiên mới mà vẫn bị từ chối: lỗi ở dịch vụ, đăng nhập lại cũng không giúp được
  },
});
