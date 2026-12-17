// Checks the lessons:
//   1. Both languages have the same lessons, sections, exercises and quiz options.
//   2. Every ts, js and json block parses.
//   3. The code of the exams (starter and solution) passes a strict type check.
//   4. Every "ts run" block passes a strict type check and prints its "// => " lines.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { ROOT, readLessons } from './course.mjs';
import { readExams } from './exams.mjs';

const TMP = path.join(ROOT, '.tmp', String(process.pid)); // own folder, so checks can run side by side
/** Optional: "npm run check -- 2 3" checks only phases 2 and 3 (7 = capstone). */
const phases = process.argv.slice(2).map(Number);
const selected = (lesson) => !phases.length || phases.includes(lesson.phase);
const CODE_BLOCK = /```(json|ts|js)([^\n]*)\n([\s\S]*?)\n```/g;
const errors = [];
const count = { blocks: 0, run: 0 };

const messages = (list) => list.map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' ')).join('; ');
const transpile = (code) =>
  ts.transpileModule(code, {
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  });
const sortedLines = (lines) =>
  lines
    .map((line) => line.trim())
    .sort()
    .join('\n');

/** Lessons show fragments, so a block may also be a function body or the inside of an object. */
function syntaxError(code) {
  const variants = [code, `async function _() {\n${code}\n}`, `const _ = {\n${code}\n}`];
  const results = variants.map((variant) => transpile(variant).diagnostics);
  return results.some((diagnostics) => diagnostics.length === 0) ? '' : messages(results[0]);
}

function typeErrors(code) {
  const file = path.join(TMP, 'block.ts');
  fs.writeFileSync(file, `${code}\nexport {};`);
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: ['node'],
  });
  return messages(ts.getPreEmitDiagnostics(program));
}

function outputError(code) {
  const file = path.join(TMP, 'block.mjs');
  fs.writeFileSync(file, transpile(code).outputText);
  const expected = sortedLines([...code.matchAll(/\/\/ => (.*)$/gm)].map((match) => match[1]));
  try {
    const actual = sortedLines(
      execFileSync(process.execPath, [file], { encoding: 'utf8', cwd: TMP, stdio: 'pipe' })
        .trim()
        .split('\n'),
    );
    return actual === expected ? '' : `expected:\n${expected}\nactual:\n${actual}`;
  } catch (error) {
    return error.stderr || error.message;
  }
}

function checkBlock(where, lang, flags, code) {
  const report = (kind, detail) => detail && errors.push(`${where} ${kind}: ${detail}`);
  count.blocks++;
  if (lang === 'json') {
    try {
      JSON.parse(code);
    } catch (error) {
      report('json', error.message);
    }
    return;
  }
  report('syntax', syntaxError(code));
  if (flags.trim().split(/\s+/).includes('run')) {
    count.run++;
    report('types', typeErrors(code));
    report('output', outputError(code));
  }
}

/** What must be equal in both languages. */
const shape = (lesson) =>
  lesson.sections
    .map(({ name, text }) => {
      const markers =
        name === 'quiz' ? text.match(/^(Q:|[-*] )/gm) : text.match(/^(\[[BIA]\]|\?\?|```\w*|### )/gm);
      return `${name}(${(markers ?? []).map((m) => m.trim()).join(' ')})`;
    })
    .join('\n');

fs.mkdirSync(TMP, { recursive: true });
const vi = readLessons('vi').filter(selected);
const en = readLessons('en').filter(selected);

if (vi.map((l) => l.id).join() !== en.map((l) => l.id).join())
  errors.push('vi and en do not have the same lessons');
for (const lesson of vi) {
  const other = en.find((l) => l.id === lesson.id);
  if (other && shape(lesson) !== shape(other)) {
    errors.push(`${lesson.id} structure differs\nvi:\n${shape(lesson)}\nen:\n${shape(other)}`);
  }
}
for (const [lang, lessons] of Object.entries({ vi, en })) {
  for (const { id, sections } of lessons) {
    for (const { name, text } of sections) {
      for (const [, codeLang, flags, code] of text.matchAll(CODE_BLOCK)) {
        checkBlock(`${lang} ${id} @${name}`, codeLang, flags, code);
      }
    }
  }
}
for (const [phase, { tasks }] of Object.entries(await readExams())) {
  if (phases.length && !phases.includes(Number(phase))) continue;
  for (const { id, language, starter, solution } of tasks) {
    if (language === 'yaml') continue;
    const sources = starter.includes('<<<<<<<') ? { solution } : { starter, solution };
    for (const [name, code] of Object.entries(sources)) {
      const problem = typeErrors(code);
      if (problem) errors.push(`exam ${phase} ${id} ${name}: ${problem}`);
    }
  }
}
fs.rmSync(TMP, { recursive: true, force: true });

if (errors.length) {
  console.error(errors.join('\n\n'));
  console.error(`\n${errors.length} problem(s) found`);
  process.exit(1);
}
console.log(
  `OK: ${vi.length} lessons x 2 languages, ${count.blocks} code blocks, ${count.run} of them executed`,
);
