# L36 | page.evaluate and SAP UI5 | 8 hours
@goal
- Explain the two worlds: Node and the browser.
- Pass data through `page.evaluate` the right way.
- Find and read UI5 controls, and know when not to use this approach.
@theory
**Two separate worlds** (remember L01):

| | Node (test code) | Browser (web page) |
|---|---|---|
| Has | `fs`, test variables, Playwright | `document`, `window`, `sap` |
| Does not have | `document` | `fs`, test variables |

`page.evaluate(fn, arg)` sends the **text of the function** to the browser to run. That function cannot see variables outside it. If you need a value, pass it through `arg`. The return value must be plain data: an object, a string, a number. If you return a DOM element or a function, you get no error, only something useless such as the text `ref: <Node>` or `undefined`. To keep a reference to an element, use a locator, or `evaluateHandle`.

**SAP UI5** draws the UI from **controls** (Button, Input, Select...). Each control has an id, properties and events, and it generates HTML. Auto-generated ids like `__input12` change between runs. But the *control type, the label, and the id suffix set by the developer* are stable.

**Real click or fire an event?**

| | Real click | Fire a UI5 event (`firePress`) |
|---|---|---|
| Behaves like a user | Yes | No |
| Detects a covered button | Yes | **No** |
| Stable with complex controls | Sometimes hard | Good |

Rule: use a real click for the behavior you are **testing**. For **setup**, you can use events. If you must use events, check visibility and enabled state yourself first.
@code
The classic mistake and the fix:

```ts bad
const label = 'Name';
await page.evaluate(() => {
  return document.querySelector(`[aria-label="${label}"]`);  // label is not defined
});
```

```ts good
const value = await page.evaluate((label) => {
  const el = document.querySelector<HTMLInputElement>(`[aria-label="${label}"]`);
  return el?.value ?? null;          // return data, not the element
}, 'Name');
```

A small UI5 page for practice. Save it as `ui5.html`:

```html
<!DOCTYPE html>
<html>
<head>
  <script id="sap-ui-bootstrap" src="https://ui5.sap.com/resources/sap-ui-core.js"
    data-sap-ui-libs="sap.m" data-sap-ui-theme="sap_horizon" data-sap-ui-async="true"
    data-sap-ui-on-init="start"></script>
  <script>
    window.start = function () {
      sap.ui.require(['sap/m/Input', 'sap/m/Button', 'sap/m/Text', 'sap/m/VBox'],
        function (Input, Button, Text, VBox) {
          var out = new Text('result');
          var input = new Input('qty', { value: '1' });
          var btn = new Button({ text: 'Submit', press: function () {
            out.setText('Sent: ' + input.getValue());
          }});
          new VBox({ items: [input, btn, out] }).placeAt('content');
        });
    };
  </script>
</head>
<body class="sapUiBody" id="content"></body>
</html>
```

This page starts with a global function (`start`) to keep the sample in one file. A real UI5 application starts from a module: `data-sap-ui-on-init="module:my/app/main"`.

Read and control a control:

```ts
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, expect } from '@playwright/test';

test('control a UI5 control', async ({ page }) => {
  await page.goto(pathToFileURL(path.resolve('ui5.html')).href);

  // Type like a user: the real input has the "-inner" suffix
  await page.locator('#qty-inner').fill('5');
  await page.locator('#qty-inner').press('Tab');

  // Read the state from the control, not from the DOM
  const state = await page.evaluate((id) => {
    const Element = (window as any).sap.ui.require('sap/ui/core/Element');
    const c = Element.getElementById(id);
    return c ? { type: c.getMetadata().getName(), value: c.getValue(), editable: c.getEditable() } : null;
  }, 'qty');
  expect(state).toEqual({ type: 'sap.m.Input', value: '5', editable: true });

  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.locator('#result')).toHaveText('Sent: 5');
});
```

**UI5 version.** `Element.getElementById` exists from UI5 1.119. To walk all controls, use the module `sap/ui/core/ElementRegistry` (from 1.120). Older projects use `sap.ui.getCore().byId(id)` and `sap.ui.core.Element.registry`. These old ways are marked as deprecated, so check the UI5 version of the application before you write a helper.

A helper that selects many values, the safe version:

