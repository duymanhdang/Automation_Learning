// Exam of phase 6. The format is described in README.md ("Exams").
export default {
  minutes: 90,
  questions: [
    {
      lesson: 'L40',
      text: {
        vi: 'Phụ thuộc nào vi phạm kiến trúc phân tầng (tests → flows → pages → core)?',
        en: 'Which dependency breaks the layers (tests → flows → pages → core)?',
      },
      options: [
        { vi: 'Test import một flow', en: 'A test imports a flow' },
        { vi: 'Page object import một file test', en: 'A page object imports a test file' },
        { vi: 'Flow import page object', en: 'A flow imports a page object' },
      ],
      answer: 1,
      why: {
        vi: 'Phụ thuộc chỉ đi xuống. Tầng dưới biết tầng trên thì không dùng lại được.',
        en: 'Dependencies only go down. A lower layer that knows a higher one cannot be reused.',
      },
    },
    {
      lesson: 'L40',
      text: {
        vi: 'YAGNI khuyên gì?',
        en: 'What does YAGNI tell you?',
      },
      options: [
        { vi: 'Chưa cần thì chưa xây', en: 'Do not build it before you need it' },
        { vi: 'Luôn viết sẵn cho mọi tình huống', en: 'Always prepare for every situation' },
        { vi: 'Không bao giờ viết lại code', en: 'Never rewrite code' },
      ],
      answer: 0,
      why: {
        vi: 'Phần tổng quát viết sớm thường sai, vì bạn chưa biết nhu cầu thật.',
        en: 'A general solution written too early is usually wrong, because you do not know the real need yet.',
      },
    },
    {
      lesson: 'L41',
      text: {
        vi: 'Nhận xét review nào hữu ích nhất?',
        en: 'Which review comment is the most useful?',
      },
      options: [
        { vi: '"Code này xấu quá"', en: '"This code is ugly"' },
        {
          vi: '"Dòng 14 thiếu await nên test có thể pass sai. Thêm await nhé?"',
          en: '"Line 14 has no await, so the test can pass by mistake. Could you add it?"',
        },
        { vi: '"OK" dù chưa đọc', en: '"OK" without reading it' },
      ],
      answer: 1,
      why: {
        vi: 'Nêu chỗ, hậu quả và đề xuất. Nhận xét về code, không về người.',
        en: 'It names the place, the effect and a suggestion. It is about the code, not the person.',
      },
    },
    {
      lesson: 'L41',
      text: {
        vi: 'Công cụ nào bắt được lời gọi Playwright thiếu `await` mà không cần chạy test?',
        en: 'Which tool finds a Playwright call without `await` without running the tests?',
      },
      options: [
        'Prettier',
        {
          vi: 'ESLint với quy tắc `no-floating-promises`',
          en: 'ESLint with the rule `no-floating-promises`',
        },
        'npm audit',
      ],
      answer: 1,
      why: {
        vi: 'Prettier chỉ lo định dạng. Quy tắc này của typescript-eslint tìm Promise không ai chờ.',
        en: 'Prettier only formats. This typescript-eslint rule finds promises that nobody waits for.',
      },
    },
    {
      lesson: 'L42',
      text: {
        vi: 'Nhánh của bạn đã được người khác dùng chung. Lệnh nào nên tránh?',
        en: 'Other people also use your branch. Which command should you avoid?',
      },
      options: ['`git merge main`', '`git push --force`', '`git fetch`'],
      answer: 1,
      why: {
        vi: 'Ghi đè lịch sử chung có thể xoá commit của người khác.',
        en: 'Overwriting shared history can delete the commits of other people.',
      },
    },
    {
      lesson: 'L43',
      text: {
        vi: 'Vì sao đặt kiểm tra kiểu và lint trước test trong pipeline?',
        en: 'Why do type checks and lint run before the tests in a pipeline?',
      },
      options: [
        {
          vi: 'Vì chúng nhanh, lỗi đơn giản được báo sớm',
          en: 'They are fast, so simple mistakes are reported early',
        },
        { vi: 'Vì test không chạy được nếu thiếu lint', en: 'Tests cannot run without lint' },
        { vi: 'Để pipeline có nhiều bước', en: 'So that the pipeline has more steps' },
      ],
      answer: 0,
      why: {
        vi: 'Không nên chờ 30 phút test để biết một lỗi gõ nhầm.',
        en: 'Nobody should wait 30 minutes of tests to learn about a typing mistake.',
      },
    },
    {
      lesson: 'L43',
      text: {
        vi: 'Trong GitLab, biến Protected bị rỗng khi chạy trên nhánh thường. Vì sao?',
        en: 'In GitLab, a Protected variable is empty on a normal branch. Why?',
      },
      options: [
        { vi: 'GitLab bị lỗi', en: 'GitLab has a bug' },
        {
          vi: 'Biến Protected chỉ có trên nhánh hoặc tag được bảo vệ',
          en: 'Protected variables exist only on protected branches and tags',
        },
        { vi: 'Phải đặt tên biến bằng chữ thường', en: 'The name must be in lower case' },
      ],
      answer: 1,
      why: {
        vi: 'Đó là cơ chế bảo vệ: code chưa review trên nhánh thường không đọc được secret.',
        en: 'It is a protection: code on a normal branch that nobody reviewed cannot read the secret.',
      },
    },
    {
      lesson: 'L44',
      text: {
        vi: 'Trong GitHub Actions, test fail và không có report. Nguyên nhân thường gặp?',
        en: 'In GitHub Actions a test failed and there is no report. What is a common cause?',
      },
      options: [
        {
          vi: 'Bước upload không có `if`, nên bị bỏ qua khi bước trước lỗi',
          en: 'The upload step has no `if`, so it is skipped after a failed step',
        },
        { vi: 'GitHub không lưu được HTML', en: 'GitHub cannot store HTML' },
        { vi: 'Phải chạy với 1 worker', en: 'You must run with 1 worker' },
      ],
      answer: 0,
      why: {
        vi: 'Dùng `if: ${{ !cancelled() }}` để bước đó chạy cả khi test fail.',
        en: 'Use `if: ${{ !cancelled() }}` so that the step also runs when tests fail.',
      },
    },
    {
      lesson: 'L44',
      text: {
        vi: 'Hai job trong một workflow GitHub Actions không khai báo `needs`. Chúng chạy thế nào?',
        en: 'Two jobs in a GitHub Actions workflow have no `needs`. How do they run?',
      },
      options: [
        { vi: 'Lần lượt theo thứ tự trong file', en: 'One after the other, in the order of the file' },
        { vi: 'Song song, mỗi job một máy mới', en: 'In parallel, each on a new machine' },
        { vi: 'Song song trên cùng một máy', en: 'In parallel on the same machine' },
      ],
      answer: 1,
      why: {
        vi: 'Vì vậy file của job này không có sẵn ở job kia; phải chuyển qua artifact.',
        en: 'So the files of one job are not there in the other; pass them through an artifact.',
      },
    },
    {
      lesson: 'L45',
      text: {
        vi: 'Chia bộ test thành 4 shard thì một số test bắt đầu fail. Nghi ngờ gì trước?',
        en: 'After you split the suite into 4 shards, some tests start to fail. What do you suspect first?',
      },
      options: [
        {
          vi: 'Các test phụ thuộc nhau hoặc dùng chung dữ liệu',
          en: 'Tests depend on each other or share data',
        },
        { vi: 'Playwright không hỗ trợ shard', en: 'Playwright does not support shards' },
        { vi: 'Cần thêm retries', en: 'You need more retries' },
      ],
      answer: 0,
      why: {
        vi: 'Chia shard đổi thứ tự và chạy đồng thời, nên làm lộ các phụ thuộc ẩn.',
        en: 'Shards change the order and run at the same time, so hidden dependencies appear.',
      },
    },
  ],
  tasks: [
    {
      id: 'gitlab-ci',
      type: 'code',
      points: 25,
      lesson: 'L43',
      language: 'yaml',
      title: { vi: 'Viết .gitlab-ci.yml', en: 'Write .gitlab-ci.yml' },
      text: {
        vi: 'Viết pipeline GitLab:\n• Hai stage theo thứ tự: `check`, rồi `test`.\n• Job `typecheck` ở stage `check`, chạy `npx tsc --noEmit`.\n• Job `smoke` ở stage `test`, chạy Playwright với `--grep @smoke`.\n• Job `regression` ở stage `test`, chạy toàn bộ test, chỉ khi pipeline chạy theo lịch.\n• Cả `smoke` và `regression` giữ thư mục `playwright-report/`, kể cả khi test fail.\n• Cài thư viện bằng `npm ci` trước mọi job.',
        en: 'Write a GitLab pipeline:\n• Two stages in this order: `check`, then `test`.\n• Job `typecheck` in stage `check` runs `npx tsc --noEmit`.\n• Job `smoke` in stage `test` runs Playwright with `--grep @smoke`.\n• Job `regression` in stage `test` runs all tests, only when the pipeline is started by a schedule.\n• Both `smoke` and `regression` keep the folder `playwright-report/`, also when tests fail.\n• Install the packages with `npm ci` before every job.',
      },
      starter: `stages: []

default:
  image: mcr.microsoft.com/playwright:v1.66.0-noble
`,
      solution: `stages: [check, test]

default:
  image: mcr.microsoft.com/playwright:v1.66.0-noble
  before_script:
    - npm ci

typecheck:
  stage: check
  script:
    - npx tsc --noEmit

smoke:
  stage: test
  script:
    - npx playwright test --grep @smoke
  artifacts:
    when: always
    paths: [playwright-report/]

regression:
  stage: test
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - npx playwright test
  artifacts:
    when: always
    paths: [playwright-report/]
`,
      checks: [
        {
          name: { vi: 'Đúng stage và job `typecheck`', en: 'Correct stages and job `typecheck`' },
          run({ yaml }, { expect }) {
            expect(yaml.stages, 'stages').toEqual(['check', 'test']);
            expect(yaml.typecheck?.stage, 'typecheck.stage').toBe('check');
            expect(String(yaml.typecheck?.script), 'typecheck.script').toContain('tsc --noEmit');
          },
        },
        {
          name: { vi: 'Job `smoke`', en: 'Job `smoke`' },
          run({ yaml }, { expect }) {
            expect(yaml.smoke?.stage, 'smoke.stage').toBe('test');
            expect(String(yaml.smoke?.script), 'smoke.script').toMatch(
              /playwright test.*--grep[ =]["']?@smoke/,
            );
          },
        },
        {
          name: { vi: '`regression` chỉ chạy theo lịch', en: '`regression` runs on a schedule only' },
          hidden: true,
          run({ yaml }, { expect }) {
            expect(yaml.regression?.stage, 'regression.stage').toBe('test');
            expect(String(yaml.regression?.script), 'regression.script').toContain('playwright test');
            expect(String(yaml.regression?.script), 'regression.script').not.toContain('@smoke');
            const rules = JSON.stringify(yaml.regression?.rules ?? yaml.regression?.only ?? '');
            expect(rules, 'regression.rules').toContain('schedule');
          },
        },
        {
          name: { vi: 'Giữ report cả khi test fail', en: 'Keeps the report when tests fail' },
          hidden: true,
          run({ yaml }, { expect }) {
            for (const name of ['smoke', 'regression']) {
              const artifacts = yaml[name]?.artifacts ?? yaml.default?.artifacts;
              expect(artifacts?.when, `${name}: artifacts.when`).toBe('always');
              expect(String(artifacts?.paths), `${name}: artifacts.paths`).toContain('playwright-report');
            }
          },
        },
        {
          name: { vi: '`npm ci` chạy trước mọi job', en: '`npm ci` runs before every job' },
          hidden: true,
          run({ yaml }, { expect }) {
            const shared = yaml.default?.before_script ?? yaml.before_script;
            for (const name of ['typecheck', 'smoke', 'regression']) {
              const commands = [yaml[name]?.before_script ?? shared, yaml[name]?.script].flat().join('\n');
              expect(commands, name).toContain('npm ci');
            }
          },
        },
      ],
    },
    {
      id: 'layers',
      type: 'code',
      points: 25,
      lesson: 'L40',
      exports: ['layerViolations'],
      title: { vi: 'Viết công cụ kiểm tra phân tầng', en: 'Write a layer checker' },
      text: {
        vi: 'Viết `layerViolations(files)`. Các tầng từ trên xuống: `tests`, `flows`, `pages`, `core`. Tầng là thư mục đầu tiên trong đường dẫn. Một file chỉ được import cùng tầng hoặc tầng thấp hơn.\nTrả về các vi phạm dạng `pages/CartPage.ts -> flows/checkout.ts`, theo đúng thứ tự gặp. Bỏ qua import tới nơi không thuộc bốn tầng này (ví dụ thư viện).',
        en: 'Write `layerViolations(files)`. The layers from top to bottom: `tests`, `flows`, `pages`, `core`. The layer is the first folder of a path. A file may import only from its own layer or from a lower one.\nReturn the violations as `pages/CartPage.ts -> flows/checkout.ts`, in the order you meet them. Ignore imports from places outside these four layers (for example libraries).',
      },
      starter: `interface SourceFile {
  path: string; // 'pages/CartPage.ts'
  imports: string[]; // ['core/wait.ts', '@playwright/test']
}

function layerViolations(files: SourceFile[]): string[] {
  throw new Error('not written yet');
}
`,
      solution: `interface SourceFile {
  path: string; // 'pages/CartPage.ts'
  imports: string[]; // ['core/wait.ts', '@playwright/test']
}

const LAYERS = ['tests', 'flows', 'pages', 'core'];
const levelOf = (path: string) => LAYERS.indexOf(path.split('/')[0]);

function layerViolations(files: SourceFile[]): string[] {
  return files.flatMap(({ path, imports }) =>
    imports
      .filter((target) => levelOf(target) !== -1 && levelOf(target) < levelOf(path))
      .map((target) => \`\${path} -> \${target}\`),
  );
}
`,
      checks: [
        {
          name: { vi: 'Tìm ra import đi ngược lên', en: 'Finds an import that goes up' },
          run({ layerViolations }, { expect }) {
            const files = [{ path: 'pages/CartPage.ts', imports: ['core/wait.ts', 'flows/checkout.ts'] }];
            expect(layerViolations(files)).toEqual(['pages/CartPage.ts -> flows/checkout.ts']);
          },
        },
        {
          name: {
            vi: 'Không báo nhầm khi đi xuống hoặc cùng tầng',
            en: 'No false alarm for lower layers or the same layer',
          },
          run({ layerViolations }, { expect }) {
            const files = [
              { path: 'tests/cart.spec.ts', imports: ['flows/checkout.ts', 'core/wait.ts'] },
              { path: 'pages/CartPage.ts', imports: ['pages/Menu.ts'] },
            ];
            expect(layerViolations(files)).toEqual([]);
          },
        },
        {
          name: {
            vi: 'Bỏ qua thư viện và file ngoài các tầng',
            en: 'Ignores libraries and files outside the layers',
          },
          hidden: true,
          run({ layerViolations }, { expect }) {
            const files = [
              { path: 'core/wait.ts', imports: ['@playwright/test', 'node:fs', 'testsupport/x.ts'] },
              { path: 'scripts/report.ts', imports: ['tests/cart.spec.ts'] },
            ];
            expect(layerViolations(files)).toEqual([]);
          },
        },
        {
          name: { vi: 'Giữ đúng thứ tự khi có nhiều vi phạm', en: 'Keeps the order of several violations' },
          hidden: true,
          run({ layerViolations }, { expect }) {
            const files = [
              { path: 'core/api.ts', imports: ['tests/a.spec.ts', 'pages/CartPage.ts'] },
              { path: 'flows/pay.ts', imports: ['tests/b.spec.ts'] },
            ];
            expect(layerViolations(files)).toEqual([
              'core/api.ts -> tests/a.spec.ts',
              'core/api.ts -> pages/CartPage.ts',
              'flows/pay.ts -> tests/b.spec.ts',
            ]);
          },
        },
      ],
    },
    {
      id: 'fix-conflict',
      type: 'bug',
      points: 10,
      lesson: 'L42',
      exports: ['testConfig'],
      title: { vi: 'Giải quyết xung đột Git', en: 'Resolve a Git conflict' },
      text: {
        vi: 'Bạn tăng `timeout` lên 60000 và thêm `trace`. Trên `main`, đồng nghiệp đổi `retries` thành 2 và thêm `video`. Hãy giải quyết xung đột để giữ ý định của cả hai người, và xoá hết dấu xung đột.',
        en: 'You raised `timeout` to 60000 and added `trace`. On `main`, a colleague changed `retries` to 2 and added `video`. Resolve the conflict so that both intentions are kept, and remove all conflict markers.',
      },
      starter: `const testConfig = {
  testDir: './tests',
<<<<<<< HEAD
  timeout: 60000,
  retries: 0,
  trace: 'on-first-retry',
=======
  timeout: 30000,
  retries: 2,
  video: 'retain-on-failure',
>>>>>>> main
};
`,
      solution: `const testConfig = {
  testDir: './tests',
  timeout: 60000,
  retries: 2,
  trace: 'on-first-retry',
  video: 'retain-on-failure',
};
`,
      checks: [
        {
          name: { vi: 'Giữ thay đổi của bạn', en: 'Your changes are kept' },
          run({ testConfig }, { expect }) {
            expect(testConfig).toMatchObject({ testDir: './tests', timeout: 60000, trace: 'on-first-retry' });
          },
        },
        {
          name: { vi: 'Giữ thay đổi của đồng nghiệp', en: 'The changes of your colleague are kept' },
          hidden: true,
          run({ testConfig }, { expect }) {
            expect(testConfig).toMatchObject({ retries: 2, video: 'retain-on-failure' });
          },
        },
      ],
    },
    {
      id: 'fix-workflow',
      type: 'bug',
      points: 10,
      lesson: 'L44',
      language: 'yaml',
      title: { vi: 'Sửa workflow GitHub Actions', en: 'Fix the GitHub Actions workflow' },
      text: {
        vi: 'Workflow này có hai lỗi: mật khẩu nằm thẳng trong file, và report biến mất đúng lúc test fail. Hãy đọc mật khẩu từ secret tên `APP_PASSWORD`, và làm cho bước lưu report chạy cả khi test fail. Giữ nguyên các bước còn lại.',
        en: 'This workflow has two mistakes: the password is written in the file, and the report disappears exactly when a test fails. Read the password from the secret `APP_PASSWORD`, and make the report step run when tests fail too. Keep the other steps.',
      },
      starter: `name: Test
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
        env:
          APP_PASSWORD: Summer2026!
      - uses: actions/upload-artifact@v7
        with:
          name: playwright-report
          path: playwright-report/
`,
      solution: `name: Test
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
        env:
          APP_PASSWORD: \${{ secrets.APP_PASSWORD }}
      - uses: actions/upload-artifact@v7
        if: \${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report/
`,
      checks: [
        {
          name: { vi: 'Các bước cũ vẫn còn', en: 'The existing steps are still there' },
          gate: true,
          run({ yaml }, { expect }) {
            const steps = yaml.jobs.test.steps;
            expect(steps, 'steps').toHaveLength(6);
            expect(steps[4].run, 'step 5').toBe('npx playwright test');
          },
        },
        {
          name: { vi: 'Mật khẩu lấy từ secret', en: 'The password comes from a secret' },
          run({ yaml, text }, { expect }) {
            const value = yaml.jobs.test.steps[4].env?.APP_PASSWORD;
            expect(value, 'APP_PASSWORD').toMatch(/^\$\{\{\s*secrets\.APP_PASSWORD\s*\}\}$/);
            expect(text).not.toContain('Summer2026');
          },
        },
        {
          name: { vi: 'Report được lưu cả khi test fail', en: 'The report is kept when tests fail' },
          hidden: true,
          run({ yaml }, { expect }) {
            expect(String(yaml.jobs.test.steps[5].if), 'if of the upload step').toMatch(
              /!\s*cancelled\(\)|always\(\)|failure\(\)\s*\|\||\|\|\s*failure\(\)/,
            );
          },
        },
      ],
    },
  ],
};
