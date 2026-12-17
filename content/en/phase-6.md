# L40 | Framework architecture | 3 hours
@goal
- Evaluate a framework by its layers and dependencies.
- Compare the ways to share code between many suites.
- Write a short design decision.
@theory
A good architecture can answer: **when X changes, how many places must I edit?**

```text
tests        → what we need to prove
flows        → business flows
pages        → each screen
components   → repeated parts of the UI
core / api   → technical: waiting, UI5, HTTP
config, data → inputs
```

Two measures:
- **Cohesion**: do the things in one file have the same reason to change?
- **Coupling**: does changing this file force you to change that file?

**A real problem: many suites need the same page objects.**

| Approach | Pros | Cons | Fits when |
|---|---|---|---|
| One copy per suite | Independent, easy to hand over | Fixing one bug means fixing N places | Few suites, few changes |
| A `shared` folder in the same repo | Fix in one place, simple | One change can break many suites | One team, one repo |
| Versioned package | Each suite upgrades when ready | You must publish and manage versions | Many teams, many repos |

There is no answer that is right everywhere. Choose the **simplest** approach that solves the current problem.

**YAGNI** (You Aren't Gonna Need It): if you do not need it yet, do not build it yet.
@code
A common case: an `App` class that creates every page object up front.

```ts bad
export class App {
  readonly orders: OrderPage;
  readonly reports: ReportPage;
  readonly admin: AdminPage;     // ... 10 more pages
  constructor(page: Page) {
    this.orders = new OrderPage(page);
    this.reports = new ReportPage(page);
    this.admin = new AdminPage(page);
  }
}
// A suite that only needs OrderPage still has to carry all the other files
```

The alternative: a separate fixture for each page, and a suite imports only what it uses.

```ts good
export const test = base.extend<{ orders: OrderPage }>({
  orders: async ({ page }, use) => use(new OrderPage(page)),
});
```

When you need to combine many groups of fixtures:

```ts
import { mergeTests } from '@playwright/test';
import { test as orderTest } from './orderFixtures';
import { test as adminTest } from './adminFixtures';

export const test = mergeTests(orderTest, adminTest);
```

Trade-off: `App` is convenient to type (`app.` shows everything), while separate fixtures are light and decoupled. Both can be reasonable, as long as you choose with a reason.

A template to record a design decision (ADR). Half a page is enough:

```text
Title:       Use a shared folder for page objects
Context:     3 suites copy the same 12 files; last month 1 bug was fixed in 3 places
Options:     copy / shared / package
Decision:    shared, because it is one team and one repo
Consequence: changing a shared file means running the smoke tests of all 3 suites
Review when: another team wants to use it
```
@practice
[B] For 5 imagined changes (rename a label, add an environment, change the login method, add a role, upgrade UI5), count the files you must edit in your project.
[I] Split your `App` class into separate fixtures. Compare before and after.
[A] Write an ADR for the problem of duplicated page objects between suites where you work, with at least 3 options and a way to verify.
@quiz
Q: Two teams, two repos, both need the same set of page objects, and their release schedules differ. Which approach fits best?
- Copy by hand
- A shared folder
* A versioned package
> Each team upgrades when ready. A shared folder cannot cross a repo boundary cleanly.
Q: Why does "build it ahead for the future" often cause harm?
> You guess the need wrongly and must maintain code that nobody uses. Simple code is easier to extend than wrongly abstracted code.
@real
When your lead asks "why did we do it this way?", a short ADR answers better than memory. It also stops the next person from repeating the old debate.
@summary
- Measure by the number of places to edit when something changes.
- Choose the simplest approach that is enough.
- Write down the decision and the reason.
@more
- [Playwright: Fixtures](https://playwright.dev/docs/test-fixtures#combine-custom-fixtures-from-multiple-modules): combining fixtures from several files.
- [Playwright: Page object models](https://playwright.dev/docs/pom): the official view of the pattern, to compare with yours.
- [npm: About semantic versioning](https://docs.npmjs.com/about-semantic-versioning/): what each number means if you publish shared code as a package.

# L41 | Code quality and review | 3 hours
@goal
- Set up ESLint, Prettier and type check.
- Reduce `any` step by step.
- Review code like a senior.
@theory
Let machines catch what machines can catch, so people can spend their energy on design and on the meaning of the test.

| Tool | What it handles |
|---|---|
| `tsc --noEmit` | Wrong types |
| ESLint | Logic errors and bad habits, for example a missing `await` |
| Prettier | Formatting, no more arguments about spaces |

The most important rule for automation: **`no-floating-promises`**. It catches every Promise where `await` is forgotten.

**Review in order of importance:**
1. **Correct**: does the test prove what its name says? Can it give a false PASS?
2. **Stable**: does it wait on conditions? Does it depend on shared data?
3. **Safe**: are there secrets? Does it clean up?
4. **Maintainable**: right layer, clear names, no duplication?
5. **Style**: leave it to the tools.

A good comment = *problem + consequence + suggestion*.
@code
```bash
npm install -D typescript@6 eslint typescript-eslint eslint-plugin-playwright prettier
```

Why `typescript@6`? `typescript-eslint` reads types through TypeScript's programming interface, and TypeScript 7.0 does not include that interface yet. With version 7 in your project, installing these tools stops with an `ERESOLVE` error. Before you move to 7, check the supported versions on the `typescript-eslint` site.

`eslint.config.mjs`

```js
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default defineConfig(
  { ignores: ['node_modules', 'playwright-report', 'test-results'] },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.base],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  { files: ['tests/**/*.ts'], extends: [playwright.configs['flat/recommended']] },
);
```

- `defineConfig` comes from ESLint itself. Older projects use `tseslint.config(...)`, which is now deprecated.
- `projectService` lets ESLint know the types; the Promise rules need this.
- Keep `any` at `warn` level: an old project cannot be fixed in one day.
- The Playwright plugin reports `waitForTimeout` and `force: true` as warnings, and `networkidle` and a forgotten `test.only` as errors.

Reduce `any` at the boundary with the web page:

```ts bad
const value = await page.evaluate((id) => {
  const Element = (window as any).sap.ui.require('sap/ui/core/Element');
  return Element.getElementById(id).getValue();
}, id);
```

```ts good
interface Ui5Control { getValue(): string; getEditable(): boolean }
interface Ui5Element { getElementById(id: string): Ui5Control | undefined }
interface Ui5Window { sap: { ui: { require(name: 'sap/ui/core/Element'): Ui5Element } } }

const value = await page.evaluate((id) => {
  const w = window as unknown as Ui5Window;
  const Element = w.sap.ui.require('sap/ui/core/Element');
  return Element.getElementById(id)?.getValue() ?? null;
}, id);
```

Now `getElementById` can return `undefined`, and TypeScript forces you to handle that.

An example of a review comment:

```text
Bad:  "This is not good."
Good: "confirm() is skipped when there is no OK button. If the dialog changes to 'Yes',
       the test keeps running and fails at the save step, which is very hard to find.
       Suggestion: remove the if, and let the click report the error itself."
```
@practice
[B] Install ESLint, remove one `await` on purpose, and confirm it is reported. Add an `npm run lint` script.
[I] Review a file from a colleague or from AI using the 5 levels above. Write at least 5 comments in the right format.
[A] Pick a file with many `any`. Cut them in half without changing behavior. Did you find any hidden bug?
@quiz
Q: You have only 10 minutes to review a new test. What do you look at first?
- How variables are named
* Whether the test can PASS when the product is wrong
- Code formatting
> A false PASS does more harm than ugly code. A quick check: flip the expectation or turn off the feature, and see whether the test fails.
Q: Why does code written by AI still need your review?
> AI does not know your business and your environment. The code can be clean and runnable, but check the wrong thing.
@real
The **manual mutation** technique: break the product or the expectation on purpose, then run again. If the test is still green, it does not protect you.
@summary
- Machines handle types, `await`, formatting.
- People handle meaning and false PASS.
- Comments: problem, consequence, suggestion.
@more
- [typescript-eslint: Linting with type information](https://typescript-eslint.io/getting-started/typed-linting/): how `projectService` works, and what typed rules cost in run time.
- [typescript-eslint: no-floating-promises](https://typescript-eslint.io/rules/no-floating-promises/): more examples of forgotten promises.
- [typescript-eslint: Dependency versions](https://typescript-eslint.io/users/dependency-versions/): which TypeScript and ESLint versions work together today.
- [Playwright: Best practices](https://playwright.dev/docs/best-practices): a checklist to compare with your review comments.

# L42 | Teamwork with Git | 3 hours
@goal
- Complete the flow branch → merge request → review → merge.
- Resolve conflicts with understanding.
- Choose the right target branch.
@theory
```text
develop ──●────────────●──────►
           \          /
            ●──●──●──●   test/cart-negative   (your branch)
```

1. Create a branch from the **latest** target branch.
2. Make small commits and push.
3. Open a merge request (MR) into the correct target branch of the project. Many teams use `develop`, and only the lead moves code from `develop` to `main`.
4. Fix things after review, and keep pushing to the same branch.
5. Merge, then delete the branch.

A **conflict** happens when two people edit the same place. Git does not know who is right, so it asks you. Resolving a conflict means **understanding the intent of both sides**, not picking one side at random.

**merge or rebase?** `merge` keeps the history as it is, and is safe. `rebase` rewrites commits to make them a straight line. Only rebase your own branch; do not rebase a branch that others are using.

**A good MR is small**: one purpose, readable in 15 minutes.
@code
```bash
git fetch origin
git switch -c test/cart-negative origin/develop   # new branch from the latest develop
# ...edit, commit...
git push -u origin test/cart-negative             # then open an MR into develop
```

Update the branch and handle a conflict:

```bash
git fetch origin
git merge origin/develop
# CONFLICT in pages/CartPage.ts
```

```text
<<<<<<< HEAD
  await this.page.getByRole('button', { name: 'Remove' }).click();
=======
  await this.item(name).getByRole('button').click();
>>>>>>> origin/develop
```

- The top part (`HEAD`): yours, with the right button name.
- The bottom part: your colleague's, with the right product.
- This order is for `merge`. During a `rebase` the two sides are swapped, so read the code, not only the labels.
- The correct result takes **both ideas**:

```ts
await this.item(name).getByRole('button', { name: 'Remove' }).click();
```

```bash
npx tsc --noEmit && npx playwright test tests/cart.spec.ts   # check again
git add pages/CartPage.ts
git commit
git push
```

If you get confused, go back safely: `git merge --abort`.

An MR description template:

```text
Purpose:      Add 4 negative cases for the cart
Changes:      CartPage.remove() takes the product name
Verified:     12/12 PASS on dev, repeated 5 times
Note:         CT-07 FAILS because of a known bug (with link)
```
@practice
[B] Create a branch, make 2 commits, push, open an MR in your practice repo and review it yourself.
[I] Create a conflict yourself with two branches that edit the same method, then resolve it like the example above.
[A] Complete one real MR into your team's correct branch by yourself, without asking AI to run Git commands.
@quiz
Q: Before you open an MR, how do you know the target branch is right?
- It is always main
* Check the project convention and the recent MRs
- Pick the newest branch
> Merging into `main` by mistake can push unreviewed code out.
Q: After you resolve a conflict, which step is forgotten most often?
> Running type check and tests again. No more conflict in Git does not mean the code is still correct.
@real
The reviewer cannot see what you tried. A clear MR description helps the lead approve faster, and helps you when you look back after three months.
@summary
- Branch from the latest target, small MR, right target.
- Conflict: understand both sides before merging.
- Always run the tests again after merging.
@more
- [Pro Git: Basic branching and merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging): pictures of what a merge does, including a conflict.
- [Pro Git: Rebasing](https://git-scm.com/book/en/v2/Git-Branching-Rebasing): when rebase helps, and when it hurts your team.
- [GitLab: Merge requests](https://docs.gitlab.com/user/project/merge_requests/): creating, reviewing and updating an MR.

# L43 | CI with GitLab | 3 hours
@goal
- Read and write `.gitlab-ci.yml`.
- Use secret variables and artifacts.
- Debug a failing pipeline.
@theory
**CI** runs checks automatically on every change, on a clean machine. It answers: "does this code work outside your machine?"

| Concept | Meaning |
|---|---|
| Pipeline | The whole process |
| Stage | A phase; a later stage waits for the earlier one |
| Job | One task, often run in a container |
| Runner | The machine that runs the job |
| Artifact | Files kept after a job (reports, traces) |
| Variable | Configuration values and secrets |

**A sensible order**: fast checks first (type, lint: about 1 minute), slow tests after.

**Secret**: put it in Settings → CI/CD → Variables, choose *Masked* (hidden in the log) and turn on *Protect variable* (only protected branches and tags can use it). Note: a Protected variable is **empty** on a normal branch. Masking is a safety net, not a lock: if a script prints the value in a changed form, GitLab does not hide it.

**The key question**: can the runner reach the test environment? If the system is on an internal network, you need an internal runner. Ask DevOps before you design.
@code
```yaml
stages: [check, test]

default:
  image: mcr.microsoft.com/playwright:v1.66.0-noble   # same version as Playwright
  cache:
    key: { files: [package-lock.json] }
    paths: [.npm/]
  before_script:
    - npm ci --cache .npm --prefer-offline

typecheck-lint:
  stage: check
  script:
    - npx tsc --noEmit
    - npx eslint .

smoke:
  stage: test
  script:
    - npx playwright test --grep @smoke
  artifacts:
    when: always            # keep them even on fail: that is when you need them most
    paths: [playwright-report/, test-results/]
    reports: { junit: results.xml }
    expire_in: 7 days

regression:
  stage: test
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"           # runs on schedule only
  script:
    - npx playwright test
  artifacts:
    when: always
    paths: [playwright-report/, test-results/]
    expire_in: 14 days
```

- The image already has browsers. If its version differs from `package.json`, you get the error *"Executable doesn't exist"*.
- `npm ci`: installs exactly the lock file (L01).
- `when: always`: without this line, the report disappears exactly when a test fails. Only files under `reports:`, like the JUnit file, are always uploaded.

The JUnit reporter lets GitLab show results right inside the MR. Two more settings belong to CI:

```ts
workers: process.env.CI ? 1 : undefined,
globalTimeout: process.env.CI ? 45 * 60 * 1000 : undefined,   // 45 min
reporter: process.env.CI
  ? [['line'], ['html', { open: 'never' }], ['junit', { outputFile: 'results.xml' }]]
  : [['list'], ['html']],
```

- `workers: 1` is the safe start that Playwright recommends for CI. Raise it when the runner is strong and your tests do not share data (L45).
- `globalTimeout` stops a run that hangs. Keep it **shorter** than the job timeout in GitLab: if GitLab stops the job first, you lose the report, even with `when: always`.

Debug a pipeline:

| Symptom | Suspect |
|---|---|
| Works on my machine, not on CI | Uncommitted file, letter case in paths (Linux), time zone |
| Empty variable | A *Protected* variable on a normal branch |
| Slow only on CI | Fewer CPUs: reduce workers, do not raise the timeout blindly |
| Fails at `goto` | The runner cannot reach the environment |
@practice
[B] Write a pipeline with only `typecheck-lint` for your practice repo, and make it green.
[I] Add a `smoke` job. Make one test fail on purpose, download the artifact and debug using only the trace.
[A] Write a CI proposal for a real suite: when it runs, on which runner, where the secrets are, who receives the report, and what should **not** run automatically.
?? If the suite changes shared configuration, is it safe to run automatically during working hours?
@quiz
Q: Why do you need `when: always` for artifacts?
* By default they are kept only when the job succeeds
- To run faster
- To hide secrets
> The time you need the report most is when the job fails.
Q: `import './loginPage'` works on Windows but CI says it cannot find the file `LoginPage.ts`. Why?
> Linux is case-sensitive; Windows is not.
@real
Start small: type check and lint for every MR bring value right away, and need no access to the test environment. A nightly scheduled regression is the next step.
@summary
- Fast first, slow after.
- Keep reports even when it fails.
- Know what the runner can access.
@more
- [Playwright: Continuous integration](https://playwright.dev/docs/ci): official settings for CI, with GitLab examples.
- [Playwright: Docker](https://playwright.dev/docs/docker): which image tag to pick, and why the versions must match.
- [GitLab: CI/CD YAML reference](https://docs.gitlab.com/ci/yaml/): look up any keyword in `.gitlab-ci.yml`.
- [GitLab: CI/CD variables](https://docs.gitlab.com/ci/variables/): what masked and protected really guarantee.

# L44 | CI with GitHub Actions | 3 hours
@goal
- Write a workflow that runs tests on every pull request.
- Keep the report and protect secrets.
- Move between GitLab CI and GitHub Actions.
@theory
The previous lesson used GitLab CI. GitHub Actions has the same ideas with other names:

| Idea | GitLab CI | GitHub Actions |
|---|---|---|
| Configuration file | `.gitlab-ci.yml` | `.github/workflows/*.yml` |
| When it runs | `rules`, `workflow` | `on` |
| One piece of work | job | job |
| The commands | `script` | `steps` |
| Order | `stage`, `needs` | `needs` |
| Keep files | `artifacts` | the `upload-artifact` action |
| Secret values | CI/CD variables | Secrets |
| Machine | runner | `runs-on` |

Jobs in GitHub Actions **run in parallel** unless you declare `needs`. Each job runs on a new machine, so files from one job are not there in the next.

An **action** is a ready-made step that you call with `uses`. The `@v7` part is the version. Use only actions from sources you trust, because they run with the permissions of the workflow.

A **secret** is stored in the repository settings and read with `${{ secrets.NAME }}`. GitHub hides the value in logs, but not perfectly, so do not print it. A workflow that runs from a **fork** normally gets no secrets; that is protection, not a bug.
@code
The file `.github/workflows/test.yml`:

```yaml
name: Test
on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: '0 19 * * *'      # UTC time = 2 a.m. in Vietnam

permissions:
  contents: read              # give only the permissions you need

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
        env:
          BASE_URL: ${{ vars.BASE_URL }}
          APP_PASSWORD: ${{ secrets.APP_PASSWORD }}
      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}      # keep the report even when tests fail
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14
```

Read it part by part:
- `on`: runs on pull requests, when `main` changes, and every night.
- `npm ci`: installs exactly the versions in `package-lock.json`.
- `if: ${{ !cancelled() }}`: without this line, a failed test skips the step that saves the report, just when you need it most.

Limit the run time in the config, so that the report is still written when time runs out:

```ts
export default defineConfig({
  globalTimeout: process.env.CI ? 30 * 60_000 : undefined,
  forbidOnly: !!process.env.CI,          // a forgotten test.only fails the CI
  retries: process.env.CI ? 1 : 0,
});
```

Split the suite over 3 machines:

```yaml
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3]
    steps:
      # ...the same setup steps as above
      - run: npx playwright test --shard=${{ matrix.shard }}/3
```

Split only when the tests do not share data (L45).
@practice
[B] Create a GitHub repository for your Sauce Demo suite and add the workflow above without the secret part. Open a pull request and watch it run.
[I] Make one test fail on purpose. Download the report from the run page and open the trace. Then turn on the rule that blocks a merge when tests fail.
?? Look for *branch protection* or *rulesets* in the repository settings.
[A] Turn the `.gitlab-ci.yml` of the previous lesson into GitHub Actions, with smoke tests for pull requests and regression at night.
?? Use `github.event_name` to decide which group of tests to run.
@quiz
Q: A test failed and there is no report in the artifacts. What is a common cause?
- GitHub does not support HTML
* The upload step has no `if` condition, so it is skipped when an earlier step fails
- You have to run it a second time
> By default, when one step fails the steps after it do not run.
Q: There are two jobs, `build` and `test`, and `test` needs the result of `build`. What do you declare?
- Put `test` below `build`
* `needs: build`, and pass the files through an artifact
- Nothing, jobs run in the order of the file
> Jobs run in parallel on different machines unless there is a `needs`.
Q: A pull request from a fork fails because the password is missing. Why, and what should you do?
> Secrets are not sent to workflows from forks, so that nobody can steal them. Split off a group of tests that needs no secret for forks, and run the rest after a maintainer has looked at the code.
@real
The repository of this course is on GitHub too. Read its `package.json` and try to write a workflow that runs `npm test`: it is a small exercise, but exactly what you will do in a real project.
@summary
- `on` decides when, `jobs` decide what, `needs` decides the order.
- Always keep the report, even when tests fail.
- Secrets live in the repository settings, and permissions stay minimal.
@more
- [Playwright: Setting up CI](https://playwright.dev/docs/ci-intro): the official sample workflow and how to view the report.
- [GitHub: Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax): look up every keyword of the YAML file.
- [GitHub: Using secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets): create and use secrets.

# L45 | Scaling and long-term maintenance | 3 hours
@goal
- Decide a safe level of parallelism.
- Organize smoke and regression with tags.
- Have a plan for maintenance and upgrades.
@theory
**Parallelism has limits.** Playwright runs faster with more workers, but only when tests do not fight over data. If two tests switch the same promotion on and off in the same store, the result will be wrong.

| Situation | What to do |
|---|---|
| Tests only read | Many workers |
| Each worker has its own data | Many workers, split by `parallelIndex` |
| Tests change the same shared configuration | One worker, or a shared `lock` |

**Sharding**: split the test suite across many machines: `--shard=1/3`, `2/3`, `3/3`. Without `fullyParallel`, Playwright splits by file, so one very big file makes one machine slow. With `fullyParallel: true`, it splits by test.

**Tags** help you choose what to run:
- `@smoke`: 5-10 minutes, vital flows, run often.
- `@regression`: complete, run on a schedule or before a release.

**Maintenance is part of the job.** Every month: check the flaky list, delete tests that no longer have value, upgrade libraries, read the release notes. A test that nobody trusts or nobody understands should be fixed or deleted.

**Measure what is useful**: flaky rate, run time, number of real bugs found, time from a fail to knowing the cause. The number of tests says nothing about quality.
@code
```ts
test('place an order successfully', { tag: ['@smoke', '@checkout'] }, async ({ page }) => { /* ... */ });
```

```bash
npx playwright test --grep "@smoke"
npx playwright test --grep-invert "@slow"
npx playwright test --shard=1/3
```

Keep the quotes: in PowerShell, `@smoke` without quotes has a special meaning and never reaches Playwright.

Split projects by safety level:

```ts
export default defineConfig({
  workers: 4,
  projects: [
    { name: 'readonly', testDir: 'tests/readonly', fullyParallel: true },
    { name: 'config-changing', testDir: 'tests/settings', workers: 1, dependencies: ['readonly'] },
  ],
});
```

`dependencies` makes sure the group that changes configuration runs **after** the read-only group. If a read-only test fails, the second group does not run at all. `workers: 1` on the project (Playwright 1.52 or later) makes that group run one test at a time, while `readonly` still uses 4 workers. To run only the second group:

```bash
npx playwright test --project=config-changing --no-deps
```

If only a few tests touch the same setting, you do not need a whole project. Give them the same **lock** (Playwright 1.63 or later):

```ts
test('turn a promotion off', { lock: 'promotion-settings' }, async ({ page }) => { /* ... */ });
```

Tests with the same lock name never run at the same time, even in different files or projects, and everything else stays parallel. But a lock only works inside **one run**. It does not stop another machine, another shard, or a colleague on the same environment.

Separate data for each worker:

```ts
export const test = base.extend<{}, { customer: string }>({
  customer: [
    async ({}, use, workerInfo) => use(`CUST_${workerInfo.parallelIndex + 1}`),
    { scope: 'worker' },
  ],
});
```

`parallelIndex` is in the range 0 to the number of workers − 1, and it is reused when a worker is recreated. `workerIndex` always increases, so it is not suitable for picking from a fixed list of accounts.

A safe upgrade:

```bash
git switch -c chore/playwright-upgrade
npm install -D @playwright/test@latest
npx playwright install
npx tsc --noEmit && npx playwright test --grep "@smoke"
# also change the image version in .gitlab-ci.yml
```

Before you start, read "Breaking Changes" in the release notes for **every** version you skip, and check which Node.js versions are still supported.
@practice
[B] Add `@smoke` to the 5 most important tests and explain your choice.
[I] Run the suite with 1, 2 and 4 workers. Record the time and the number of errors. Explain the point where errors start.
[A] Write a 3-month maintenance plan for a real suite: periodic tasks, who is responsible, criteria to delete a test.
@quiz
Q: A suite that changes shared configuration takes 2 hours with 1 worker. What is the safest way to speed it up?
- Raise it to 8 workers
* Give each worker its own test store, then increase
- Remove the wait steps
> Remove the shared part first, parallelize after.
Q: A team says it has 2,000 automated tests. What else do you ask?
> How many tests are stable? How long does a run take? How many real bugs did they find last quarter? Who handles a fail?
@real
A framework is a product: it has users (the QA team), bugs, versions, and it needs an owner. The goal of this roadmap is to make you that owner.
@summary
- Run in parallel only when the data is separate.
- Smoke is fast, regression is complete.
- Maintain regularly, measure what is useful.
@more
- [Playwright: Parallelism](https://playwright.dev/docs/test-parallel): workers, locks, and the difference between `workerIndex` and `parallelIndex`.
- [Playwright: Sharding](https://playwright.dev/docs/test-sharding): splitting a run across machines, then merging the reports into one.
- [Playwright: Projects](https://playwright.dev/docs/test-projects): dependencies between groups of tests.
- [Playwright: Release notes](https://playwright.dev/docs/release-notes): new features and breaking changes, version by version.

# G6 | Mini-project and Gate 6 | End of week 24
@project
### Project: a complete pipeline
1. A type check and lint job runs for every MR.
2. A smoke job runs on the demo site, with a JUnit report in the MR.
3. A nightly regression schedule.
4. The report artifact is kept even when it fails.
5. No secret in the repo or in the logs.

Include an ADR about how to share code between suites.
@gate
Do it yourself, without AI.
- Score 80/100 or more on the **end-of-phase test** (last entry of the lesson list): live coding, a timer and automatic grading.
- Take a change from a branch to a green pipeline and a reviewed MR.
- Resolve a prepared conflict and explain your choice.
- Debug a failing pipeline using only logs and artifacts.
- Review a 100-line file and find the most important error.

**Pass when:** you can take ownership of a suite in your team. You are ready for the capstone.
