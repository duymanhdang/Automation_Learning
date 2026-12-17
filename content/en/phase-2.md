# L13 | Choosing what to automate | 3 hours
@goal
- Decide which cases to automate and which to keep manual.
- Choose the right test level: unit, API or UI.
- Explain the choice with value and cost, not with feeling.
@theory
Automation does not make manual testing disappear. A script checks only what you wrote down; it is not curious, it does not notice a strange screen, and it never asks "will the user understand this?".

**A case is worth automating when:**
- It runs many times, for example regression before every release.
- The result is clearly right or wrong, so a machine can compare it.
- The feature is stable and the screen does not change every week.
- A failure is expensive: payment, permissions, data.
- It is easy to get wrong or boring by hand: many data combinations, many numbers to compare.

**Keep it manual when** it runs only once or twice, needs human judgement, the feature still changes all the time, or you are exploring to find unexpected bugs (exploratory testing).

**The test pyramid** helps you choose the level. The higher you go, the more of the system each test covers, but the slower it runs and the more it depends on. So keep many tests at the bottom and few at the top.

| Level | What it checks | How many | Who usually writes it |
|---|---|---|---|
| UI (end-to-end) | Important user flows | Few | QA |
| API / service | Business rules, permissions, bad data | Some | QA and developers |
| Unit | One function, one formula | Many | Developers |

The question that picks the level: **"What is the lowest level that can prove this?"** A tax formula with 20 combinations does not need 20 browser sessions: check the 20 combinations through the API, and only 1 case in the UI to make sure the result is shown correctly.

**The most forgotten cost is maintenance.** Every test is code that must be changed when the product changes and investigated when it fails.
@code
Scoring helps the team discuss on one scale. The number does not decide for you, it only brings the reasons into the open:

```ts run
interface Candidate {
  title: string;
  runsPerMonth: number;
  risk: 1 | 2 | 3;        // 3 = a failure is very expensive
  stable: boolean;        // the feature no longer changes often
  clearResult: boolean;   // a machine can tell right from wrong
}

function score(c: Candidate): number {
  if (!c.clearResult) return 0;               // cannot be compared, so do not automate
  const frequency = Math.min(c.runsPerMonth, 10);
  return (frequency + c.risk * 5) * (c.stable ? 1 : 0.5);
}

const candidates: Candidate[] = [
  { title: 'Pay by card', runsPerMonth: 20, risk: 3, stable: true, clearResult: true },
  { title: 'The home page looks nice', runsPerMonth: 4, risk: 1, stable: true, clearResult: false },
  { title: 'Screen being redesigned', runsPerMonth: 8, risk: 2, stable: false, clearResult: true },
];

const ranked = [...candidates].sort((a, b) => score(b) - score(a));
for (const c of ranked) console.log(`${score(c)} ${c.title}`);
// => 25 Pay by card
// => 9 Screen being redesigned
// => 0 The home page looks nice
```

An example of levels for a "discount code" feature:

