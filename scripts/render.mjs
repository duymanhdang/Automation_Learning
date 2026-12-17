// Turns the text of one lesson section into HTML.
import { escapeHtml, highlight } from './highlight.mjs';

export const LABELS = {
  vi: {
    bad: 'Nên tránh',
    good: 'Nên dùng',
    B: 'Cơ bản',
    I: 'Trung bình',
    A: 'Nâng cao',
    hint: 'Gợi ý',
    show: 'Xem đáp án',
    goal: 'Mục tiêu',
    theory: 'Lý thuyết',
    code: 'Cú pháp và ví dụ',
    practice: 'Thực hành',
    quiz: 'Kiểm tra kiến thức',
    real: 'Ứng dụng thực tế',
    summary: 'Tổng kết',
    more: 'Đọc thêm',
    project: 'Nội dung công việc',
    gate: 'Điều kiện qua chặng',
  },
  en: {
    bad: 'Avoid',
    good: 'Prefer',
    B: 'Basic',
    I: 'Intermediate',
    A: 'Advanced',
    hint: 'Hint',
    show: 'Show answer',
    goal: 'Objectives',
    theory: 'Theory',
    code: 'Syntax and examples',
    practice: 'Practice',
    quiz: 'Knowledge check',
    real: 'Real-world use',
    summary: 'Summary',
    more: 'Further reading',
    project: 'What to do',
    gate: 'Gate criteria',
  },
};
const LANGUAGE_NAMES = {
  ts: 'TypeScript',
  js: 'JavaScript',
  json: 'JSON',
  bash: 'Terminal',
  yaml: 'YAML',
  html: 'HTML',
};

const LIST_ITEM = /^(- |\d+\. )/;
const BLOCK_START = /^(```|### |\||- |\d+\. )/;

/** Inline markdown: `code`, **bold**, *italic*, [link](https://...). */
export function inline(text) {
  const codes = [];
  const withoutCode = text.replace(/`([^`]+)`/g, (_, code) => `\0${codes.push(escapeHtml(code)) - 1}\0`);
  return withoutCode
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(?<![\p{L}\p{N}_*])\*([^*\n]+?)\*(?![\p{L}\p{N}_*])/gu, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\0(\d+)\0/g, (_, i) => `<code>${codes[i]}</code>`);
}

function codeBlock(info, code, labels) {
  const [lang = 'text', ...flags] = info.trim().split(/\s+/);
  const flag = ['bad', 'good'].find((name) => flags.includes(name)) ?? '';
  const caption = flag ? labels[flag] : (LANGUAGE_NAMES[lang] ?? 'Text');
  return (
    `<figure class="code ${flag}"><figcaption><span>${caption}</span><button class="copy">Copy</button></figcaption>` +
    `<pre tabindex="0"><code>${highlight(code, lang)}</code></pre></figure>`
  );
}

function table(rows) {
  const cells = (row) =>
    row
      .trim()
      .slice(1, -1)
      .split(/(?<!\\)\|/)
      .map((cell) => inline(cell.trim().replaceAll('\\|', '|')));
  const line = (row, tag) =>
    `<tr>${cells(row)
      .map((cell) => `<${tag}>${cell}</${tag}>`)
      .join('')}</tr>`;
  const [head, , ...body] = rows; // the second row is the |---| separator
  return (
    `<div class="table-scroll"><table><thead>${line(head, 'th')}</thead>` +
    `<tbody>${body.map((row) => line(row, 'td')).join('')}</tbody></table></div>`
  );
}

/** Block markdown: code, ### headings, tables, lists and paragraphs. */
export function markdown(text, labels) {
  const lines = text.split('\n');
  const html = [];
  let i = 0;
  const takeWhile = (test) => {
    const start = i;
    while (i < lines.length && test(lines[i])) i++;
    return lines.slice(start, i);
  };

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
    } else if (line.startsWith('```')) {
      i++;
      const code = takeWhile((l) => !l.startsWith('```'));
      i++;
      html.push(codeBlock(line.slice(3), code.join('\n'), labels));
    } else if (line.startsWith('### ')) {
      i++;
      html.push(`<h4>${inline(line.slice(4))}</h4>`);
    } else if (line.startsWith('|')) {
      html.push(table(takeWhile((l) => l.startsWith('|'))));
    } else if (LIST_ITEM.test(line)) {
      const tag = line.startsWith('- ') ? 'ul' : 'ol';
      const items = takeWhile((l) => LIST_ITEM.test(l)).map(
        (l) => `<li>${inline(l.replace(LIST_ITEM, ''))}</li>`,
      );
      html.push(`<${tag}>${items.join('')}</${tag}>`);
    } else {
      html.push(`<p>${inline(takeWhile((l) => l.trim() && !BLOCK_START.test(l)).join(' '))}</p>`);
    }
  }
  return html.join('');
}

/** "[B] task" with optional "?? hint" lines. Levels: B, I, A. */
function practice(text, labels) {
  return text
    .split(/\n(?=\[[BIA]\] )/)
    .map((block) => {
      const [task, ...hints] = block.slice(4).split('\n?? ');
      const details = hints.map(
        (h) => `<details><summary>${labels.hint}</summary>${markdown(h, labels)}</details>`,
      );
      const level = block[1];
      return `<div class="exercise level-${level}"><span class="level">${labels[level]}</span>${markdown(task, labels)}${details.join('')}</div>`;
    })
    .join('');
}

/** "Q: question", options "- wrong" / "* right" (none = open question), then "> explanation". */
function quiz(text, labels) {
  return text
    .split(/(?:^|\n)Q: /)
    .slice(1)
    .map((block) => {
      const [question, ...rest] = block.split('\n');
      const answer = inline(
        rest
          .filter((l) => l.startsWith('> '))
          .map((l) => l.slice(2))
          .join(' '),
      );
      const options = rest.filter((l) => /^[-*] /.test(l));
      const body = options.length
        ? `<div class="options">${options.map((o) => `<button class="option" data-correct="${o[0] === '*'}">${inline(o.slice(2))}</button>`).join('')}</div>` +
          `<div class="answer" role="status" hidden>${answer}</div>`
        : `<details><summary>${labels.show}</summary><p>${answer}</p></details>`;
      return `<div class="question"><p class="question-text">${inline(question)}</p>${body}</div>`;
    })
    .join('');
}

const RENDERERS = { practice, quiz };

/** @param {import('./course.mjs').Lesson} lesson */
export function renderLesson(lesson, lang) {
  const labels = LABELS[lang];
  return lesson.sections
    .map(({ name, text }) => {
      const body = (RENDERERS[name] ?? markdown)(text, labels);
      return `<section class="sec-${name}" data-title="${labels[name]}"><h3>${labels[name]}</h3>${body}</section>`;
    })
    .join('');
}
