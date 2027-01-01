import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../src/sw.js', import.meta.url), 'utf8');

for (const [name, error, ceiling] of [
  ['network failure', new TypeError('fetch failed'), 60_000],
  ['full storage', new DOMException('storage is full', 'QuotaExceededError'), 1_800_000],
]) {
  test(`precache backs off after ${name} and can be retried immediately`, async (t) => {
    const scope = 'https://tap.example/';
    const page = new EventTarget();
    const listeners = new Map();
    const saved = new Set();
    const downloads = [];
    let failure = error;
    runInNewContext(source, {
      __FILES__: ['index.html', 'exercise.webp'],
      URL, Request,
      caches: {
        open: async () => ({
          keys: async () => [...saved].map((url) => ({ url })),
          add: async ({ url }) => {
            downloads.push(url);
            if (failure && url.endsWith('.webp')) throw failure;
            saved.add(url);
          },
        }),
      },
      self: {
        registration: { scope },
        addEventListener: (type, listener) => listeners.set(type, listener),
        clients: {
          claim: async () => {},
          matchAll: async () => [{ url: scope, postMessage: (data) => page.dispatchEvent(new MessageEvent('message', { data })) }],
        },
      },
    });
    const dispatch = (type, event = {}) => new Promise((resolve) => {
      listeners.get(type)({ ...event, waitUntil: resolve });
    });
    page.register = async () => {
      await dispatch('install');
      return Object.assign(new EventTarget(), { active: { postMessage: (data, ports) => dispatch('message', { data, ports }) } });
    };

    const browserGlobals = {
      navigator: { serviceWorker: page, onLine: true },
      document: { hidden: false },
      addEventListener: () => {},
      MessageChannel: class {
        port1 = {};
        port2 = { postMessage: (data) => this.port1.onmessage({ data }) };
      },
    };
    for (const [key, value] of Object.entries(browserGlobals)) {
      const original = Object.getOwnPropertyDescriptor(globalThis, key);
      Object.defineProperty(globalThis, key, { value, configurable: true });
      t.after(() => original ? Object.defineProperty(globalThis, key, original) : Reflect.deleteProperty(globalThis, key));
    }

    let timer;
    t.mock.method(globalThis, 'setTimeout', (run, delay) => { timer = { run, delay }; });
    t.mock.method(globalThis, 'clearTimeout', () => { timer = undefined; });
    const update = await import(`../src/update.ts?precache=${ceiling}`);
    let received;
    const next = () => new Promise((resolve) => { received = resolve; });
    const initial = next();
    await update.begin((ready) => received(ready), () => {});
    assert.equal(await initial, false);

    let expected = 3000;
    for (let attempt = 0; attempt < 12; attempt++) {
      assert.equal(timer?.delay, expected);
      const result = next();
      timer.run();
      assert.equal(await result, false);
      expected = Math.min(expected * 2, ceiling);
    }
    assert.equal(timer?.delay, ceiling);
    assert.equal(downloads.filter((url) => url.endsWith('index.html')).length, 1);

    failure = null;
    const retried = next();
    await update.look();
    assert.equal(await retried, true);
    assert.equal(timer, undefined);
  });
}