| What to prove | Level |
|---|---|
| 10% off is correct for 15 prices | API |
| An expired code is rejected | API |
| A user without permission cannot create a code | API |
| Enter a code in the cart, the total on the screen goes down | UI |
| The error message is easy for the user to understand | Manual |
@practice
[B] Take 10 test cases of a feature you know. For each one write: automate or not, and one sentence why.
[I] For the cases you chose, write the lowest level that can prove each one. How many did you plan for the UI that really belong in the API?
?? Ask: if there were no screen, could I still check this?
[A] A suite has 300 UI tests, runs for 5 hours and has 20 flaky tests. Write a half-page plan to cut the time without losing the ability to find bugs.
?? Start by grouping the tests that check the same rule with different data.
@quiz
Q: Which case should you automate first?
- Check that the home page layout looks balanced
* Place an order and pay, run before every release
- A new screen whose design changes every day
> It runs often, the risk is high, the result is clear and the feature is stable.
Q: The delivery fee has 24 combinations of region and weight. How do you check it?
- 24 UI tests
* 24 combinations through the API, plus 1-2 UI tests to make sure the screen shows it correctly
- Only 1 UI test with the most common combination
> Use the lowest level that proves the rule, then use the UI for what only the UI can show.
Q: A manager sets the goal "automate 100% of test cases". What do you answer?
> Ask for the real goal: faster releases or fewer escaped bugs? Then suggest measuring covered risk, feedback time and stability. Some cases cost more to automate than they give back.
@real
New teams often automate the *easy* cases first. The result is many green tests while the important flows are still done by hand. Start with the 5 flows that would make the company call you at midnight if they broke.
@summary
- Automate cases that run often, carry high risk, are stable and have a clear result.
- Choose the lowest level that can prove the point.
- Count the cost of maintenance.
@more
- [ISTQB CTFL 4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf): section 5.1.6 on the test pyramid and section 6.2 on the benefits and risks of automation.
- [Playwright: Best practices](https://playwright.dev/docs/best-practices): what to check at the UI level.

# L14 | Designing tests before writing code | 4 hours
@goal
- Use equivalence partitions and boundary values to choose data.
- Use a decision table for rules with several conditions.
- Use a state table for orders and approval requests.
@theory
Automating a weak set of cases only runs weak cases faster. The four techniques below help you choose **few cases that find many bugs**.

**1. Equivalence partitioning.** Split the data into groups that the system must treat in the same way, then take one value from each group. Groups must not overlap, and you need the **invalid** groups too.

**2. Boundary value analysis.** Bugs like the edges of a group, because it is easy to write `<` instead of `<=`. This technique works only for ordered data such as numbers, dates and lengths.

| Version | Which values | For the rule "quantity from 1 to 10" |
|---|---|---|
| 2-value | The boundary and its neighbour in the next group | 0, 1, 10, 11 |
| 3-value | The boundary and both neighbours | 0, 1, 2, 9, 10, 11 |

The 3-value version is stricter. If someone writes `x === 10` instead of `x <= 10`, the values 10 and 11 still behave correctly; only 9 shows the bug.

**3. Decision table.** Use it when the result depends on a **combination** of conditions. Each column is one rule. With 3 true/false conditions there are at most 8 columns; drop the combinations that cannot happen.

**4. State transition.** Use it when the same action gives different results in different states. Also check the steps that are **not allowed**, with only one wrong step per case so that one bug does not hide another.
@code
Generate boundary values with code, then feed them to a data-driven test (L30):

```ts run
function twoValue(min: number, max: number): number[] {
  return [min - 1, min, max, max + 1];
}
function threeValue(min: number, max: number): number[] {
  return [...new Set([min - 1, min, min + 1, max - 1, max, max + 1])];
}

const correct = (x: number) => x >= 1 && x <= 10;
const buggy = (x: number) => x === 1 || x === 10;   // bug: forgot everything in between

const findsBug = (values: number[]) => values.some((x) => correct(x) !== buggy(x));

console.log(twoValue(1, 10).join(' '));     // => 0 1 10 11
console.log(findsBug(twoValue(1, 10)));     // => false
console.log(findsBug(threeValue(1, 10)));   // => true
```

A decision table for the delivery fee:

| | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| Order of $50 or more | True | True | False | False |
| Is a member | True | False | True | False |
| **Free delivery** | Yes | Yes | Yes | No |

Each column becomes one row of data. The table and the test look alike, so they are easy to review:

```ts
const rules = [
  { id: 'R1', bigOrder: true,  member: true,  free: true },
  { id: 'R2', bigOrder: true,  member: false, free: true },
  { id: 'R3', bigOrder: false, member: true,  free: true },
  { id: 'R4', bigOrder: false, member: false, free: false },
];
for (const r of rules) {
  test(`${r.id}: free = ${r.free}`, async ({ request }) => {
    // create an order from r, then compare the delivery fee
  });
}
```

The states of an order; an empty cell means "not allowed":

| State | Pay | Ship | Cancel |
|---|---|---|---|
| New | Paid | | Cancelled |
| Paid | | Shipping | Cancelled |
| Shipping | | | |

The table has 4 valid steps and 5 invalid ones. "Cancel an order that is already shipping" is a case people often forget.

```ts bad
// 5 cases but only 1 group: none of them can find a bug at the edge
const quantities = [3, 4, 5, 6, 7];
```

```ts good
// every value has a reason
const quantities = [0, 1, 2, 9, 10, 11];
```
@practice
[B] A password has 8 to 20 characters. List the groups and the 2-value boundary values.
?? Do not forget the "empty" group if the system shows a different error for it.
[I] Write a decision table for this rule: a refund is allowed if the order is not delivered yet, or was delivered less than 7 days ago and the product is unused. How many columns are really different?
?? When the order is not delivered yet, do the other two conditions mean anything?
[A] Draw a state table for a request that needs approval (draft, waiting, approved, rejected). Write a list of cases that covers every valid step and each important invalid step.
@quiz
Q: Ages 18 to 60 are accepted. What is the 2-value boundary set?
- 18, 30, 60
* 17, 18, 60, 61
- 18, 19, 59, 60
> Each boundary goes with its closest neighbour in the next group.
Q: Which technique fits best for "discount if member AND order over $100 AND no other code"?
- Boundary values
* Decision table
- State transition
> The result depends on a combination of conditions.
Q: Why should each case contain only one wrong value?
> A system usually stops at the first error. With two wrong values, the first one hides whether the second would be detected.
@real
This is the advantage a QA has over someone who can only code. When AI writes tests for you, it often gives many cases from the same group. Use these four techniques to ask: "Which bug does this case find that the other one does not?"
@summary
- One value per group, plus the values at the edges.
- Many conditions: draw a decision table. A life cycle: draw a state table.
- Every test value needs a reason.
@more
- [ISTQB CTFL 4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf): section 4.2 explains all four techniques and how to measure coverage.
- [Playwright: Parameterize tests](https://playwright.dev/docs/test-parameterize): turn a data table into tests.

# L15 | Test runner and the browser model | 6 hours
@goal
- Tell the difference between browser, context and page.
- Read and understand `playwright.config.ts`.
- Run exactly the test you need from the command line.
@theory
```text
Browser   (one running Chrome)
 └─ Context   (an "incognito profile": its own cookies and login)
     └─ Page   (one tab)
```

Playwright creates a **new context for every test**. So one test cannot see the cookies of another test. If you need two users at the same time, you open two contexts.

The **test runner** finds the `*.spec.ts` files, gives them to **workers** (processes that run in parallel), runs them and builds a report. By default, files run in parallel. Tests inside one file run one after another in the same worker. When a test fails, the worker is discarded and a new worker is created, so **do not let a later test depend on a variable from an earlier test**.

**Four kinds of timeout**

| Kind | Default | Applies to |
|---|---|---|
| Test timeout | 30 seconds | A whole test, including `beforeEach` and fixture setup |
| Expect timeout | 5 seconds | One auto-retrying `expect` |
| Action timeout | No limit | `click`, `fill`... (still capped by the test timeout) |
| Navigation timeout | No limit | `goto`, `waitForURL`... |
@code
```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

- `baseURL`: lets you write `page.goto('/')`. You change the environment in one place only.
- `testIdAttribute`: this site uses the `data-test` attribute instead of the default `data-testid`.
- `trace: 'retain-on-failure'`: records every step, and keeps the record only when the test fails.
- `projects`: one way of running. You can list several browsers, or a project that logs in first.
- `devices['Desktop Chrome']` sets the screen size and similar values. The browser itself is the build that Playwright downloads. To use the Chrome installed on your machine, add `channel: 'chrome'`.

Running on Firefox and WebKit (the engine behind Safari) only needs more projects, not more tests:

```ts
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] }, default: false },
  { name: 'webkit', use: { ...devices['Desktop Safari'] }, default: false },
],
```

`default: false` (from version 1.64) keeps a project out of the plain `npx playwright test` command. Ask for it when you need it:

```bash
npx playwright install firefox webkit        # once, download the browsers
npx playwright test --project=firefox        # only Firefox
npx playwright test --project="*"            # all projects, for example at night
```

Commands you use every day:

```bash
npx playwright test tests/login.spec.ts      # one file
npx playwright test -g "locked out"          # by name
npx playwright test --headed                 # see the browser
npx playwright test --ui                     # UI mode, very good for learning
npx playwright test --last-failed            # re-run only the tests that just failed
npx playwright test --list                   # list tests, do not run
```

Grouping tests:

```ts
test.describe('Login', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('shows the login form', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });
});
```
@practice
[B] Create the config above, write 2 tests in one `describe`, and run each test alone with `-g`.
[I] Write a test that opens **two** contexts and proves that the login cookie in one context is not in the other.
?? Use the `browser` fixture, then call `browser.newContext()` twice. Compare `context.cookies()`.
[A] Read the config of a real framework. Explain why they set `workers: 1` and `retries: 0`, and what it costs them.
@quiz
Q: Test A logs in. Test B opens the page and sees that it is not logged in. Why?
* Every test has its own context
- The browser has a bug
- A missing await
> This is on purpose, so that tests stay independent. You will learn how to reuse a login session in L29.
Q: Does `retries: 2` fix an unstable test?
> No. It only hides the symptom. A test that PASSES on a retry is marked "flaky". That is your list of things to investigate.
@real
When many tests switch the same shared setting on and off on the server, running them in parallel gives wrong results. Many projects must use one worker for this reason, not because Playwright is slow. From version 1.63 there is a lighter way: give only those tests the same lock, `test('...', { lock: 'discount-setting' }, ...)`. They never run at the same time, and the other tests stay parallel. A lock works only inside one run: it does not stop a colleague who runs on the same server.
@summary
- Context = a separate session; page = a tab.
- Tests must not depend on each other.
- Know the four kinds of timeout before you raise any number.
@more
- [Isolation](https://playwright.dev/docs/browser-contexts): how contexts keep tests apart
- [Test configuration](https://playwright.dev/docs/test-configuration): the options of the config file
- [Timeouts](https://playwright.dev/docs/test-timeouts): every timeout and where to set it
- [Parallelism](https://playwright.dev/docs/test-parallel): workers, parallel mode and test locks

# L16 | Locator | 6 hours
@goal
- Choose stable locators in the right order of priority.
- Use `filter`, `has` and chaining to find the exact element.
- Understand strict mode and dynamic ids.
@theory
**A locator is a description of how to find something, not an element that was already found.** Every time you use it, Playwright searches again from the start. This is why it stays correct when the page re-renders.

Order of priority, following how a user sees the page:

| Priority | Locator | When |
|---|---|---|
| 1 | `getByRole('button', { name })` | Buttons, links, inputs, tables, dialogs |
| 2 | `getByLabel`, `getByPlaceholder` | Input fields in a form |
| 3 | `getByText` | Non-interactive content |
| 4 | `getByTestId` | The developer added an id for tests |
| 5 | CSS / XPath | When there is no other way |

**Strict mode**: an action must match **exactly one** element. If it matches more, you get an error. Do not rush to add `.first()`. This error is telling you that your description is not clear enough.

**Dynamic ids** such as `__input27` are generated by the UI framework and change on every load. Never hard-code them.
@code
Chaining: narrow down from a big container to a small element.

```ts
const card = page
  .getByTestId('inventory-item')
  .filter({ hasText: 'Sauce Labs Backpack' });

