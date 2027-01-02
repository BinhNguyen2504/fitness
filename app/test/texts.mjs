// Đọc mã nguồn để kiểm hai ngôn ngữ (CR-05): mọi khóa của tr(), chữ tiếng Việt nằm ngoài tr(), và tr() gọi ở mức tệp. Dùng trong i18n.test.ts.
import fs from 'node:fs';
import path from 'node:path';
import { parseSync } from 'vite';
const VI = /[À-ɏḀ-ỿ]/; const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(d + '/' + f.name) : /\.tsx?$/.test(f.name) && !f.name.endsWith('.d.ts') ? [d + '/' + f.name] : []));
export function scan(src) { const keys = new Map(), left = []; for (const f of files(src)) { if (/\/(en|i18n)\.ts$/.test(f)) continue; const code = fs.readFileSync(f, 'utf8'), { program } = parseSync(f, code); const line = (p) => code.slice(0, p).split('\n').length, at = (n) => `${path.relative(src, f)}:${line(n.start)}`;
  const walk = (n, inTr, depth) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach((x) => walk(x, inTr, depth)); if (typeof n.type !== 'string') return;
    if (n.type === 'ImportDeclaration' || n.type === 'TSLiteralType' || n.type === 'TSTypeAnnotation') return;
    // Lời trong lỗi ném ra và trong bảng điều khiển chỉ dành cho người viết mã.
    if (n.type === 'NewExpression' && /Error$|^BadFile$/.test(n.callee.name ?? '') || n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'console') return;
    const isFn = /Function/.test(n.type);
    if (n.type === 'CallExpression' && n.callee.name === 'tr') { const a = n.arguments[0]; const all = (x) => (x.type === 'ConditionalExpression' ? [...all(x.consequent), ...all(x.alternate)] : x.type === 'Literal' ? [x.value] : []); for (const k of all(a)) keys.set(k, at(n)); if (!depth) left.push(`${at(n)} tr ở mức tệp`); n.arguments.slice(1).forEach((x) => walk(x, false, depth)); if (!all(a).length) walk(a, false, depth); return; }
    if (n.type === 'TaggedTemplateExpression' && n.tag.name === 'tr') { keys.set(n.quasi.quasis.map((q, k) => (k ? `{${k - 1}}` : '') + q.value.cooked).join(''), at(n)); if (!depth) left.push(`${at(n)} tr ở mức tệp`); n.quasi.expressions.forEach((x) => walk(x, false, depth)); return; }
    if (n.type === 'Literal' && typeof n.value === 'string' && VI.test(n.value)) left.push(`${at(n)} ${n.value}`);
    if (n.type === 'TemplateElement' && VI.test(n.value.cooked ?? '')) left.push(`${at(n)} \`${n.value.cooked}\``);
    // Chữ Việt không dấu, như “Xong”: trong tệp giao diện, chữ viết hoa đầu câu nào cũng phải qua tr().
    if (n.type === 'Literal' && typeof n.value === 'string' && /\/ui\//.test(f) && /^[A-Z][a-z]+( |$)/.test(n.value) && !['Enter', 'English', 'Escape', 'Tab'].includes(n.value)) left.push(`${at(n)} ${n.value}`);
    if (n.type === 'JSXText' && !VI.test(n.value) && /[a-z]{2}/i.test(n.value)) left.push(`${at(n)} <${n.value.trim()}>`);
    if (n.type === 'JSXText' && VI.test(n.value)) left.push(`${at(n)} <${n.value.trim()}>`);
    for (const k of Object.keys(n)) if (k !== 'type' && k !== 'start' && k !== 'end') walk(n[k], inTr, depth + (isFn ? 1 : 0)); };
  walk(program.body, false, 0); } return { keys, left }; }
