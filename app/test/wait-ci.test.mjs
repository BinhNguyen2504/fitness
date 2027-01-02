import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import { verdict, waitFor } from '../tools/wait-ci.mjs';

const run = (o = {}) => ({ id: 1, name: 'release-check', status: 'completed', conclusion: 'success', app: { slug: 'github-actions' }, ...o });
const reply = (...runs) => ({ ok: true, json: async () => ({ check_runs: runs }) });
/** Chạy với đồng hồ giả. answers: trả lời lần lượt, hết thì lặp lại cái cuối. */
const play = async (...answers) => {
  let t = 0, n = 0; const ask = async () => { const a = answers[Math.min(n++, answers.length - 1)]; if (a instanceof Error) throw a; return a; };
  return { state: await waitFor('x', { ask, sleep: async (ms) => { t += ms; }, now: () => t, say: () => {} }), asked: n, minutes: t / 60_000 };
};

test('G7-7: chỉ release-check của GitHub Actions đã xong và đạt mới cho phát hành', () => {
  assert.equal(verdict([run()]), 'pass');
  assert.equal(verdict([]), 'wait');
  assert.equal(verdict([run({ name: 'check' })]), 'wait', 'job khác đạt thì chưa đủ');
  assert.equal(verdict([run({ app: { slug: 'khac' } })]), 'wait', 'ứng dụng khác đặt cùng tên thì không tin');
  for (const status of ['queued', 'in_progress']) assert.equal(verdict([run({ status, conclusion: null })]), 'wait');
  for (const conclusion of ['failure', 'cancelled', 'skipped', 'timed_out', 'neutral', null]) assert.equal(verdict([run({ conclusion })]), 'fail', String(conclusion));
  assert.equal(verdict([run({ id: 1 }), run({ id: 2, conclusion: 'failure' })]), 'fail', 'lấy lần chạy mới nhất');
  assert.equal(verdict([run({ id: 2, status: 'in_progress', conclusion: null }), run({ id: 1 })]), 'wait');
});

test('G7-7: đợi tới khi có kết quả, lỗi mạng và hết lượt hỏi không bao giờ thành đạt', async () => {
  const limited = { ok: false, status: 403, headers: new Headers({ 'x-ratelimit-remaining': '0' }) };
  assert.deepEqual(await play(reply(), new Error('mất mạng'), limited, reply(run())), { state: 'pass', asked: 4, minutes: 1 });
  assert.equal((await play(reply(), reply(run({ conclusion: 'failure' })))).state, 'fail');
  for (const never of [reply(), limited, new Error('mất mạng'), { ok: true, json: async () => ({}) }]) {
    const r = await play(never); assert.equal(r.state, 'timeout'); assert.ok(r.minutes > 30 && r.minutes <= 35, `dừng sau ${r.minutes} phút, trước hạn 45 phút của Vercel`);
  }
});

test('G7-7: lệnh dựng trên Vercel luôn qua bước đợi CI, thiếu thông tin commit thì hỏng chứ không phát hành', () => {
  const { buildCommand } = JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.match(buildCommand, /^npm run build:(thu|connected) && node tools\/wait-ci\.mjs$/);
  const go = (env) => spawnSync(process.execPath, ['tools/wait-ci.mjs'], { cwd: new URL('..', import.meta.url), env: { PATH: process.env.PATH, ...env } }).status;
  assert.equal(go({ VERCEL_ENV: 'production' }), 1);
  assert.equal(go({}), 0, 'ngoài bản production thì không đợi');
});