await expect(card).toHaveCount(1);                            // make sure there is exactly one card
await card.getByRole('button', { name: 'Add to cart' }).click();
```

Find a row in a table by its business key:

```ts
const row = page
  .getByRole('row')
  .filter({ has: page.getByRole('cell', { name: 'TC-02', exact: true }) });

await expect(row.getByRole('cell').nth(1)).toHaveText('FAIL');
```

- `filter({ hasText })`: the element *contains* the text. A loose match.
- `filter({ has })`: the element *contains another locator*. More precise.
- `nth(1)`: the second column, because counting starts from 0. A column position is acceptable. A row position usually is not.

An open dialog:

```ts
const dialog = page.getByRole('dialog');
await dialog.getByRole('button', { name: 'Save', exact: true }).click();
```

Limiting the search to `dialog` stops you from clicking the Save button on the page behind it.

```ts bad
page.locator('#__xmlview2--__button14');
page.locator('div > div:nth-child(3) > span > button');
page.getByRole('button').first();
```

```ts good
page.getByRole('dialog').getByRole('button', { name: 'Confirm' });
```

**Let a tool suggest locators.** `codegen` opens a browser and writes code while you click:

```bash
npx playwright codegen --test-id-attribute=data-test https://www.saucedemo.com
```

Use the **Pick locator** button to see which locator Playwright would choose for an element, and ask yourself why. Treat the recorded code as a draft: remove the extra clicks, narrow weak locators, and add the checks. A recording knows what you did, not what you wanted to prove.
@practice
[B] On Sauce Demo, write locators for: the username field, the Login button, the cart icon, the price of "Sauce Labs Onesie".
[I] Write `productCard(page, name)` that returns the card of exactly one product. Try it with a name that is part of another name. How do you avoid picking the wrong one?
?? Use `filter({ has: page.getByText(name, { exact: true }) })`.
[A] A function that selects a value in a dropdown uses `startsWith(value)` as a fallback. Write an example of data that makes it pick the wrong item while the test still PASSES, then suggest a fix.
?? The list contains `10` and `1`. You ask for `1` just when the item `1` has not finished loading.
@quiz
Q: Error "strict mode violation: resolved to 3 elements". What is the best way to handle it?
- Add .first()
* Narrow the locator until only the element you need is left
- Increase the timeout
> `.first()` is right only when "the first element" has a real business meaning.
Q: Why do you not need `await` when you write `const btn = page.getByRole('button')`?
> It is only a description. No search happens until you click, read or check something.
@real
In an enterprise UI there can be several dialogs stacked on top of each other. Frameworks usually pick the dialog that is **visible and opened last**. This is one case where `.last()` has a clear business reason. `getByRole` already ignores hidden elements. For other locators, add `.visible()` first (from version 1.63; before that, `.filter({ visible: true })`).
@summary
- Prefer the way a user recognises the element.
- Narrow the scope. Do not select by random position.
- A strict mode error is a useful warning.
@more
- [Locators](https://playwright.dev/docs/locators): all locator types, filters and strictness
- [Best practices](https://playwright.dev/docs/best-practices): why to prefer what the user sees
- [Test generator](https://playwright.dev/docs/codegen): recording and picking locators

# L17 | Actions and auto-wait | 6 hours
@goal
- Say what Playwright checks before a click.
- Choose correctly between `fill`, `pressSequentially` and `press`.
- Know what auto-wait does **not** do.
@theory
Before `click()`, Playwright automatically waits until the element is:
1. exactly one,
2. visible,
3. stable (not running an animation),
4. able to receive the click (not covered by another layer),
5. enabled,
6. not inside an area that the page has switched off with the `inert` attribute, such as the page behind an open dialog (from version 1.65).

`fill()` requires the element to be visible, enabled, editable and not `inert`.

**`press()` and `pressSequentially()` skip these checks.** They only focus the element and send keys. On a read-only field nothing is typed, and you get no error. Check `toBeEditable()` before, or the value after.

**Auto-wait knows nothing about the business.** It does not know whether the total has been recalculated, whether data is saved, or whether a list has been filtered again. You must wait for those with an explicit check.

**`force: true`** skips most of the checks above: animation, covered by another layer, enabled. The element must still be unique and visible. A real user cannot click a covered button, but your test can. That hides a bug.
@code
| What you need | Use | Note |
|---|---|---|
| Type normal text | `fill('abc')` | Fast, replaces the whole content |
| Suggestion box that needs each key | `pressSequentially('abc')` | Fires an event for each character |
| Enter, Tab, Escape | `press('Enter')` | Tab leaves the field and triggers the calculation |
| Checkbox | `check()`, `uncheck()` | Safe to run many times |
| A real HTML `<select>` | `selectOption('lohi')` | Not for custom-drawn dropdowns |

```ts
test('sort prices from low to high', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  await page.getByTestId('product-sort-container').selectOption('lohi');
  await expect(page.getByTestId('inventory-item-price').first()).toHaveText('$7.99');

  const texts = await page.getByTestId('inventory-item-price').allTextContents();
  const prices = texts.map((t) => Number(t.replace('$', '')));
  expect(prices.length).toBeGreaterThan(1);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});
