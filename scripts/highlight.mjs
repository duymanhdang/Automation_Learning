// Small syntax highlighter. Runs at build time, so the page needs no library.
const KEYWORDS = new Set(
  (
    'import export from const let var function return if else for of in new class extends implements interface ' +
    'type async await try catch finally throw switch case default private readonly public static get this null ' +
    'undefined true false typeof keyof as instanceof void while break continue super delete unknown any string ' +
    'number boolean never'
  ).split(' '),
);

const part = (name, regex) => `(?<${name}>${regex.source})`;
const grammar = (parts, flags) =>
  new RegExp(
    Object.entries(parts)
      .map(([name, regex]) => part(name, regex))
      .join('|'),
    flags,
  );

const SCRIPT = grammar(
  {
    comment: /\/\/[^\n]*|\/\*.*?\*\//,
    regex: /(?<=[(,=:\s[])\/(?![/*\s])(?:\\.|\[(?:\\.|[^\]\n])*\]|[^/\\\n[])+\/[gimsuy]*/,
    string: /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/,
    number: /\b\d[\d_.]*\b/,
    call: /\b[A-Za-z_$][\w$]*(?=\()/,
    word: /\b[A-Za-z_$][\w$]*\b/,
  },
  'gs',
);
const SHELL = grammar({ comment: /(?:(?<=\s)|^)#[^\n]*/, string: /'[^'\n]*'|"[^"\n]*"/ }, 'gm');
const MARKUP = grammar({ comment: /<!--.*?-->/, string: /"[^"\n]*"/, keyword: /<\/?[a-zA-Z][\w-]*/ }, 'gs');
const GRAMMARS = { ts: SCRIPT, js: SCRIPT, json: SCRIPT, bash: SHELL, yaml: SHELL, html: MARKUP };

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' };
export const escapeHtml = (text) => text.replace(/[&<>"']/g, (char) => ENTITIES[char]);

function tokenClass(group, text) {
  if (group !== 'word' && group !== 'call') return group;
  if (KEYWORDS.has(text)) return 'keyword';
  if (group === 'call') return 'call';
  return /^[A-Z]/.test(text) ? 'type' : '';
}

/** Returns HTML for a code block; unknown languages are only escaped. */
export function highlight(code, lang) {
  const regex = GRAMMARS[lang];
  if (!regex) return escapeHtml(code);
  let html = '';
  let end = 0;
  for (const match of code.matchAll(regex)) {
    const text = match[0];
    const group = Object.keys(match.groups).find((name) => match.groups[name] !== undefined);
    const name = tokenClass(group, text);
    html += escapeHtml(code.slice(end, match.index));
    html += name ? `<i class="tok-${name}">${escapeHtml(text)}</i>` : escapeHtml(text);
    end = match.index + text.length;
  }
  return html + escapeHtml(code.slice(end));
}
