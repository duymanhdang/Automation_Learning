# L35 | Framework architecture | 4 hours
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

# L36 | Code quality and review | 4 hours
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
npm install -D eslint typescript-eslint eslint-plugin-playwright prettier
```

`eslint.config.mjs`

```js
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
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
  { files: ['tests/**/*.ts'], ...playwright.configs['flat/recommended'] },
);
```

- `projectService` lets ESLint know the types; the Promise rules need this.
- Keep `any` at `warn` level: an old project cannot be fixed in one day.
- The Playwright plugin warns about `waitForTimeout`, `force: true`, and a forgotten `test.only`.

Reduce `any` at the boundary with the web page:

```ts bad
const value = await page.evaluate((id) => (window as any).sap.ui.getCore().byId(id).getValue(), id);
```

```ts good
interface Ui5Control { getValue(): string; getEditable(): boolean }
interface Ui5Window { sap: { ui: { getCore(): { byId(id: string): Ui5Control | undefined } } } }

const value = await page.evaluate((id) => {
  const w = window as unknown as Ui5Window;
  return w.sap.ui.getCore().byId(id)?.getValue() ?? null;
}, id);
```

Now `byId` can return `undefined`, and TypeScript forces you to handle that.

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

# L37 | Teamwork with Git | 3 hours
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

# L38 | CI with GitLab | 4 hours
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
| Job | One task, run in a container |
| Runner | The machine that runs the job |
| Artifact | Files kept after a job (reports, traces) |
| Variable | Configuration values and secrets |

**A sensible order**: fast checks first (type, lint: about 1 minute), slow tests after.

**Secret**: put it in Settings → CI/CD → Variables, and turn on *Masked* (hidden in the log) and *Protected* (only protected branches can use it). Note: a Protected variable is **empty** on a normal branch.

**The key question**: can the runner reach the test environment? If the system is on an internal network, you need an internal runner. Ask DevOps before you design.
@code
```yaml
stages: [check, test]

default:
  image: mcr.microsoft.com/playwright:v1.49.1-noble   # same version as Playwright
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
- `when: always`: without this line, the report disappears exactly when a test fails.

The JUnit reporter lets GitLab show results right inside the MR:

```ts
reporter: process.env.CI
  ? [['line'], ['html', { open: 'never' }], ['junit', { outputFile: 'results.xml' }]]
  : [['list'], ['html']],
```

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

# L39 | Scaling and long-term maintenance | 3 hours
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
| Tests change the same shared configuration | One worker |

**Sharding**: split the test suite across many machines: `--shard=1/3`, `2/3`, `3/3`.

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
npx playwright test --grep @smoke
npx playwright test --grep-invert @slow
npx playwright test --shard=1/3
```

Split projects by safety level:

```ts
export default defineConfig({
  workers: 4,
  projects: [
    { name: 'readonly', testDir: 'tests/readonly', fullyParallel: true },
    { name: 'config-changing', testDir: 'tests/settings', dependencies: ['readonly'] },
  ],
});
```

`dependencies` makes sure the group that changes configuration runs **after** the read-only group. But the files inside that group can still run in parallel with each other. To be sure they run in sequence, run them separately:

```bash
npx playwright test --project=readonly --workers=4
npx playwright test --project=config-changing --no-deps --workers=1
```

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
npx tsc --noEmit && npx playwright test --grep @smoke
# also change the image version in .gitlab-ci.yml
```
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

# G6 | Mini-project and Gate 6 | End of week 22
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
- Take a change from a branch to a green pipeline and a reviewed MR.
- Resolve a prepared conflict and explain your choice.
- Debug a failing pipeline using only logs and artifacts.
- Review a 100-line file and find the most important error.

**Pass when:** you can take ownership of a suite in your team. You are ready for the capstone.