```

1. Choose the sort order.
2. `toHaveText` **retries automatically**: this is the signal that the list has finished sorting.
3. `allTextContents()` reads **once, without waiting**. That is why step 2 must come before it.
4. Check the count first, so an empty list is not treated as correctly sorted.
5. `[...prices]` makes a copy, because `sort` changes the original array.

A custom-drawn dropdown (not a `<select>`):

```ts
await page.getByRole('combobox', { name: 'Country' }).click();
await page.getByRole('option', { name: 'Vietnam', exact: true }).click();
```

```ts bad
await page.getByRole('button', { name: 'Submit' }).click({ force: true });
```

```ts good
// click() itself waits until the loading layer no longer covers the button
await page.getByRole('button', { name: 'Submit' }).click();
```
@practice
[B] Automate this: log in, add 2 products, open the cart, remove 1 product.
[I] Write tests for all 4 sort orders. The order comparison is a pure function, so keep it separate.
[A] Find a place in a real framework that triggers an event by code instead of a click. Name one bug that a user would hit but that this test cannot detect.
@quiz
Q: After you click "Filter", you call `allTextContents()` right away and get the old list. Why?
- Playwright has a bug
* This function reads immediately and does not wait for the list to update
- You need force: true
> First wait for a sign of the new result, then read.
Q: A discount code is applied only when you leave the input. After `fill()` the total does not change. What do you add?
> Leave the field like a user: `await input.press('Tab')`, then check the total.
@real
This boundary is often misunderstood: Playwright waits for the **element to be ready**, and you must wait for the **business to finish**.
@summary
- Auto-wait takes care of the element. You take care of the business.
- `fill` is the default. Use `pressSequentially` when you need each key.
- `force` is usually a sign that you do not yet understand why the click is blocked.
@more
- [Auto-waiting](https://playwright.dev/docs/actionability): the table of checks for each action
- [Actions](https://playwright.dev/docs/input): examples for every kind of input

# L18 | Assertion | 6 hours
@goal
- Use web-first assertions instead of reading a value and then comparing.
- Write negative checks that you can trust.
- Choose correctly between `expect`, `expect.soft`, `expect.poll` and `toPass`.
@theory
There are two kinds of `expect`:

| Kind | Example | Retries automatically? |
|---|---|---|
| Web-first, takes a locator/page | `await expect(locator).toHaveText('x')` | **Yes** |
| Plain value | `expect(total).toBe(30)` | No |

How to recognise them: the web-first kind always needs `await`.

**Negative checks easily give a false PASS.** "No error message is visible" is true immediately, because the page has not had time to respond. The right way: first wait for a **positive sign** that processing is done, and only then check that something is absent.

**Positive control**: proof that the feature *can* work. If you check "an expired code gives no discount", prove on the same screen that a valid code does. Without that, a discount feature that is switched off also makes the test PASS.
@code
```ts
// Content and state
await expect(page.getByTestId('title')).toHaveText('Products');   // matches the whole text
await expect(page.getByTestId('title')).toContainText('Prod');    // contains part of the text
await expect(page.getByLabel('Email')).toHaveValue('a@b.com');
await expect(page.getByRole('button', { name: 'Save' })).toBeDisabled();
await expect(page.getByRole('row')).toHaveCount(5);
await expect(page).toHaveURL(/inventory/);
```

Check many fields without stopping at the first error:

```ts
await expect.soft(page.getByTestId('subtotal-label')).toContainText('$29.99');
await expect.soft(page.getByTestId('tax-label')).toContainText('$2.40');
// the test still FAILS at the end if any soft check is wrong
```

Wait for a value that is not on the UI:

```ts
await expect.poll(() => getOrderStatus(id), { timeout: 60_000 }).toBe('APPROVED');
```

Retry a whole block:

```ts
await expect(async () => {
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.getByTestId('status')).toHaveText('Done', { timeout: 1_000 });
}).toPass({ timeout: 30_000 });
```

Put only actions that are **safe to repeat** inside `toPass`. Do not put a Submit button in it.

Watch the time limits. `expect.poll` uses the expect timeout if you do not set one. `toPass` has **no limit of its own**, so always give it a `timeout`. Both are still stopped by the test timeout (L15): for a 60-second wait, raise that first with `test.setTimeout()`.

**Check a whole area at once.** An *aria snapshot* describes the area by role, name and order, the way a screen reader sees it:

```ts
await expect(page).toMatchAriaSnapshot(`
  - textbox "Username"
  - textbox "Password"
  - button "Login"
`);
```

Elements you do not list are ignored, so the check does not break at every small change.

A *visual comparison* compares pixels. Use it for things text cannot show, such as layout and color:

```ts
await expect(page.getByRole('button', { name: 'Login' })).toHaveScreenshot('login-button.png');
```

The first run saves the reference image and **fails on purpose**. Look at the image, commit it, then run again. Fonts and drawing differ between operating systems and browser versions, so create the reference images in the same environment that runs the tests, usually CI. Run `--update-snapshots` only after you have looked at the difference.

```ts bad
const text = await page.getByTestId('title').textContent();
expect(text).toBe('Products');            // reads once, no retry
await expect(page.getByText('Error')).toBeHidden();   // true even when processing is not finished
```

```ts good
await expect(page.getByTestId('title')).toHaveText('Products');
await expect(page.getByText('Saved')).toBeVisible();  // processing is done
await expect(page.getByText('Error')).toBeHidden();   // now this means something
```
@practice
[B] Write a test for `locked_out_user`: it sees the exact error message and does **not** reach the products page.
[I] On the checkout page: recalculate the item total + tax from the UI and compare it with the displayed total. Be careful with decimal rounding errors.
?? `toBeCloseTo(value, 2)`.
[A] Pick one of your real negative cases ("no discount when..."). Rewrite the steps with a positive control. Which result is FAIL, and which is "cannot conclude"?
@quiz
Q: Which line retries automatically?
- expect(await loc.textContent()).toBe('x')
* await expect(loc).toHaveText('x')
- expect(await loc.isVisible()).toBe(true)
> The other two read the value once and only then compare.
Q: The discount feature is switched off. The test "an expired code gives no discount" gives PASS. What is this test missing?
> A positive control: proof that a valid code gives a discount. Without it, the PASS proves nothing.
@real
The QA skill of "clear evidence" shows most strongly here. If the screen is already in the expected state before you do anything, the correct result is **INCONCLUSIVE**, not PASS.
@summary
- Prefer `await expect(locator)`.
- Negative checks: wait for the done signal first.
- A PASS has value only when there is a positive control.
@more
- [Assertions](https://playwright.dev/docs/test-assertions): the full list, soft checks, poll and toPass
- [Snapshot testing](https://playwright.dev/docs/aria-snapshots): the aria snapshot format and matching rules
- [Visual comparisons](https://playwright.dev/docs/test-snapshots): reference images and allowed difference

# L19 | Debugging with a method | 6 hours
@goal
- Find the cause from the error message and the stack trace.
- Use UI mode, the Inspector and the trace viewer.
- Follow a process. Do not guess.
@theory
A process with 6 steps:
1. **Read the whole error message.** What error, which line, what is it waiting for?
2. **Reproduce** it with only that test.
3. **Look at the page at the moment of failure** using the trace.
4. **Make one hypothesis.** "I think the dialog has not opened yet."
5. **Check the hypothesis** with a single change.
6. **Fix the cause**, then run again many times to confirm.

Reading Playwright errors:

| Message | Usually means |
|---|---|
| `waiting for getByRole(...)` | Not found: wrong locator, wrong page, or not loaded yet |
| `strict mode violation` | The locator matches many elements |
| `element intercepts pointer events` | Another layer is covering it |
| `Test ended` | The test finished while a command was still running: usually a missing `await` |
| `Target page, context or browser has been closed` | The page was closed earlier, by your code, by the app or by a crash. If nobody closed it, suspect a missing `await` here too |
| `Test timeout of 30000ms exceeded` | Look at which step was running. Do not just raise the timeout |

The **trace** is the black box of a test: every action, the DOM before and after, the network and the console. For a failure on CI, this is the number one tool.
@code
```bash
npx playwright test -g "checkout" --debug      # Inspector, step by step
npx playwright test --ui                       # review the time of each action
npx playwright test --trace on                 # always record a trace
npx playwright show-trace test-results/.../trace.zip
npx playwright test -g "checkout" --repeat-each=10   # check stability
```

Pause in the middle of a test to try locators:

```ts
await page.pause();   // opens the Inspector; needs --headed, and remove it before you commit
```

Example analysis:

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('shopping-cart-badge')
Expected: "2"
Received: "1"
Timeout:  10000ms

  > 18 |   await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
```

