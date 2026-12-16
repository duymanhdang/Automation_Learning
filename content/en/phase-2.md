# L13 | Test runner and the browser model | 6 hours
@goal
- Tell the difference between browser, context and page.
- Read and understand `playwright.config.ts`.
- Run exactly the test you need from the command line.
@theory
```text
Browser   (one Chrome process)
 └─ Context   (an "incognito profile": its own cookies and login)
     └─ Page   (one tab)
```

Playwright creates a **new context for every test**. So one test cannot see the cookies of another test. If you need two users at the same time, you open two contexts.

The **test runner** finds the `*.spec.ts` files, gives them to **workers** (processes that run in parallel), runs them and builds a report. By default, files run in parallel. Tests inside one file run one after another in the same worker. When a test fails, the worker is discarded and a new worker is created, so **do not let a later test depend on a variable from an earlier test**.

**Four kinds of timeout**

| Kind | Default | Applies to |
|---|---|---|
| Test timeout | 30 seconds | A whole test |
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
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'] } }],
});
```

- `baseURL`: lets you write `page.goto('/')`. You change the environment in one place only.
- `testIdAttribute`: this site uses the `data-test` attribute instead of the default `data-testid`.
- `trace: 'retain-on-failure'`: records every step, and keeps the record only when the test fails.
- `projects`: one way of running. You can list several browsers, or a project that logs in first.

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
> This is on purpose, so that tests stay independent. You will learn how to reuse a login session in L26.
Q: Does `retries: 2` fix an unstable test?
> No. It only hides the symptom. A test that PASSES on a retry is marked "flaky". That is your list of things to investigate.
@real
When many tests switch the same shared setting on and off on the server, running them in parallel gives wrong results. Many projects must use one worker for this reason, not because Playwright is slow.
@summary
- Context = a separate session; page = a tab.
- Tests must not depend on each other.
- Know the four kinds of timeout before you raise any number.

# L14 | Locator | 6 hours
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
In an enterprise UI there can be several dialogs stacked on top of each other. Frameworks usually pick the dialog that is **visible and opened last**. This is one case where `.last()` has a clear business reason.
@summary
- Prefer the way a user recognises the element.
- Narrow the scope. Do not select by random position.
- A strict mode error is a useful warning.

# L15 | Actions and auto-wait | 6 hours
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
5. enabled.

`fill()` requires the element to be visible, enabled and editable.

**Auto-wait knows nothing about the business.** It does not know whether the total has been recalculated, whether data is saved, or whether a list has been filtered again. You must wait for those with an explicit check.

**`force: true`** skips the checks above. A real user cannot click a covered button, but your test can. That hides a bug.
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
await expect(page.getByRole('progressbar')).toBeHidden();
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

# L16 | Assertion | 6 hours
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

# L17 | Debugging with a method | 6 hours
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
| `Target page, context or browser has been closed` | Usually a missing `await`, or the test has timed out |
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
await page.pause();   // opens the Inspector here; remember to remove it before you commit
```

Example analysis:

```text
Error: expect(locator).toHaveText(expected) failed
Locator: getByTestId('shopping-cart-badge')
Expected string: "2"
Received string: "1"
Timeout: 10000ms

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
// Cause: the dialog has an opening animation, and the click hit the backdrop
const dialog = page.getByRole('dialog');
await expect(dialog.getByRole('heading', { name: 'Confirm' })).toBeVisible();
await dialog.getByRole('button', { name: 'Yes' }).click();
```
@practice
[B] Write a wrong locator on purpose. Note what each line of the error message means.
[I] Take 3 broken tests and find the cause **from the trace only**, without changing code. For each failure, write one sentence for the hypothesis and one sentence for the evidence.
?? Ask a colleague or mentor to break them for you: one locator error, one missing-wait error, one data error.
[A] Take one of your recent FAIL cases. Write a debug log using the 6 steps. Which step did you often skip before?
@quiz
Q: "Target page has been closed" appears in the middle of a test, and nobody closed the page. What do you suspect first?
* A missing await on some command
- Slow network
- Chrome is too old
> The test finished before the command did, so Playwright closed the page, and then that command reported the error. Also check whether the test timed out.
Q: Why do you change only one thing at a time when you debug?
> If you change three things and the test PASSES, you do not know which one fixed it, and you may leave two useless changes behind.
@real
When a night run has 30 failed tests, do not debug them one by one. Group them by error message first: 25 identical errors usually have one cause, for example an expired login session.
@summary
- Read the error first, touch the code later.
- The trace shows the truth at the moment of failure.
- One hypothesis, one change.

# L18 | Hard interactions | 6 hours
@goal
- Handle dialogs, tables, upload, download, new tabs, iframes and toasts.
- Choose the right kind of wait for each one.
@theory
Most hard interactions belong to one of two groups:

1. **Events** (download, new tab, browser dialog): you must *register the wait before* you click (L11).
2. **Separate areas** (iframe, dialog, table): you must *narrow the scope* before you search (L14).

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
const lines = fs.readFileSync(file, 'utf8').trim().split('\n');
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
page.once('dialog', async (dialog) => {
  expect(dialog.message()).toContain('Delete');
  await dialog.accept();
});
await page.getByRole('button', { name: 'Delete' }).click();
```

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

# G2 | Mini-project and Gate 2 | End of week 10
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
- Automate an 8-step flow you have never seen before, in 90 minutes.
- Find the cause of 3 broken tests from the trace only.
- Explain why each of your locators is stable.

**You pass when:** you can call yourself someone who can *write tests*, not only run tests.
