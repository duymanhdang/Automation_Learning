// Reads content/<lang>/*.md and splits it into lessons and sections. Shared by build and check.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const LANGUAGES = ['vi', 'en'];
/** File order = phase order. The capstone is phase 7. */
export const PHASE_FILES = ['phase-1', 'phase-2', 'phase-3', 'phase-4', 'phase-5', 'phase-6', 'capstone'];
export const SECTIONS = [
  'goal',
  'theory',
  'code',
  'practice',
  'quiz',
  'real',
  'summary',
  'more',
  'project',
  'gate',
];

const LESSON_HEADING = /^# ([LGC]\d+) \| ([^|]+) \| ([^|]+)$/;

/**
 * @typedef {{ name: string, text: string }} Section
 * @typedef {{ id: string, phase: number, title: string, time: string, sections: Section[] }} Lesson
 */

/** @returns {Lesson[]} all lessons of one language, in reading order */
export function readLessons(lang) {
  return PHASE_FILES.flatMap((name, i) => {
    const file = path.join(ROOT, 'content', lang, `${name}.md`);
    return parseLessons(fs.readFileSync(file, 'utf8'), i + 1, `content/${lang}/${name}.md`);
  });
}

/** @returns {Lesson[]} */
export function parseLessons(markdown, phase, file) {
  const lessons = [];
  let lines = null; // lines of the current section
  let fenceStart = 0; // line number of an open ``` block, 0 when outside

  markdown.split(/\r?\n/).forEach((line, index) => {
    const fail = (message) => {
      throw new Error(`${file}:${index + 1} ${message}`);
    };
    if (line.startsWith('```')) fenceStart = fenceStart ? 0 : index + 1;

    const insideCode = fenceStart > 0;
    if (!insideCode && line.startsWith('# ')) {
      const heading = LESSON_HEADING.exec(line);
      if (!heading) fail('lesson heading must look like "# L01 | Title | 3 hours"');
      const [, id, title, time] = heading.map((part) => part.trim());
      lessons.push({ id, phase, title, time, sections: [] });
      lines = null;
      return;
    }
    if (!insideCode && line.startsWith('@')) {
      const name = line.slice(1).trim();
      if (!SECTIONS.includes(name)) fail(`unknown section "${line}". Use one of: ${SECTIONS.join(', ')}`);
      if (!lessons.length) fail('section before the first lesson heading');
      lines = [];
      lessons.at(-1).sections.push({ name, lines });
      return;
    }
    if (lines) lines.push(line);
    else if (line.trim()) fail('text outside a section');
  });

  if (fenceStart) throw new Error(`${file}:${fenceStart} code block is never closed`);
  return lessons.map((lesson) => ({
    ...lesson,
    sections: lesson.sections.map(({ name, lines }) => ({ name, text: lines.join('\n').trim() })),
  }));
}