- The badge was found, so the locator is correct.
- It waited 10 seconds, so slowness is not the cause.
- It received "1": only one product was added. Open the trace and check whether the second click hit the right button.

You just ruled out two hypotheses only by **reading**.

```ts bad
// "It fails often, so raise it to be safe"
test.setTimeout(300_000);
await page.waitForTimeout(3000);
```

```ts good
// Cause: the dialog opens empty, and the Yes button does nothing until the order has loaded
const dialog = page.getByRole('dialog');
await expect(dialog.getByRole('heading', { name: 'Confirm order 1042' })).toBeVisible();
await dialog.getByRole('button', { name: 'Yes' }).click();
```
@practice
[B] Write a wrong locator on purpose. Note what each line of the error message means.
[I] Take 3 broken tests and find the cause **from the trace only**, without changing code. For each failure, write one sentence for the hypothesis and one sentence for the evidence.
?? Ask a colleague or mentor to break them for you: one locator error, one missing-wait error, one data error.
[A] Take one of your recent FAIL cases. Write a debug log using the 6 steps. Which step did you often skip before?
@quiz
Q: A `click` fails with "Test ended", although the button is on the page. What do you suspect first?
* A missing await on some command
- Slow network
- Chrome is too old
> Nobody waited for the click, so the test function finished first and Playwright stopped the command. Look for a Playwright call without `await` near the reported line.
Q: Why do you change only one thing at a time when you debug?
> If you change three things and the test PASSES, you do not know which one fixed it, and you may leave two useless changes behind.
@real
When a night run has 30 failed tests, do not debug them one by one. Group them by error message first: 25 identical errors usually have one cause, for example an expired login session.
@summary
- Read the error first, touch the code later.
- The trace shows the truth at the moment of failure.
- One hypothesis, one change.
@more
- [Debugging tests](https://playwright.dev/docs/debug): the Inspector, VS Code and browser tools
- [Trace viewer](https://playwright.dev/docs/trace-viewer): what each tab of a trace shows
- [UI mode](https://playwright.dev/docs/test-ui-mode): running and inspecting tests step by step

# L20 | From a failed test to a bug report | 2 hours
@goal
- Know what to check before you report a bug from an automated test.
- Write a bug report that a developer can reproduce right away.
- Choose the right evidence from the trace, screenshots and logs.
@theory
A failed test is a **signal**, not yet a bug. After a few false reports, developers stop trusting your results.

**Four things to do before you report**
1. **Open the trace** (L19): did the test really do what you think it did?
2. **Repeat it by hand** with the same data, the same account and the same environment.
3. **Make it smaller**: remove steps one by one until the fewest steps still show the bug.
4. **Look for duplicates**: has someone already reported it?

**A good bug report has:**

| Part | The question it answers |
|---|---|
| Title | What is wrong, where, and when? |
| Environment | Which version, which browser, which user role? |
| Precondition | What data must exist? |
| Steps | How do I see the bug? |
| Expected result | How should it be, based on which requirement? |
| Actual result | How is it now? |
| Evidence | Screenshot, video, trace, request and response |
| Severity | How does it affect users? |

**Severity and priority are different.** Severity is the size of the impact. Priority is how soon it must be fixed. A spelling mistake in the company name on the home page: low severity, high priority.
@code
Do not paste the test log into the bug. A developer needs to know what the *user* sees:

```text
AVOID
Title: Checkout test failed
Text:  expect(locator).toHaveText(expected) failed
       Expected: "$32.39"  Received: "$32.40"
```

```text
PREFER
Title: [Checkout] Total is 0.01 too high when the tax has 3 decimals
Environment: QA, version 2.4.1, Chrome, customer account
Precondition: the cart has 1 product with price 29.99
Steps:
  1. Open the cart, click Checkout
  2. Enter the delivery details, click Continue
Expected: total = 32.39 (tax 2.3992 is rounded to 2.40? requirement is unclear)
Actual: total = 32.40
Frequency: 5 out of 5
Evidence: screenshot, response of POST /orders
```

The example above still has one mistake: the *expected* part has a question mark. **If you are not sure what is correct, ask first and report later.**

Let the test collect evidence by itself when it fails:

```ts
export default defineConfig({
  use: {
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
});
```

Link the bug id to a test with a known bug, and keep the correct expectation (L38):

```ts
test('the total is rounded correctly', {
  annotation: { type: 'issue', description: 'BUG-123' },
}, async ({ page }) => {
  test.fail();   // expected to fail until the bug is fixed
  // the CORRECT expectation goes here
});
```

**Check what is inside before you attach a trace.** It can contain cookies, tokens and user data.
@practice
[B] Rewrite the bug report "Cannot log in, fix now" as a complete one. Make reasonable assumptions and mark which details are assumptions.
[I] Log in to Sauce Demo as `problem_user`, find a bug and write a bug report. Reduce it to the fewest steps.
?? Compare with the behavior of `standard_user` to get the *expected* part.
[A] Take one of your failing tests. Write one page: which evidence rules out the script, the data and the environment, and only then the bug report.
@quiz
Q: A test fails in 1 of 10 runs. What comes first?
- Report a bug right away with high severity
* Open the trace of the failed run and compare it with a passed run
- Add retries and forget about it
> It can be a waiting mistake in the test, but also a real race condition in the product. The trace helps you tell them apart.
Q: Which title is best?
- Cart bug
- Test cart-03 failed
* [Cart] After removing the last product, the total still shows the old price
> Reading the title tells you what is wrong, where and when.
Q: When is severity low but priority high?
> The functional impact is small but it must be fixed at once, for example a wrong brand name on the home page before the launch day.
@real
A good bug report saves everybody time. A quick self-check: give it to a colleague who knows nothing about the feature. If they can reproduce the bug without asking you anything, the report is good.
@summary
- A failed test is a signal: confirm it by hand before you report.
- Write from the user's point of view, do not paste the test log.
- Not sure what is correct? Ask first.
@more
- [ISTQB CTFL 4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf): section 5.5 on defect management and the content of a defect report.
- [Playwright: Trace viewer](https://playwright.dev/docs/trace-viewer-intro): read a trace to collect evidence.
- [Playwright: Annotations](https://playwright.dev/docs/test-annotations): link a bug id and mark a test as expected to fail.

# L21 | Hard interactions | 6 hours
@goal
- Handle dialogs, tables, upload, download, new tabs, iframes and toasts.
- Choose the right kind of wait for each one.
@theory
Most hard interactions belong to one of two groups:

1. **Events** (download, new tab, browser dialog): you must *register the wait before* you click (L11).
2. **Separate areas** (iframe, dialog, table): you must *narrow the scope* before you search (L16).

A **browser dialog** (`alert`, `confirm`) is different from an **HTML dialog**. Playwright closes a browser dialog automatically if you do not handle it, which means `confirm` receives "Cancel". An HTML dialog is a normal element. Use `getByRole('dialog')`.

A **toast** disappears after a few seconds. `expect(toast).toBeVisible()` works well if you call it right after the action. If other steps come after it, check the toast first.
@code
**Upload**

```ts
await page.getByLabel('Choose file').setInputFiles('test-data/invoice.pdf');

// Create the file inside the test, no file on disk needed
await page.getByLabel('Choose file').setInputFiles({
  name: 'empty.txt',
  mimeType: 'text/plain',
  buffer: Buffer.from(''),
});
```

**Download and check the content**

```ts
const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: 'Export' }).click();
const download = await downloadPromise;

expect(download.suggestedFilename()).toMatch(/\.csv$/);
const file = test.info().outputPath('export.csv');
await download.saveAs(file);
const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/);   // Windows files end lines with \r\n
expect(lines[0]).toBe('id,name,price');
```

**New tab**

```ts
const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Open report' }).click();
const report = await popupPromise;
await expect(report).toHaveTitle(/Report/);
```

**Browser dialog**

```ts
let message = '';
page.once('dialog', async (dialog) => {
  message = dialog.message();
  await dialog.accept();
});
await page.getByRole('button', { name: 'Delete' }).click();
expect(message).toContain('Delete');
```

Keep `expect` **outside** the handler. If it fails inside, nobody answers the dialog, and the click hangs until the test times out.

**Iframe**

```ts
const frame = page.frameLocator('iframe[title="Editor"]');
await frame.getByRole('textbox').fill('Content');
```

**Read a table into data**

```ts
const rows = page.getByRole('row').filter({ has: page.getByRole('cell') }); // skip the header row
await expect(rows).not.toHaveCount(0);
const data = await rows.evaluateAll((trs) =>
  trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.innerText.trim())),
);
```

`evaluateAll` runs **inside the browser** and reads the whole table in one go. It is much faster than reading cell by cell.
@practice
[B] On the page `the-internet.herokuapp.com/upload`, upload a file created from a `Buffer` and check that the file name is displayed.
?? This file input has no label, so `getByLabel` finds nothing. This is the "no other way" case in L16: `locator('input[type="file"]')`. It matches two elements, because the drag-and-drop area has its own hidden input. Narrow it to the one inside the form.
[I] On `the-internet.herokuapp.com`, automate: `/javascript_alerts` (both OK and Cancel) and `/windows`.
[A] Write `readTable(page)` that returns an array of objects whose keys are the column headers. Use it to find a row by its code, not by its position.
?? Read the headers first, then use `Object.fromEntries(headers.map((h, i) => [h, cells[i]]))`.
@quiz
Q: You click Delete, the test PASSES, but the record is still there. The page uses `confirm()`. Why?
> Without a handler, Playwright closes the dialog automatically, which is the same as clicking Cancel. You need `page.once('dialog', ...)` **before** the click.
Q: What is the right way to catch a download?
- click, then waitForEvent
* waitForEvent (not awaited yet), click, then await
- waitForTimeout after the click
> If you register first, you cannot miss the event.
@real
A mass-processing feature usually works like this: download a sample Excel file, fill in the data, upload it, wait for the status, download the result. That is download + upload + polling put together.
@summary
- Events: register first, click after.
- Separate areas: narrow the scope first.
- Check the content of the file, not only that the download finished.
@more
- [Dialogs](https://playwright.dev/docs/dialogs): accept, dismiss and the automatic behavior
- [Downloads](https://playwright.dev/docs/downloads): catching and saving a file
- [Pages](https://playwright.dev/docs/pages): new tabs and popups
- [Frames](https://playwright.dev/docs/frames): finding elements inside an iframe

# G2 | Mini-project and Gate 2 | End of week 11
@project
### Project: a UI test suite for a shop (Sauce Demo)
Write **12 tests**, with at least 4 negative tests.

| Group | Suggested cases |
|---|---|
| Login | Success, locked out, wrong password, empty fields |
| Products | 4 sort orders, content matches the detail page |
| Cart | Add, remove, the number on the icon |
| Checkout | Success, missing information, total calculation |

**Acceptance conditions**
1. No `waitForTimeout`, no `force: true`, and no `.first()` without a reason.
2. Every test can run alone and in any order.
3. `npx playwright test --repeat-each=5` has no failed run.
4. Every test proves exactly what its name says.
@gate
Do it yourself, without AI.
- Score 80/100 or more on the **end-of-phase test** (last entry of the lesson list): live coding, a timer and automatic grading.
- Automate an 8-step flow you have never seen before, in 90 minutes.
- Find the cause of 3 broken tests from the trace only.
- Explain why each of your locators is stable.

**You pass when:** you can call yourself someone who can *write tests*, not only run tests.