```ts
async function selectKeys(page: Page, controlId: string, keys: string[]): Promise<void> {
  const missing = await page.evaluate(([id, wanted]) => {
    const Element = (window as any).sap.ui.require('sap/ui/core/Element');
    const c = Element.getElementById(id);
    const available: string[] = c.getItems().map((i: any) => i.getKey());
    const notFound = wanted.filter((k) => !available.includes(k));
    if (notFound.length) return notFound;          // nothing was changed
    c.setSelectedKeys(wanted);
    c.fireSelectionFinish({ selectedItems: c.getSelectedItems() });
    return [];
  }, [controlId, keys] as const);
  if (missing.length) throw new Error(`Missing values: ${missing.join(', ')}`);
}
```
@practice
[B] Use `page.evaluate` to read the page title and the number of buttons. Then rewrite it with locators. When should you choose each way?
[I] Add a `sap.m.Select` with 3 items to the UI5 page. Write a helper that selects by text and throws an error when the item does not exist.
?? After `setSelectedItem`, you must call `fireChange` yourself, because changing the value in code does not fire the event.
[A] In a helper that selects many values, a code that does not exist is silently skipped. Write a test that proves this creates a false PASS, then fix it.
@quiz
Q: Why does `page.evaluate(() => fs.readFileSync('a.txt'))` fail?
> The function runs in the browser, where `fs` does not exist. Read the file in Node, then pass the content in through a parameter.
Q: You test the Submit button with `firePress()` and it PASSES. A user says they cannot click it. Why?
* The button is covered by another layer, and firePress ignores that
- The browser is too old
- Missing await
> Firing an event does not check whether the element can be interacted with. This is the price of stability.
@real
The core of a framework for UI5 is usually one class that wraps these actions: wait for idle, find a control by label, select an item, read the state. All page objects stand on that layer, so one silent bug here affects every test.
@summary
- `evaluate` runs in the browser, and data goes in through parameters.
- Find controls by type and label, not by auto-generated id.
- For the behavior you test, prefer to act like a user.
@more
- [Playwright: Evaluating JavaScript](https://playwright.dev/docs/evaluating): more ways to pass arguments and handles into the page.
- [UI5: Use stable IDs](https://github.com/UI5/docs/blob/main/docs/03_Get-Started/use-stable-ids-79e910e.md): why generated ids change, with an example to show your developers.
- [UI5: Deprecated Core API](https://github.com/UI5/docs/blob/main/docs/04_Essentials/deprecated-core-api-798dd9a.md): what replaces each old `sap.ui.getCore()` call.

# L37 | Read a test from start to finish | 6 hours
@goal
- Follow one test through every layer of the framework.
- Draw the call path.
- Read unfamiliar code with a method, not from line 1.
@theory
Nobody understands a framework by reading file after file. Pick **one simple test** and follow it.

**The 5-pass method**
1. **Name and expectation**: what does this test prove?
2. **Main path**: which methods does it call, and in what order? Do not go into details yet.
3. **Go deep**: use *Go to Definition* (F12) to enter each method, and write down its layer.
4. **Data source**: where does each value come from? Config, scenario, or generated?
5. **Error path**: what happens when something is not found, times out, or fails the expectation?

VS Code shortcuts: `F12` go to definition, `Alt+←` go back, `Shift+F12` find usages, `Ctrl+P` open a file by name.

**Use AI to read code the right way**: write your own explanation first, then ask AI to *challenge* it. If you ask AI to explain right away, you only get a feeling that you understand.
@code
A small example: on the checkout page, choosing store pickup locks the address field.

```ts
// 1. data: describes the scenario
export const scenarios = [
  { id: 'DL-01', title: 'store pickup locks the address', option: 'pickup', expected: 'locked' },
  { id: 'DL-03', title: 'express delivery does not lock the address', option: 'express', expected: 'open' },
] as const;
```

```ts
// 2. flow: the business steps
export class DeliveryFlow {
  constructor(private readonly checkout: CheckoutPage) {}

  async choose(option: string): Promise<void> {
    await this.checkout.selectDelivery(option);
  }

  async addressState(): Promise<'locked' | 'open'> {
    return (await this.checkout.isEditable('Address')) ? 'open' : 'locked';
  }
}
```

```ts
// 3. spec: what we need to prove
for (const s of scenarios) {
  test(`${s.id} ${s.title}`, async ({ app }) => {
    const flow = new DeliveryFlow(app.checkout);
    await app.checkout.open();
    expect(await flow.addressState(), 'initial state').toBe('open');

    await flow.choose(s.option);
    await expect.poll(() => flow.addressState()).toBe(s.expected);
  });
}
```

The call path:

```text
spec DL-01
 ├─ fixture app           → already logged in, creates page objects
 ├─ CheckoutPage.open()   → navigate, wait until the form is ready
 ├─ DeliveryFlow.choose()
 │   └─ CheckoutPage.selectDelivery()
 │       └─ UI5 layer: find control by label → type → Enter → leave the cell
 ├─ expect.poll(DeliveryFlow.addressState)
 │   └─ CheckoutPage.isEditable() → page.evaluate → control.getEditable()
 └─ teardown             → evidence screenshot
```

**Now read the challenge.** DL-03 expects `open`, but the form is also `open` from the start. `expect.poll` PASSES on the very first read, maybe before the page even reacts. This test proves nothing. You need to wait for the UI to settle **and** a positive control (L18).
@practice
[B] For the example above, answer: where should the text `'Address'` live? If the label is renamed, how many places do you change?
[I] Pick the simplest test in a real framework. Draw the full path diagram, and write the file name and layer.
[A] Fix DL-03 so it really proves the address field stays open. Then find a case in the real framework with the same weakness.
?? After checking with `express`, choose `pickup` on the same page and confirm the address field is locked.
@quiz
Q: What is the first step when you read an unfamiliar framework?
- Read the whole core folder
* Pick one simple test and follow it
- Ask AI to summarize it and use that directly
> One complete path helps you understand what every layer is for.
Q: When does `expect.poll(...).toBe('open')` give a false PASS?
> When the initial state is already `open`. It is true immediately, before the system processes anything.
@real
This is the skill that lets you control code written by AI: follow the run path, ask "where does this value come from", "what if it is wrong", and "what does this PASS prove".
@summary
- Follow one test, do not read file by file.
- Ask for the source of each value and for the error path.
- Explain first by yourself, ask for a challenge after.
@more
- [VS Code: Code navigation](https://code.visualstudio.com/docs/editing/editingevolved): Go to Definition, Peek and the other ways to move through code.
- [VS Code: Debugging](https://code.visualstudio.com/docs/debugtest/debugging): stop at a breakpoint and watch the real values along the path.
- [Playwright: Fixtures](https://playwright.dev/docs/test-fixtures): the order in which fixtures are set up and torn down.

# L38 | Classify failures and flaky tests | 7 hours
@goal
- Classify a fail: product, test, data, environment.
- Find and fix the cause of flaky tests.
- Write logs and errors that help others investigate.
@theory
Every FAIL must answer: **whose fault is it?**

| Type | Sign | Action |
|---|---|---|
| Product | It is also wrong when done by hand | Create a bug, keep the correct expectation |
| Test | Correct by hand, the script is wrong | Fix the script |
| Data | Missing, or changed by someone else | Prepare it again, mark BLOCKED |
| Environment | 503, session expired, deploying | Run again when it is stable |

**Never change the expectation to make a test green.** For a known bug, keep the FAIL and attach the bug code.

**Flaky**: the same code, sometimes PASS and sometimes FAIL. Common causes:

| Cause | Fix |
|---|---|
| Not waiting for enough conditions | Wait for the business result (L12) |
| Tests depend on each other | Prepare your own data (L26) |
| Shared data is changed | Use separate data (L30) |
| Server cache | Know the cache time, wait for a sign that it is updated |
| Missing `await` | ESLint (L41) |
| Session expires midway | Check the session, log in again in setup |

**Retry** helps you tell "always fails" from "sometimes works". It is not a fix. Playwright labels a test that fails first and passes on a retry as **flaky**, and by default the run still succeeds. Read that list, or add `--fail-on-flaky-tests` so that nobody can ignore it.
@code
The classification process:

```text
FAIL
 ├─ Many tests fail the same way? → find the common cause first (session, server)
 ├─ Open the trace at the failing step
 ├─ Redo it by hand, with the same data
 │    ├─ Also wrong → PRODUCT → bug
 │    └─ Correct    → run the script 10 times
 │                    ├─ always fails      → TEST (locator, logic)
 │                    └─ sometimes fails   → FLAKY (waiting, data, cache)
```

Measure stability:

```bash
npx playwright test -g "DL-03" --repeat-each=20 --workers=1
npx playwright test -g "DL-03" --repeat-each=20 --workers=4   # exposes data conflicts
npx playwright test --shuffle   # random order: exposes tests that depend on each other
```

If it fails only with 4 workers, suspect shared data. `--shuffle` (Playwright 1.64 or later) prints a seed. Pass it back, `--shuffle <seed>`, to repeat the same order.

A useful log answers: what is being done, and with which data.

```ts
import { test } from '@playwright/test';

export async function submitOrder(form: FormPage, order: Order): Promise<string> {
  return test.step(`Submit order ${order.ref} (qty=${order.qty})`, async () => {
    const id = await form.submit();
    test.info().annotations.push({ type: 'order', description: id });
    return id;
  });
}
```

`test.step` and `annotations` show up right away in the HTML report, and are easier to find than `console.log`.

Mark a known bug:

```ts
test('total amount is rounded correctly', async ({ page }) => {
  test.fail(true, 'BUG-123: wrong rounding with 3 decimal places');
  // the CORRECT expectation is kept
});
```

`test.fail()` means "I know this test will fail". When the bug is fixed, Playwright reports *"expected to fail, but passed"*, which reminds you to remove this line. Think about it with your team: the report will show this test as **passed as expected**, so you still need a separate bug list to track it. It also accepts **any** failed check, so a second, new bug in the same test stays hidden.

```ts bad
throw new Error('Not found');
```

```ts good
throw new Error(`Order ${id} not found in the manager's inbox after 60s. Found: ${ids.join(', ') || '(empty)'}`);
```
@practice
[B] Classify 5 fail descriptions given by a mentor, each with one more piece of evidence to look for.
[I] Write a test that is flaky on purpose (data shared between two tests), prove it with `--repeat-each` and many workers, then fix it.
[A] Take the report of a real run with many FAILs. Group them by cause. How many FAILs are really product bugs?
@quiz
Q: A test fails. Done by hand with the same data, it is correct. The script fails 20 out of 20 times. Which type is this?
- Product
* Test
- Flaky
> It always fails and is correct by hand: the error is in the script. Also check where the script acts differently from a user.
Q: You just changed a setting but the test still sees the old behavior. What should you check before you create a bug?
> The server cache. Many systems keep the old configuration for some time. Confirm that time with the developer, wait for it to pass, then test again.
@real
People who read reports lose trust very fast. A few flaky tests that are ignored every day will make the whole team ignore a real bug too.
@summary
- Classify before you fix.
- Keep the correct expectation, even when there is a known bug.
- A good error says what you waited for and what you saw.
@more
- [Playwright: Retries](https://playwright.dev/docs/test-retries): what "flaky" means exactly, and when to retry later instead of right away.
- [Playwright: Parallelism](https://playwright.dev/docs/test-parallel#avoiding-shared-state-in-parallel-tests): recipes for removing shared state between tests.
- [Playwright: Trace viewer](https://playwright.dev/docs/trace-viewer): read each action of a failed test, before and after.

# L39 | Verdict and reporting | 6 hours
@goal
- Use `TestInfo`, annotations, attachments.
- Design a result system with more than PASS/FAIL.
- Write a simple reporter.
@theory
PASS/FAIL is not enough for QA. A more honest set of results:

| Verdict | Meaning | Shown in Playwright |
|---|---|---|
| PASS | Meets the expectation, and the effect is **observed** | Passed |
| FAIL | Does not meet the expectation | Failed |
| BLOCKED | A condition to run is missing | Skipped + reason |
| INCONCLUSIVE | It ran but proved nothing | Skipped + reason |
| ERROR | Script or environment error | Failed |

Rules:
1. **No evidence, no PASS.** An empty result list must be ERROR.
2. A test with many cases: record the result of each case, then take the worst status.
3. A crashed test must still have one line in the report. A case that disappears is more dangerous than a FAIL case.

**`TestInfo`** (`test.info()` or the second parameter of the test) gives you the name, status and output folder, and lets you attach evidence.
@code
```ts run
type Verdict = 'ERROR' | 'FAIL' | 'BLOCKED' | 'INCONCLUSIVE' | 'PASS';
const ORDER: Verdict[] = ['ERROR', 'FAIL', 'BLOCKED', 'INCONCLUSIVE', 'PASS'];

function worst(list: Verdict[]): Verdict {
  if (list.length === 0) return 'ERROR';        // no results = must not PASS
  return ORDER.find((v) => list.includes(v))!;
}

function judge(before: string, after: string, expected: string): Verdict {
  if (after !== expected) return 'FAIL';
  return before === expected ? 'INCONCLUSIVE' : 'PASS';   // was it already like this from the start?
}

console.log(worst([]));                          // => ERROR
console.log(worst(['PASS', 'BLOCKED']));         // => BLOCKED
console.log(judge('open', 'locked', 'locked'));  // => PASS
console.log(judge('locked', 'locked', 'locked')); // => INCONCLUSIVE
```

Connect to Playwright:

```ts
import { test, type TestInfo } from '@playwright/test';

export function recordVerdict(info: TestInfo, id: string, verdict: Verdict, detail = ''): void {
  info.annotations.push({ type: 'verdict', description: `${id} ${verdict} ${detail}` });
  if (verdict === 'BLOCKED' || verdict === 'INCONCLUSIVE') test.skip(true, `${verdict}: ${detail}`);
  if (verdict !== 'PASS') throw new Error(`${id} ${verdict}: ${detail}`);
}
```

Save evidence:

```ts
await test.info().attach('before submit', {
  body: await page.screenshot(),
  contentType: 'image/png',
});
```

A custom reporter that writes one JSON line each time a test runs (a retry adds one more line, so keep the one with the highest `retry`):

```ts
import fs from 'node:fs';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';

export default class JsonlReporter implements Reporter {
  private readonly file = 'results.jsonl';
  onBegin() { fs.writeFileSync(this.file, ''); }
  onTestEnd(test: TestCase, result: TestResult) {
    const line = {
      title: test.title, status: result.status, ms: result.duration, retry: result.retry,
      verdict: test.annotations.find((a) => a.type === 'verdict')?.description,
    };
    fs.appendFileSync(this.file, JSON.stringify(line) + '\n');
  }
}
```

Declare it: `reporter: [['list'], ['./reporters/jsonl.ts']]`. This file is the input for the *Result Analyzer* you wrote in Phase 1.

```ts bad
results.length && results.every((r) => r === 'PASS') ? 'PASS' : 'FAIL';
// BLOCKED is merged into FAIL, so the report counts bugs wrongly
```

```ts good
worst(results);
```
@practice
[B] Attach screenshots before and after an action, and open the HTML report to see them.
[I] Finish the `JsonlReporter` and run the Result Analyzer on your own real results.
[A] Design a way to make sure a crashed case is still present in the report.
?? Auto fixture (L27): after `use()`, check whether the `verdict` annotation exists.
@quiz
Q: A field is already locked before you enter data. After you enter data, the field is locked as expected. Verdict?
- PASS
* INCONCLUSIVE
- FAIL
> You cannot prove that your action caused that state.
Q: The report says 95 PASS / 5 FAIL, but the plan has 120 cases. What is the first question?
> Where are the other 20 cases? Not run, blocked or crashed, they must all appear in the report.
@real
This standard comes from QA thinking, not from Playwright. This is where your manual experience creates value that a pure programmer often misses.
@summary
- No evidence, no PASS.
- Separate BLOCKED and INCONCLUSIVE from FAIL.
- Every case in the plan must be present in the report.
@more
- [Playwright: Reporters](https://playwright.dev/docs/test-reporters): the built-in reporters and how to run several at once.
- [Playwright: Reporter API](https://playwright.dev/docs/api/class-reporter): every event your own reporter can listen to, in order.
- [Playwright: TestInfo](https://playwright.dev/docs/api/class-testinfo): everything a test knows about itself while it runs.
- [Playwright: Annotations](https://playwright.dev/docs/test-annotations): skip, fail, and your own annotations.

# G5 | Mini-project and Gate 5 | End of week 22
@project
### Project: maintain a real framework
Work on a learning branch, on a test environment, **after you get approval**.
1. Pick **one** known weakness. Write a test that proves it exists, then fix it.
2. Add **one** new case to an existing data-driven suite.
3. Write half a page: cause, fix, risk, how to verify.
4. Ask a colleague to review it.

**Safety:** the suite may switch shared settings on and off. Read the setup part before you run, and tell the people who are using that environment.
@gate
Do it yourself, without AI.
- Score 80/100 or more on the **end-of-phase test** (last entry of the lesson list): live coding, a timer and automatic grading.
- Classify 5 failures correctly: product, test, data, environment.
- Draw the path of a real test from the spec to the browser, without looking at documents.
- Point out one PASS that has no proving value, and how to fix it.

**Pass when:** you can handle a framework error yourself, without handing it to AI right away.
