// Chạy cuối bản dựng trên Vercel: đợi job release-check của đúng commit đạt rồi mới cho bản dựng kết thúc.
// Vercel chỉ đổi địa chỉ chính sang bản đã dựng xong, nên CI đỏ, bị hủy hoặc không trả lời thì địa chỉ giữ bản cũ.
// Không cần khóa: repo công khai. Xem docs/05-release/vercel.md.
import { pathToFileURL } from 'node:url';

const JOB = 'release-check', EVERY = 20_000, LIMIT = 35 * 60_000;

/** 'pass' | 'fail' | 'wait' từ danh sách check run của một commit. Chỉ tin job của GitHub Actions, lấy lần chạy mới nhất. */
export const verdict = (runs) => {
  const last = runs.filter((r) => r.name === JOB && r.app?.slug === 'github-actions').sort((a, b) => b.id - a.id)[0];
  return !last || last.status !== 'completed' ? 'wait' : last.conclusion === 'success' ? 'pass' : 'fail';
};

/** Hỏi tới khi có kết quả. Lỗi mạng hay hết lượt hỏi thì hỏi lại, không bao giờ coi là đạt. */
export const waitFor = async (url, { ask = fetch, sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)), now = Date.now, say = console.log } = {}) => {
  const end = now() + LIMIT; let was = '';
  for (;;) {
    let state = 'wait', note = 'CI chưa xong';
    try {
      const r = await ask(url, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'release-gate' }, signal: AbortSignal.timeout(15_000) });
      if (r.ok) state = verdict((await r.json()).check_runs); else note = `GitHub trả lời ${r.status}, còn ${r.headers.get('x-ratelimit-remaining') ?? '?'} lượt hỏi`;
    } catch (e) { note = `chưa hỏi được GitHub: ${e.message}`; }
    if (state !== 'wait') return state;
    if (note !== was) say(`${JOB}: ${was = note}, đợi`);
    if (now() + EVERY > end) return 'timeout';
    await sleep(EVERY);
  }
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && process.env.VERCEL_ENV === 'production') {
  const { VERCEL_GIT_REPO_OWNER: owner, VERCEL_GIT_REPO_SLUG: repo, VERCEL_GIT_COMMIT_SHA: sha } = process.env;
  if (!owner || !repo || !sha) { console.error('Thiếu thông tin commit từ Vercel nên không biết CI nào để đợi. Không phát hành.'); process.exit(1); }
  const state = await waitFor(`https://api.github.com/repos/${owner}/${repo}/commits/${sha}/check-runs?check_name=${JOB}&filter=latest&per_page=100`);
  console.log(`${JOB} của ${sha.slice(0, 7)}: ${state}`);
  if (state !== 'pass') process.exit(1);
}
