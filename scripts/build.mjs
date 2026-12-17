// Builds docs/ (index.html + one content file per language) from content/ and web/.
import fs from 'node:fs';
import path from 'node:path';
import { buildExams } from './exams.mjs';
import { LANGUAGES, ROOT, readLessons } from './course.mjs';
import { renderLesson } from './render.mjs';

const OUT = path.join(ROOT, 'docs');
const web = (file) => fs.readFileSync(path.join(ROOT, 'web', file), 'utf8');
/** JSON that is safe inside a <script> element. */
const toScript = (value) => JSON.stringify(value).replaceAll('</', '<\\/');

fs.mkdirSync(OUT, { recursive: true });

/** Lesson index for the page: id -> phase, and title and time per language. */
const index = {};
for (const lang of LANGUAGES) {
  const content = {};
  for (const lesson of readLessons(lang)) {
    content[lesson.id] = renderLesson(lesson, lang);
    index[lesson.id] ??= { phase: lesson.phase, title: {}, time: {} };
    index[lesson.id].title[lang] = lesson.title;
    index[lesson.id].time[lang] = lesson.time;
  }
  fs.writeFileSync(
    path.join(OUT, `content-${lang}.js`),
    `(window.COURSE = window.COURSE || {}).${lang} = ${toScript(content)};\n`,
  );
}

for (const [id, { title }] of Object.entries(index)) {
  const missing = LANGUAGES.filter((lang) => !title[lang]);
  if (missing.length) throw new Error(`${id} is missing in: ${missing.join(', ')}`);
}

const script = ['text.js', 'icons.js', 'app.js'].map(web).join('\n');
// Function replacements: "$" in the files must not be read as a replacement pattern.
const page = web('index.html')
  .replace('/* @style */', () => web('style.css'))
  .replace('/* @script */', () => `const LESSONS = ${toScript(index)};\n${script}`);
fs.writeFileSync(path.join(OUT, 'index.html'), page);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

fs.writeFileSync(path.join(OUT, 'exams.js'), await buildExams({ lessonIds: Object.keys(index) }));

console.log(`Built ${Object.keys(index).length} lessons into docs/`);
