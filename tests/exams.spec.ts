import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { readExams } from '../scripts/exams.mjs';

const SITE = pathToFileURL(path.resolve('docs/index.html')).href;
const exams = await readExams();

async function openExam(page: Page, phase: number) {
  await page.goto(`${SITE}#e${phase}`);
  await expect(page.getByRole('button', { name: 'Bắt đầu làm bài' })).toBeVisible();
}

/** Grades code with the same function the page uses when you submit. */
const grade = (page: Page, phase: number, id: string, code: string) =>
  page.evaluate(
    async ([examPhase, taskId, source]) => {
      const frame = document.createElement('iframe');
      frame.style.height = '500px';
      document.body.append(frame);
      const { task, run } = (window as any).examForTests(examPhase, taskId);
      const outcome = await run(task, source, { includeHidden: true, frame });
      frame.remove();
      return outcome;
    },
    [phase, id, code] as const,
  );

for (const [phase, exam] of Object.entries(exams)) {
  for (const task of exam.tasks) {
    test(`exam ${phase} ${task.id}: the solution gets all points, the starter none`, async ({ page }) => {
      await openExam(page, Number(phase));
      const solved = await grade(page, Number(phase), task.id, task.solution);
      expect(solved.results.filter(({ passed }: any) => !passed)).toEqual([]);
      expect(solved.points).toBe(task.points);

      const starter = await grade(page, Number(phase), task.id, task.starter);
      expect(starter.points, JSON.stringify(starter.results, null, 1)).toBe(0);
      expect((await grade(page, Number(phase), task.id, '')).points).toBe(0);
    });
  }
}

test('an endless loop is stopped and reported', async ({ page }) => {
  await openExam(page, 1);
  const outcome = await grade(page, 1, 'fix-price', 'function parsePrice(text: string) { while (true) {} }');
  expect(outcome.points).toBe(0);
  expect(outcome.results[0].error).toContain('15 s');
  expect(outcome.results).toHaveLength(3);
});

test('take an exam: run code, reload, submit, see the result', async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());
  await openExam(page, 1);
  await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await expect(page.locator('.exam-clock')).toHaveText(/^(90:00|89:\d\d)$/);

  for (const [i, question] of exams[1].questions.entries())
    await page.locator(`input[name="q${i}"][value="${question.answer}"]`).check();
  for (const task of exams[1].tasks.slice(0, 3))
    await page.locator(`[data-task="${task.id}"] textarea`).fill(task.solution);

  const first = page.locator('[data-task="summary"]');
  await first.locator('textarea').press('Control+Enter');
  await expect(first.locator('.exam-output .pass')).toHaveCount(2);

  await page.locator('[data-task="fix-save-all"]').scrollIntoViewIfNeeded();
  const header = await page.locator('header').boundingBox();
  const bar = await page.locator('.exam-bar').boundingBox();
  expect(bar!.y, 'the clock is not hidden by the page header').toBeGreaterThanOrEqual(
    header!.y + header!.height - 1,
  );

  await page.reload();
  await expect(page.locator('input[name="q0"]:checked')).toHaveCount(1);
  await expect(first.locator('textarea')).toHaveValue(exams[1].tasks[0].solution);

  await page.getByRole('button', { name: 'Nộp bài' }).first().click();
  await expect(page.locator('.exam-result')).toContainText('90/100');
  await expect(page.locator('.exam-lesson')).toHaveText([/^L11/]);

  await page.locator('#home').click();
  await expect(page.locator('.phase-card.phase-1')).toContainText('kiểm tra 90/100');
});

test('the exam is submitted when the time is up', async ({ page }) => {
  await page.clock.install();
  await openExam(page, 6);
  await page.getByRole('button', { name: 'Bắt đầu làm bài' }).click();
  await page.clock.runFor('01:30:01');
  await expect(page.locator('.exam-result')).toContainText('0/100', { timeout: 30_000 });
  await expect(page.locator('#exam')).toContainText('Hết giờ');
});
