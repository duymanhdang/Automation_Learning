import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const SITE = pathToFileURL(path.resolve('docs/index.html')).href;

async function chooseLanguage(page: Page, name: 'Tiếng Việt' | 'English') {
  await page.locator('#lang').click();
  await page.getByRole('menuitemradio', { name }).click();
  await expect(page.locator('#lang')).toContainText(name === 'English' ? 'EN' : 'VN');
}

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('starts in Vietnamese with the light theme; theme button is left of language', async ({ page }) => {
  await page.goto(SITE);
  await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'light');
  await expect(page.locator('#lang')).toContainText('VN');
  const theme = await page.locator('#theme').boundingBox();
  const language = await page.locator('#lang').boundingBox();
  expect(theme!.x).toBeLessThan(language!.x);
});

test('remembers theme, language and finished lessons', async ({ page }) => {
  await page.goto(`${SITE}#l14`);
  await page.locator('#theme').click();
  await chooseLanguage(page, 'English');
  await expect(page.locator('.finish')).toHaveText('Mark as finished');
  await page.locator('.finish').click();

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'dark');
  await expect(page.locator('#lang')).toContainText('EN');
  await expect(page.locator('.finish')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#topbar')).toContainText('1/56');
});

test('tabs and the lesson list open lessons', async ({ page }) => {
  await page.goto(SITE);
  await page.locator('#tabs').getByRole('button', { name: 'Playwright' }).click();
  await expect(page.locator('.lesson-head small')).toContainText('L13');
  await page.locator('.side-list').getByRole('button', { name: /L14/ }).click();
  await expect(page.locator('.lesson-head small')).toContainText('L14');
  await page.locator('#home').click();
  await expect(page.locator('.hero')).toBeVisible();
});

test('a quiz answer stays visible after the lesson is marked as finished', async ({ page }) => {
  await page.goto(`${SITE}#l14`);
  const question = page
    .locator('.question')
    .filter({ has: page.locator('.option') })
    .first();
  await question.locator('.option[data-correct="false"]').first().click();
  await expect(question.locator('.option.right')).toHaveCount(1);
  await expect(question.locator('.option.wrong')).toHaveCount(1);

  await page.locator('.finish').click();
  await expect(page.locator('.finish')).toHaveAttribute('aria-pressed', 'true');
  await expect(question.locator('.answer')).toBeVisible();
});

for (const width of [1440, 390]) {
  test(`every lesson renders in both languages at ${width} px`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto(SITE);
    const problems: string[] = [];

    for (const language of ['Tiếng Việt', 'English'] as const) {
      await chooseLanguage(page, language);
      const code = language === 'English' ? 'en' : 'vi';
      const ids = await page.evaluate((lang) => Object.keys((window as any).COURSE[lang]), code);
      expect(ids).toHaveLength(56);
      for (const id of ids) {
        await page.evaluate((hash) => void (location.hash = hash), id.toLowerCase());
        await expect(page.locator('.lesson-head small')).toContainText(id);
        const body = page.locator('#lesson-body');
        const text = (await body.textContent()) ?? '';
        if ((await body.locator('section').count()) === 0) problems.push(`${code} ${id}: empty`);
        if ((await overflow(page)) > 0) problems.push(`${code} ${id}: scrolls sideways`);
        if (/\*\*|```/.test(text.replace(/\/\*\*|\*\*\//g, ''))) problems.push(`${code} ${id}: raw markdown`);
        if (code === 'en' && /[ăđơưạảấầếềệọốộớợụứừ]/i.test(text)) problems.push(`en ${id}: Vietnamese text`);
      }
    }
    expect(problems).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
}

test('roadmap and lesson never scroll sideways', async ({ page }) => {
  await page.goto(SITE);
  for (const width of [360, 600, 768, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [hash, marker] of [
      ['roadmap', '.hero'],
      ['l14', '.lesson-head'],
      ['e2', '.exam-start'],
    ]) {
      await page.evaluate((value) => void (location.hash = value), hash);
      await expect(page.locator(marker)).toBeVisible();
      expect(await overflow(page), `${hash} at ${width} px`).toBeLessThanOrEqual(0);
    }
  }
});
