// Builds docs/exams.js: exam questions and tasks, the worker that runs code, and the exam pages.
// Model solutions stay out of the built file; only the tests of this repository use them.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { ROOT } from './course.mjs';

const EXAM_PHASES = [1, 2, 3, 4, 5, 6];
const web = (file) => fs.readFileSync(path.join(ROOT, 'web/exam', file), 'utf8');

/** Returns { 1: exam, … }. */
export async function readExams() {
  const exams = {};
  for (const phase of EXAM_PHASES) {
    const url = pathToFileURL(path.join(ROOT, `exams/phase-${phase}.mjs`)).href;
    exams[phase] = (await import(url)).default;
  }
  return exams;
}

function assertValid(phase, { questions, tasks }, lessonIds) {
  const problem = (text) => {
    throw new Error(`Exam ${phase}: ${text}`);
  };
  const sum = (type) => tasks.filter((t) => t.type === type).reduce((total, { points }) => total + points, 0);
  if (questions.length !== 10) problem('needs 10 questions');
  if (sum('code') !== 50 || sum('bug') !== 20) problem('tasks must give 50 (code) and 20 (bug) points');
  for (const { lesson } of [...questions, ...tasks])
    if (!lessonIds.includes(lesson)) problem(`no lesson ${lesson}`);
  for (const { answer, options, text } of questions)
    if (!options[answer]) problem(`no answer for "${text.en}"`);
}

/** Check functions travel as text: the worker turns them back into functions. */
const toSource = (run) => (run === 'tests' ? run : functionSource(run));
/** A method "async run({ a }) {…}" is not valid on its own, so it becomes "async function run({ a }) {…}". */
const functionSource = (fn) =>
  String(fn).replace(/^(async )?run\(/, (_, isAsync) => `${isAsync ?? ''}function run(`);

const publicTask = ({ solution: _solution, ...task }) => ({
  ...task,
  checks: task.checks.map((check) => ({ ...check, run: toSource(check.run) })),
});

async function libraries() {
  const result = await build({
    stdin: {
      contents: "export { transform } from 'sucrase'; export { load } from 'js-yaml';",
      resolveDir: ROOT,
    },
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    globalName: 'Vendor',
    legalComments: 'inline',
  });
  return result.outputFiles[0].text;
}

export async function buildExams({ lessonIds }) {
  const exams = await readExams();
  for (const [phase, exam] of Object.entries(exams)) {
    assertValid(phase, exam, lessonIds);
    exam.tasks = exam.tasks.map(publicTask);
  }
  const worker = `${await libraries()}\n${web('worker.js')}`;
  const page = ['text.js', 'shop-app.js', 'runner.js', 'page.js'].map(web).join('\n');
  return `{\nconst EXAMS = ${JSON.stringify(exams)};\nconst EXAM_WORKER = ${JSON.stringify(worker)};\n${page}\n}\n`;
}
