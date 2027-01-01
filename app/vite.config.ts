import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { connectedConfig } from './src/auth-config.ts';

// TAP_VERSION chỉ để kiểm thử việc thay bản mới.
const version = process.env.TAP_VERSION ?? (JSON.parse(fs.readFileSync(new URL('package.json', import.meta.url), 'utf8')) as { version: string }).version;

/** Ghi sw.js với danh sách mọi tệp vừa dựng. Mã bản lấy theo nội dung, nên cùng nội dung thì không có bản mới. */
const precache = (): Plugin => {
  let out = 'dist';
  return {
    name: 'tap-precache', apply: 'build',
    configResolved: (c) => { out = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const files = (fs.readdirSync(out, { recursive: true }) as string[]).map((f) => f.split(path.sep).join('/')).filter((f) => fs.statSync(path.join(out, f)).isFile() && f !== 'sw.js').sort();
      const h = createHash('sha256'); for (const f of files) h.update(f).update(fs.readFileSync(path.join(out, f)));
      const code = fs.readFileSync(new URL('src/sw.js', import.meta.url), 'utf8');
      fs.writeFileSync(path.join(out, 'sw.js'), code.replace('__VER__ và __FILES__ được điền', 'Hai giá trị dưới được điền').replace('__VER__', `${version}-${h.digest('hex').slice(0, 8)}`).replace('__FILES__', JSON.stringify(files)));
    },
  };
};

/** Bản kết nối chỉ mở thêm đúng địa chỉ Supabase đã cấu hình. */
const csp = (origin: string): Plugin => ({
  name: 'tap-csp', apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', injectTo: 'head-prepend', attrs: { 'http-equiv': 'Content-Security-Policy', content: `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self' blob:; font-src 'self'; connect-src 'self'${origin ? ' ' + origin : ''}; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'` } }],
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const origin = mode === 'connected' ? connectedConfig(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY).url : '';
  return {
    base: './',
    plugins: [react(), precache(), csp(origin)],
    define: { __VERSION__: JSON.stringify(version) },
    build: { target: 'safari16.4', assetsInlineLimit: 0, chunkSizeWarningLimit: 750, outDir: mode === 'thu' ? 'dist-thu' : 'dist' },
  };
});
