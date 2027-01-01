// A small, strict YAML subset: nested maps, lists of scalars, inline lists, quoted strings, comments.
// Anything else stops with the file and line number. It never guesses.

export class YamlError extends Error {}

export function parseYaml(text, file = 'yaml') {
  const fail = (line, message) => { throw new YamlError(`${file}:${line}: ${message}`); };
  const lines = [];
  text.replace(/\r\n/g, '\n').split('\n').forEach((raw, index) => {
    const number = index + 1;
    if (/^\s*\t/.test(raw)) fail(number, 'tabs are not allowed for indentation');
    if (raw.trim() === '' || raw.trim().startsWith('#')) return;
    lines.push({ number, indent: raw.length - raw.trimStart().length, text: raw.trim() });
  });

  let position = 0;

  // Reads one scalar or inline list from `source` and rejects anything left behind it except a comment.
  function value(source, number) {
    let i = 0;
    const space = () => { while (source[i] === ' ') i++; };
    function quoted() {
      const quote = source[i++];
      let result = '';
      for (; i < source.length; i++) {
        const c = source[i];
        if (c === quote) {
          if (quote === "'" && source[i + 1] === "'") { result += "'"; i++; continue; }
          i++;
          return result;
        }
        if (c === '\\' && quote === '"') {
          const next = source[++i];
          const escapes = { n: '\n', t: '\t', '"': '"', '\\': '\\' };
          if (!(next in escapes)) fail(number, `unsupported escape \\${next ?? ''}`);
          result += escapes[next];
        } else result += c;
      }
      return fail(number, 'unclosed quote');
    }
    function plain(inList) {
      const start = i;
      while (i < source.length && !(inList && ',]'.includes(source[i])) && !(source[i] === '#' && (i === 0 || source[i - 1] === ' '))) i++;
      const word = source.slice(start, i).trim();
      if (/^[&*!|>{}@`%]/.test(word)) fail(number, `unsupported YAML syntax: ${word}`);
      if (inList && word === '') fail(number, 'empty list item');
      if (word === '' || word === 'null' || word === '~') return null;
      if (word === 'true' || word === 'false') return word === 'true';
      if (/^-?\d+(\.\d+)?$/.test(word)) return Number(word);
      if (!inList && /:\s/.test(word)) fail(number, 'quote a value that contains ": "');
      return word;
    }
    const scalar = (inList) => (source[i] === '"' || source[i] === "'" ? quoted() : plain(inList));

    space();
    let result;
    if (source[i] === '[') {
      result = [];
      i++;
      space();
      while (source[i] !== ']') {
        if (i >= source.length) fail(number, 'unclosed list');
        result.push(scalar(true));
        space();
        if (source[i] === ',') { i++; space(); } else if (source[i] !== ']') fail(number, 'expected , or ] in the list');
      }
      i++;
    } else result = scalar(false);
    space();
    if (i < source.length && source[i] !== '#') fail(number, `unexpected text: ${source.slice(i)}`);
    return result;
  }

  function block(indent) {
    return lines[position].text.startsWith('- ') || lines[position].text === '-' ? list(indent) : map(indent);
  }

  function list(indent) {
    const result = [];
    while (position < lines.length && lines[position].indent === indent && /^-(\s|$)/.test(lines[position].text)) {
      const { text: item, number } = lines[position++];
      const body = item.slice(1).trim();
      if (body === '' || /^[\w.-]+:(\s|$)/.test(body)) fail(number, 'lists may only contain plain values');
      result.push(value(body, number));
    }
    if (position < lines.length && lines[position].indent > indent) fail(lines[position].number, 'unexpected indentation');
    return result;
  }

  function map(indent) {
    const result = {};
    while (position < lines.length && lines[position].indent === indent) {
      const { text: entry, number } = lines[position++];
      const match = /^([\w./-]+):(?:\s+(.*))?$/.exec(entry);
      if (!match) fail(number, `expected "key: value", found: ${entry}`);
      const [, key, rest = ''] = match;
      if (Object.hasOwn(result, key)) fail(number, `duplicate key: ${key}`);
      const next = lines[position];
      if (rest === '' || rest.startsWith('#')) {
        result[key] = next && next.indent > indent ? block(next.indent) : null;
      } else {
        result[key] = value(rest, number);
      }
      if (position < lines.length && lines[position].indent > indent) fail(lines[position].number, 'unexpected indentation');
    }
    return result;
  }

  if (lines.length === 0) return {};
  const result = block(lines[0].indent);
  if (position < lines.length) fail(lines[position].number, 'unexpected indentation');
  return result;
}

/** Splits `---` frontmatter from a Markdown body. */
export function parseFrontmatter(text, file) {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text.replace(/\r\n/g, '\n'));
  if (!match) throw new YamlError(`${file}:1: frontmatter is missing`);
  return { data: parseYaml(match[1], file), body: match[2].replace(/^\n+/, '') };
}
