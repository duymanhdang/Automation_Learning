# L22 | Classes and objects | 5 hours
@goal
- Write a class with a constructor, properties and methods.
- Explain `this`, `private` and `readonly`.
- Avoid losing `this` when you pass a method around.
@theory
**A class is a blueprint, and an object is the product made from it.** `new LoginPage(page)` creates an object that keeps `page` inside. So its methods do not need to take `page` every time.

| Keyword | Meaning |
|---|---|
| `constructor` | The function that runs when you call `new` |
| `this` | The object currently in use |
| `private` | Usable only inside the class; the inside can change freely |
| `readonly` | Assigned where it is declared or in the constructor, never after that |
| `get` | A property that is computed when you read it |
| `static` | Belongs to the class, not to any object |

**Parameter property**: `constructor(private readonly page: Page) {}` takes a parameter and creates a property at the same time. It is a short way to write three lines.

**When do you use a class?** Use it when you have *shared state* (like `page`) and *many actions* on that state. If you only calculate something, a plain function is enough.
@code
```ts run
class Cart {
  private readonly items: { name: string; price: number }[] = [];

  constructor(private readonly taxRate: number) {}

  add(name: string, price: number): this {
    this.items.push({ name, price });
    return this;
  }

  get count(): number { return this.items.length; }

  total(): number {
    const sum = this.items.reduce((acc, i) => acc + i.price, 0);
    return Math.round(sum * (1 + this.taxRate) * 100) / 100;
  }
}

const cart = new Cart(0.08);
cart.add('Backpack', 29.99).add('Onesie', 7.99);
console.log(cart.count);     // => 2
console.log(cart.total());   // => 41.02
```

- `private items`: code outside cannot change it directly, only through `add`.
- `return this`: lets you chain calls.
- `cart.count` is a getter, so it has no `()`.

Losing `this`:

```ts run
class Greeter {
  constructor(private readonly name: string) {}
  hi() { return `Hello ${this.name}`; }
}
const g = new Greeter('Lan');
const broken = g.hi;                      // detach the method from the object
try { broken(); } catch { console.log('lost this'); }   // => lost this
console.log((() => g.hi())());            // => Hello Lan
```

When you pass a method as a callback, wrap it: `until(() => page.status(), ...)`, not `until(page.status, ...)`.

Applied to Playwright:

```ts
import type { Page, Locator } from '@playwright/test';

export class LoginPage {
  private readonly username: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByPlaceholder('Username');
    this.error = page.getByTestId('error');
  }
}
```

Creating locators in the constructor is safe, because a locator is only a description (L16).

But do not create them next to the declaration:

```ts bad
export class CartPage {
  readonly badge = this.page.getByTestId('shopping-cart-badge');   // this.page is still undefined
  constructor(private readonly page: Page) {}
}
```

With a modern `target` (ES2022 or newer), values next to a declaration are computed **before** the constructor stores `page`. TypeScript warns you. Playwright follows the same rule from version 1.65, so the test stops with `Cannot read properties of undefined`. Declare first, assign in the constructor.
@practice
[B] Write a class `Timer` with `start()`, `stop()` and a getter `elapsedMs`.
[I] Write a class `ResultCollector`: add results, count by status, and **do not** let outside code change the original list.
?? The getter returns a copy: `[...this.items]`.
[A] Pick one class in a real framework. List: the state it holds, its public methods, its private methods. Is there any method that does not use `this` and should be a plain function?
@quiz
Q: Does `private` in TypeScript block access at run time?
- Yes
* No, it is only checked when you write code
> It is a rule for developers. JavaScript has `#field` if you need real blocking at run time.
Q: Why does `setTimeout(cart.total, 100)` fail?
> The method is detached from the object. The timer calls it with its own `this` (in Node.js, the timer object), which has no `items`. Write `setTimeout(() => cart.total(), 100)`.
@real
Every page object, component and API client in a framework is a class that takes `page` or a client in its constructor. When you understand this lesson, you can read the skeleton of almost the whole project.
@summary
- Class = shared state + actions.
- Hide details with `private`.
- Wrap a method in an arrow function when you pass it around.
@more
- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html): fields, parameter properties and losing this
- [this](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this): how the value of this is decided
- [Private elements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements): real privacy at run time with #
- [TypeScript in Playwright](https://playwright.dev/docs/test-typescript): how class fields follow your tsconfig

# L23 | Page Object Model | 6 hours
@goal
- Point out which part of a project is the test, the page object and the data.
- Design methods around the user's intent.
- Decide where each assertion belongs.
@theory
**POM separates "what to check" from "how to do it".**

| Part | Question it answers | Example |
|---|---|---|
| Test (spec) | *What* do we check? | A locked-out user cannot log in |
| Page object | *How* do we act on this screen? | Fill in username, click Login |
| Data / model | What *shape* does the data have? | `interface User { name; password }` |

Main benefit: when the Login button is renamed, you fix **one place** instead of 40 tests.

**Design rules**
1. Methods are named by intent: `login(user)`, not `clickButton3()`.
2. Tests contain no selectors.
3. Read methods return **data** or a **locator**, so the test decides what is right or wrong.
4. A page object contains no `if (environment === ...)` and no business expectations.

**Where do assertions go?**
- Business expectations → in the test.
- "Ready" conditions (the page has finished opening) → in the page object, because they are part of the action.

**When do you not need POM?** A one-time script, or a screen that appears in only one test. Early abstraction also has a cost.
@code
`pages/LoginPage.ts`

```ts
import { expect, type Locator, type Page } from '@playwright/test';

export interface User { name: string; password: string }

export class LoginPage {
  readonly error: Locator;
  private readonly username: Locator;
  private readonly password: Locator;
  private readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByPlaceholder('Username');
    this.password = page.getByPlaceholder('Password');
    this.submit = page.getByRole('button', { name: 'Login' });
    this.error = page.getByTestId('error');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
    await expect(this.submit).toBeVisible();   // ready to use
  }

  async login(user: User): Promise<void> {
    await this.username.fill(user.name);
    await this.password.fill(user.password);
    await this.submit.click();
  }
}
```

`tests/login.spec.ts`

```ts
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test('a locked-out user cannot log in', async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.login({ name: 'locked_out_user', password: 'secret_sauce' });

  await expect(login.error).toContainText('locked out');
  await expect(page).not.toHaveURL(/inventory/);
});
```

Notice: `login()` does **not** check that the login succeeded. If it did, this negative test could not reuse it.

```ts bad
class LoginPage {
  async loginAndCheckProductsAndAddBackpack() { /* three jobs, cannot be reused */ }
  async isErrorCorrect() { return (await this.error.textContent()) === 'Epic sadface...'; }
}
```

```ts good
class LoginPage {
  readonly error: Locator;            // the test checks the content itself
  async login(user: User) { /* one job */ }
}
```
@practice
[B] Write `InventoryPage` with: `addToCart(name)`, `sortBy(option)`, `cartCount`.
[I] Refactor the 4 tests from Phase 2 to POM. The tests must PASS before **and** after, and no selectors may remain in the tests.
?? Move one test at a time, run again, then commit.
[A] Open a real spec. Mark three colors: which lines are "what", "how", "data". Is any line in the wrong place?
@quiz
Q: Which one is the page object, which is the test, which is the model: `LoginPage.ts`, `login.spec.ts`, `interface User`?
> `LoginPage.ts` is the page object (actions), `login.spec.ts` is the test (what to check), `interface User` is the model (shape of the data).
Q: Should the `login()` method end with `expect(page).toHaveURL(/inventory/)`?
- Yes, to be sure
* No
> It makes failed-login cases unusable. You can add a separate `loginSuccessfully()` if many tests need it.
@real
A big form screen can make a page object hundreds of lines long. That is a sign you need to split out **components**, the topic of the next lesson.
@summary
- The test says "what", the page object handles "how".
- Methods are named by intent and do one job.
- Business expectations live in the test.
@more
- [Page object models](https://playwright.dev/docs/pom): a second complete example of a page object
- [Best practices](https://playwright.dev/docs/best-practices): what a good test should check

# L24 | Components and reuse | 5 hours
@goal
- Split repeated parts of the UI into components.
- Explain composition and inheritance, and when to choose each.
@theory
A search dialog can appear on 10 screens. Writing it 10 times is wrong, and putting everything into one huge `BasePage` is also wrong.

**Inheritance**: `class OrderPage extends BasePage`. It means "OrderPage **is a** BasePage".

**Composition**: `OrderPage` **has a** `SearchDialog`.

| | Inheritance | Composition |
|---|---|---|
| Relationship | is a | has a |
| Change in the parent class | Affects every child class | Affects only places that use the component |
| Using many parts | Only one parent class | As many as you want |
| Fits | Pages that truly share the same frame | Dialogs, tables, menu bars |

Choose **composition** by default. Use inheritance when the child classes truly have the same nature and the parent class is small and stable.

**A component should take a `root`** (the outer locator). Every search stays inside the root, so many similar components on one page do not mix up.
@code
```ts
import { expect, type Locator, type Page } from '@playwright/test';

export class SearchDialog {
  constructor(private readonly root: Locator) {}

  async choose(key: string): Promise<void> {
    await expect(this.root).toBeVisible();
    await this.root.getByRole('searchbox').fill(key);
    await this.root.getByRole('searchbox').press('Enter');

    const row = this.root
      .getByRole('row')
      .filter({ has: this.root.page().getByRole('cell', { name: key, exact: true }) });
    await expect(row, `there must be exactly one row "${key}"`).toHaveCount(1);
    await row.click();

    await this.root.getByRole('button', { name: 'Select', exact: true }).click();
    await expect(this.root).toBeHidden();      // make sure it is closed
  }
}

export class OrderPage {
  private readonly search: SearchDialog;       // composition

  constructor(private readonly page: Page) {
    this.search = new SearchDialog(page.getByRole('dialog', { name: 'Select' }));
  }

  async chooseCustomer(code: string): Promise<void> {
    await this.page.getByRole('button', { name: 'Find customer' }).click();
    await this.search.choose(code);
  }
}
```

- The second argument of `expect` is an explanation. It shows in the report, whether the check passes or fails.
- `toHaveCount(1)`: do not pick at random when there are 0 or 2 rows.

A trap that is really common:

```ts bad
async confirm() {
  const ok = this.root.getByRole('button', { name: 'OK' });
  if (await ok.count()) await ok.click();   // no button => silently skipped
}
```

```ts good
async confirm() {
  await this.root.getByRole('button', { name: 'OK' }).click();  // missing button => error right here
  await expect(this.root).toBeHidden();
}
```
@practice
[B] Split `CartIcon` (item count, open the cart) into a component, and use it in two page objects.
[I] Write `ProductCard` that takes a `root`. `InventoryPage.product(name)` returns a `ProductCard`.
[A] Compare two projects: one uses `extends BasePage`, one uses components. Write half a page: what do you need to do to add a new screen in each?
@quiz
Q: 12 pages all have a menu bar. What should you do?
- Make all of them inherit from MenuPage
* Create a Menu component and put it where it is needed
- Copy the menu code into each page
> A page "has a" menu, it is not "a" menu.
Q: What is the problem with `if (await btn.count()) await btn.click()`?
> It turns "missing button" into silence. The test continues in a wrong state and fails somewhere else, or passes falsely.
@real
Enterprise projects have very clear repeated components: value search dialogs, add-row tables, attachment dialogs. If you write these 4-5 components well, you cover most screens.
@summary
- "Has a" → composition. "Is a" → consider inheritance.
- A component takes a `root` to limit its scope.
- A missing required element must raise an error.
@more
- [Locators](https://playwright.dev/docs/locators): searching inside another locator and filtering lists
- [Locator class](https://playwright.dev/docs/api/class-locator): every method a root locator offers

# L25 | Flows and refactoring | 6 hours
@goal
- Add a flow layer for journeys that go through many pages.
- Refactor in small steps without breaking tests.
- Tell which duplication to merge and which to leave.
@theory
When many tests repeat "create order → submit → approve", that is a **flow**: a business journey that goes through many page objects.

```text
Spec       → describes the case, checks
  Flow     → create and submit an order (many pages)
    Page   → actions on one screen
      Component → one part of the UI
```

**Dependency rule: only go down.** A spec calls a flow, a flow calls a page. A page never calls a flow.

**Refactoring** means changing the structure **without changing the behavior**:
1. Tests are green.
2. Change one small thing.
3. Run again.
4. Commit.
5. Repeat.

Do not mix refactoring with logic fixes in the same commit.

**Rule of three**: merge when it repeats the third time. Two pieces that look the same *by accident* but change for different reasons should stay separate.
@code
```ts
export interface CheckoutInfo { firstName: string; lastName: string; zip: string }

export class CheckoutFlow {
  constructor(
    private readonly inventory: InventoryPage,
    private readonly cart: CartPage,
    private readonly checkout: CheckoutPage,
  ) {}

  /** Go to the overview page, do NOT click Finish yet. */
  async toOverview(products: string[], info: CheckoutInfo): Promise<void> {
    for (const name of products) await this.inventory.addToCart(name);
    await this.inventory.openCart();
    await this.cart.checkout();
    await this.checkout.fillInfo(info);
  }
}
```

Now the test keeps only the important part:

```ts
test('total equals item price plus tax', async ({ page }) => {
  // ...log in, create the flow
  await flow.toOverview(['Sauce Labs Backpack'], { firstName: 'An', lastName: 'Le', zip: '70000' });
  const t = await checkout.totals();
  expect(t.total).toBeCloseTo(t.subtotal + t.tax, 2);
});
```

Signs that code needs refactoring:

| Sign | What to do |
|---|---|
| A 5-line block copy-pasted in 3 places | Extract a function or a flow |
| A function with parameters `true, false, true` | Use a named object |
| A function longer than one screen | Split by idea |
| You must read the body to understand the function name | Rename it |
| The same business check written in many tests | Write a custom matcher |

```ts bad
await submit('order', true, false, true);
```

```ts good
await submit({ type: 'order', confirm: true, saveDraft: false, waitForApproval: true });
```

A custom matcher gives a repeated check a business name. `fixtures/expect.ts`:

```ts
import { expect as base, type Locator } from '@playwright/test';

export const expect = base.extend({
  async toShowPrice(locator: Locator, amount: number, options?: { timeout?: number }) {
    const check = this.isNot ? base(locator).not : base(locator);
    try {
      await check.toHaveText(`$${amount.toFixed(2)}`, options);   // still retries
      return { pass: !this.isNot, message: () => '' };
    } catch (error) {
      return { pass: this.isNot, message: () => (error as Error).message };
    }
  },
});
```

Tests import `expect` from this file and write `await expect(price).toShowPrice(29.99)`. A matcher returns `pass` and a `message` for the failure. `this.isNot` is true when the test uses `.not`. Because it calls `toHaveText` inside, it keeps the automatic retry and the clear error.
@practice
[B] Write a complete `CheckoutFlow` with your own page objects.
[I] Refactor a 40-line test into 10 readable lines, with at least 4 small commits, and the test is green after every commit.
[A] Draw the dependency diagram of a real framework. Is any arrow going backward? If yes, what is the consequence?
@quiz
Q: Page object A calls flow F, and F uses page object A. What is the problem?
> A circular dependency: it is hard to understand, hard to split, and may fail on import. A page should only know its own screen.
Q: While refactoring, you find a wrong expectation. What do you do?
- Fix it right away in the same commit
* Write it down, finish the refactor, then fix it in a separate commit
- Ignore it
> Mixing them means the reviewer cannot tell whether the behavior changed.
@real
In a system with an approval flow, the flow is where you describe "the customer submits, the manager opens and approves". The spec keeps only the expectations at each stage.
@summary
- Dependencies only go from top to bottom.
- Refactor: small steps, always green, separate commits.
- Merge only when the repetition has the same reason.
@more
- [Custom matchers](https://playwright.dev/docs/test-assertions#add-custom-matchers-using-expectextend): a longer example with formatted messages
- [Page object models](https://playwright.dev/docs/pom): moving repeated steps out of tests
- [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html): import and export between files

# L26 | Hooks and test independence | 4 hours
@goal
- Use `beforeAll`, `beforeEach`, `afterEach` and `afterAll` correctly.
- Spot tests that depend on order.
- Design cleanup that runs even when the test fails.
@theory
| Hook | Runs | Fits |
|---|---|---|
| `beforeAll` | Once per worker | Slow setup, read-only |
| `beforeEach` | Before each test | Open the page, clean state |
| `afterEach` | After each test, even when it fails | Clean the data of that test |
| `afterAll` | When the worker finishes the group | Restore shared configuration |

**Easy mistake:** `beforeAll` runs *once per worker*, not once for the whole run. When a worker is recreated after a test fails, or when parallel mode spreads the tests of one file over many workers, it **runs again**. So the code inside must be correct when run many times (*idempotent*): "make sure the promotion is on", not "switch the promotion on/off".

**`beforeAll` has no `page` fixture**, because `page` belongs to each test. It has `browser`.

**Independent tests** means: it can run alone, it can run in any order, it can run again.
@code
```ts
test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(users.standard);
  });

  test('add one product', async ({ page }) => { /* ... */ });
  test('remove a product', async ({ page }) => { /* add it first, then remove */ });
});
```

Turn on a shared setting and restore it:

```ts
let wasEnabled: boolean | undefined;

test.beforeAll(async () => {
  wasEnabled = await settings.isEnabled('discount');
  await settings.setEnabled('discount', true);     // still correct when called many times
});

test.afterAll(async () => {
  if (wasEnabled !== undefined) await settings.setEnabled('discount', wasEnabled);
});
```

`wasEnabled !== undefined` handles the case where `beforeAll` fails before it reads the old value. But notice a gap: if the worker is stopped suddenly, `afterAll` does not run. The next run will read the value that was already changed. For important settings, state the standard value clearly in config instead of "remembering the old value".

```ts bad
let orderId: string;
test('create order', async () => { orderId = await create(); });
test('approve order', async () => { await approve(orderId); });   // broken when run alone
```

```ts good
test('approve order', async () => {
  const orderId = await api.createOrder();   // prepare its own data
  await approve(orderId);
});
```

If it is really one long journey, write one test and split it with `test.step`:

```ts
test('create and approve an order', async ({ page }) => {
  const id = await test.step('create order', () => createOrder(page));
  await test.step('approve order', () => approveOrder(page, id));
});
```

You will also meet **serial mode**, which tells Playwright that the tests belong together:

```ts bad
test.describe('checkout', () => {
  test.describe.configure({ mode: 'serial' });
  test('fill in the address', async () => { /* ... */ });
  test('pay', async () => { /* needs the address from the test above */ });
});
```

It does not remove the dependency, it only makes it official. When one test fails, all the later ones are skipped, so you learn less from the run. A retry runs the whole group again. Independent tests, or one test with steps, are almost always better.
@practice
[B] Move the repeated login into `beforeEach`.
[I] Print one log line in all 4 hooks. Make a test in the middle fail and explain why `beforeAll` runs one more time.
[A] A suite turns on a promotion in `beforeAll` and does not restore it. List 3 consequences for other people who share the environment, and propose a way to handle it.
@quiz
Q: A suite has 10 tests and test number 4 fails. How many times can `beforeAll` run with 1 worker?
- Always 1 time
* 2 times
- 10 times
> The worker is replaced after a test fails, so `beforeAll` runs again for the remaining tests.
Q: How do you quickly find tests that depend on order?
> Run each test alone with `-g`, or run in a random order: `npx playwright test --shuffle --fully-parallel` (from version 1.64). Without `--fully-parallel`, only the files are shuffled. The run prints a seed; pass it again, `--shuffle <seed>`, to repeat the same order.
@real
On a shared environment, a suite should **check conditions with a read-only action first**. If something is missing, it stops with a clear message, before it changes anything.
@summary
- `beforeAll` can run many times: write it idempotent.
- Each test prepares its own data.
- If you change shared configuration, you must have a plan to restore it.
@more
- [Retries](https://playwright.dev/docs/test-retries): when workers restart, and serial mode
- [Parallelism](https://playwright.dev/docs/test-parallel): keeping tests independent when they run together
- [Test class](https://playwright.dev/docs/api/class-test): hooks, steps and configure in detail

# L27 | Fixtures | 6 hours
@goal
- Write a fixture with `test.extend`.
- Explain the part before and after `use()`.
- Use option fixtures and auto fixtures.
@theory
`{ page }` in a test is already a built-in fixture. **A fixture = setup + hand over to the test + cleanup**, packed in one place.

Compared with `beforeEach`:
- It runs only when the test **asks** for it.
- One fixture can use other fixtures.
- Setup and cleanup sit next to each other, so they are hard to forget.

```text
setup  →  await use(value)  →  test runs  →  cleanup
```

Every line after `use()` is teardown, and it **still runs when the test fails**.

| Type | How to declare | Used for |
|---|---|---|
| Normal | `app: async ({ page }, use) => {...}` | Page objects, data |
| Option | `role: ['user', { option: true }]` | Values that the config or a test can change |
| Auto | `[fn, { auto: true }]` | Work that always runs: logs, collecting evidence |
| Worker | `[fn, { scope: 'worker' }]` | Expensive resources shared in one worker |
@code
`fixtures/test.ts`

```ts
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

type UserName = 'standard_user' | 'problem_user';

interface Fixtures {
  userName: UserName;
  inventory: InventoryPage;
  consoleGuard: void;
}

export const test = base.extend<Fixtures>({
  userName: ['standard_user', { option: true }],

  inventory: async ({ page, userName }, use) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login({ name: userName, password: 'secret_sauce' });
    const inventory = new InventoryPage(page);
    await inventory.waitReady();
    await use(inventory);                    // the test runs here
  },

  consoleGuard: [
    async ({ page }, use, testInfo) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await use();
      if (errors.length) {
        await testInfo.attach('page-errors', { body: errors.join('\n'), contentType: 'text/plain' });
      }
    },
    { auto: true },
  ],
});

export { expect };
```

Use it in a test: only the main content is left.

```ts
import { test, expect } from '../fixtures/test';

test('add to cart', async ({ inventory }) => {
  await inventory.addToCart('Sauce Labs Backpack');
  await expect(inventory.cartBadge).toHaveText('1');
});

test.describe('another user', () => {
  test.use({ userName: 'problem_user' });      // change the option for the whole group
  test('still sees the products', async ({ inventory }) => { /* ... */ });
});
```

A "factory" fixture, when a test needs many sessions:

```ts
openAs: async ({ browser }, use) => {
  const contexts: BrowserContext[] = [];
  await use(async (role) => {
    const ctx = await browser.newContext({ storageState: `.auth/${role}.json` });
    contexts.push(ctx);
    return ctx.newPage();
  });
  for (const ctx of contexts) await ctx.close();
},
```

The last loop has a weakness. You will find and fix it in the exercise.

A fixture is also a good home for a shared tool, for example an accessibility scan with axe. Install it with `npm install -D @axe-core/playwright`, then add a fixture of type `() => AxeBuilder`:

```ts
makeAxe: async ({ page }, use) => {
  await use(() => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']));
},
```

```ts
test('login page has no automatically detectable accessibility errors', async ({ page, makeAxe }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();   // axe scans what is there now
  const { violations } = await makeAxe().analyze();
  expect(violations).toEqual([]);
});
```

A tool finds only part of the problems, such as a missing label or weak contrast. Manual checks with a keyboard and a screen reader are still needed.
@practice
[B] Write a `loginPage` fixture that already has the login page open.
[I] Write a `cartWithItems` fixture that takes the number of products through an option and empties the cart during cleanup.
[A] In `openAs`, if the first `close()` throws, are the later contexts still closed? Write a test that proves it, then fix it so it closes everything and also does not hide the error.
?? `Promise.allSettled` (L11), then check `status === 'rejected'`.
@quiz
Q: When does the code after `await use(...)` run?
- Only when the test PASSES
* After the test, whether it PASSES or FAILS
- Before the test
> That is teardown. This is why fixtures are safer than writing cleanup at the end of a test.
Q: You declare an `admin` fixture but the test does not ask for it. Does it run?
- Yes
* No, unless it is auto
> Fixtures run on demand, so no time is wasted.
@real
Thanks to an `app` fixture, a real test can start right at the business step: already logged in, with the right role and all page objects ready. If the login session is missing, the fixture says clearly "run the login step again" instead of failing in a confusing way.
@summary
- Put setup and cleanup next to each other.
- Option to configure, auto to always run.
- Teardown must survive errors.
@more
- [Fixtures](https://playwright.dev/docs/test-fixtures): options, worker scope and the order of execution
- [Accessibility testing](https://playwright.dev/docs/accessibility-testing): limiting a scan and handling known issues

# L28 | Environment config and secrets | 4 hours
@goal
- Run the same test suite on many environments without changing code.
- Tell config and secrets apart.
- Check config early and report errors that are easy to understand.
@theory
| Type | Example | Where to keep it |
|---|---|---|
| Common values | Field names, timeouts | A default file in Git |
| Different per environment | Store, data codes | A separate file per environment, in Git |
| Secrets | Passwords, tokens | **Environment variables**, never in Git |

An **environment variable** is a value the operating system gives to a program. You read it with `process.env.NAME`. It is always `string | undefined`.

**`.env`** is a handy file on a personal machine. It must be in `.gitignore`. Git holds only `.env.example` with empty values.

**Fail fast**: if config is missing, stop right at the start. Say clearly what is missing and where to fix it. Do not let 50 tests fail together with an "undefined" error.

**Where else can a secret leak?** Logs, screenshots, **traces** (they record the values you type into fields), the HTML report, and chat. Turn trace off at the login step. That is not enough: the HTML report names the step `Fill "..."` with the real value. So use a test account only, and limit who can open the report.
@code
`.env.example`

```text
BASE_URL=
TEST_ENV=dev
APP_USER=
# Do not write the password in the file. Pass it when you run: APP_PASSWORD
```

`config/env.ts`

```ts
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });   // quiet: no extra log line about the loaded file

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

interface EnvData { store: string; customer: string; optionalReport?: string }

function readIfExists(file: string): Partial<EnvData> {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

export function loadEnv() {
  const name = process.env.TEST_ENV ?? 'dev';
  const dir = path.join(process.cwd(), 'config');
  const data = {
    ...readIfExists(path.join(dir, 'defaults.json')),
    ...readIfExists(path.join(dir, 'envs', `${name}.json`)),   // overrides the defaults
  };
  for (const key of ['store', 'customer'] as const) {
    if (!data[key]) throw new Error(`config/envs/${name}.json is missing "${key}"`);
  }
  return { name, baseUrl: required('BASE_URL').replace(/\/+$/, ''), data: data as EnvData };
}

export const password = () => required('APP_PASSWORD');   // read only when needed
```

`dotenv` does not overwrite a variable that already exists, so a value you pass on the command line or in CI wins over the file. Node.js also has a built-in `process.loadEnvFile()`, but it throws an error when there is no `.env` file.

Pass the secret when you run:

```bash
# PowerShell
$env:APP_PASSWORD='...'; npx playwright test

# Bash
APP_PASSWORD='...' npx playwright test
```

```ts bad
const url = env === 'qa' ? 'https://qa...' : env === 'dev' ? 'https://dev...' : '...';
const password = 'Abc@123';
```

```ts good
const { baseUrl, data } = loadEnv();
```
@practice
[B] Move `baseURL` and the user into environment variables. Remove every hard-coded value from the tests.
[I] Create two environment files. Prove that the same test suite runs with both just by changing `TEST_ENV`.
[A] Add an optional field `optionalReport`. When it is missing, the related cases must report **BLOCKED with a reason**, not PASS and not FAIL.
?? `test.skip(!data.optionalReport, 'BLOCKED: ...')`.
@quiz
Q: `process.env.RETRIES` is set to `0`. Why is `if (process.env.RETRIES)` still true?
> Because it is the string `'0'`, and a non-empty string is truthy. You must convert it to a number first.
Q: Where is a safe place to store a password for CI?
- A config file in Git
* A secret variable of the CI system
- A comment in the code
> CI hides the value in logs and limits who can view it.
@real
A new person who gets the project should do only 3 things: install, fill in the environment info, run. If they must change code to run it, the config is not finished.
@summary
- Defaults + overrides per environment.
- Secrets come only from environment variables.
- Check early, and say clearly how to fix the problem.
@more
- [Passing environment variables](https://playwright.dev/docs/test-parameterize#passing-environment-variables): using .env files with Playwright
- [Environment variables](https://nodejs.org/api/environment_variables.html): how Node.js reads them and .env files

# L29 | Login and many roles | 5 hours
@goal
- Log in once and reuse the session with `storageState`.
- Configure a setup project.
- Write a test with two users at the same time.
@theory
Logging in before every test is slow and adds another place that can fail. After login, the browser holds **cookies** and **localStorage**. Playwright saves them to a file and loads them again into a new context: this is `storageState`.

```text
setup project: log in → save .auth/user.json
        ↓ dependencies
test project: new context + load .auth/user.json → already logged in
```

**Things to know:**
- This file is like a key: put it in `.gitignore`.
- The session **expires**. You need to check this and report it clearly.
- `sessionStorage` is not saved. IndexedDB is saved only if you ask: `storageState({ path, indexedDB: true })`. Some login systems keep their token there.
- A context you open yourself with `browser.newContext()` also receives the `storageState` from the config. For a person who is not logged in, pass an empty state.
- UI mode does not run the setup project by default. Turn on the `setup` filter and run it by hand when the session has expired.
- You still need separate tests for the login feature itself.

**Many roles**: one file per role, one context per person.
@code
`playwright.config.ts`

```ts
projects: [
  {
    name: 'setup',
    testMatch: /auth\.setup\.ts/,
    use: { trace: 'off', screenshot: 'off' },     // do not record the password
  },
  {
    name: 'e2e',
    testIgnore: /auth\.setup\.ts/,
    dependencies: ['setup'],
    use: { storageState: '.auth/standard.json' },
  },
],
```

`tests/auth.setup.ts`

```ts
import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const roles = [
  { role: 'standard', name: 'standard_user' },
  { role: 'problem', name: 'problem_user' },
];

for (const { role, name } of roles) {
  setup(`log in as ${role}`, async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login({ name, password: 'secret_sauce' });
    await expect(page).toHaveURL(/inventory/);       // make sure you are logged in
    await page.context().storageState({ path: `.auth/${role}.json` });
  });
}
```

If you remove the `expect` line, you may save a session that is **not logged in**, and then every later test fails in a confusing way.

Two users in one test:

```ts
test('a submitted order shows up for the manager', async ({ browser }) => {
  test.setTimeout(120_000);   // must be longer than the 60-second wait below
  const customer = await browser.newContext({ storageState: '.auth/customer.json' });
  const manager = await browser.newContext({ storageState: '.auth/manager.json' });
  try {
    const orderId = await new OrderPage(await customer.newPage()).submitNew();
    const inbox = new InboxPage(await manager.newPage());
    await inbox.open();
    await expect(inbox.row(orderId)).toBeVisible({ timeout: 60_000 });
  } finally {
    await Promise.allSettled([customer.close(), manager.close()]);
  }
});
```

A test that needs the not-logged-in state:

```ts
test.use({ storageState: { cookies: [], origins: [] } });
```
@practice
[B] Move your project to `storageState`. Measure the time before and after.
[I] Write a fixture that checks the session is still alive. If it has expired, report: "Run again: npx playwright test --project=setup".
[A] A real system returns code 401, 403 or 500. Which code means "not logged in" and which does not? Write an `isLoggedIn` function that tells them apart correctly.
?? 403 means the system knows who you are but you have no permission.
@quiz
Q: All 50 tests fail at the first step, and all are on the login page. What do you check first?
- Each locator
* Whether the session in storageState is still valid
- Network speed
> The same symptom in every test usually has one common cause.
Q: Why turn trace off in the setup project?
> Trace saves the values you typed, including the password, in readable form. The HTML report can still show them in the step names, so protect the report as well (L28).
@real
For a system that logs in through SSO, the login page is on another domain and may have several kinds of UI. The login page object must recognize which kind is showing before it acts.
@summary
- Log in once, reuse many times.
- Confirm you are logged in before saving.
- One context per role.
@more
- [Authentication](https://playwright.dev/docs/auth): all the ways to reuse a login
- [Project dependencies](https://playwright.dev/docs/test-projects#dependencies): how a setup project runs first
- [403 Forbidden](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403): the difference from 401

# L30 | Test data and data-driven tests | 4 hours
@goal
- Generate many tests from one data table.
- Write builders and non-duplicate data.
- Choose a strategy to prepare and clean data.
@theory
**Data-driven**: same steps, different data → write once, run many times. The data should read like a table of test cases.

**When do you not merge?** When the steps are different. One test full of `if (data.type === ...)` is harder to understand than two clear tests.

| Strategy | Pros | Cons |
|---|---|---|
| Create new data every time | Independent | Slow, creates a lot of junk |
| Use existing data | Fast | Someone else may change it |
| Create through API, delete after | Balanced | Needs an API |

**Builder**: a function that creates valid data by default; the test overrides only the part it cares about. The reader sees at once what matters.

**Non-duplicate data**: add a unique suffix so two runs, or two people, do not collide.
@code
```ts
interface LoginCase { id: string; user: string; password: string; error: RegExp }

const cases: LoginCase[] = [
  { id: 'LG-02', user: 'locked_out_user', password: 'secret_sauce', error: /locked out/ },
  { id: 'LG-03', user: 'standard_user', password: 'wrong', error: /do not match/ },
  { id: 'LG-04', user: '', password: 'secret_sauce', error: /Username is required/ },
];

for (const c of cases) {
  test(`${c.id} login fails: ${c.error.source}`, async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login({ name: c.user, password: c.password });
    await expect(login.error).toHaveText(c.error);
  });
}
```

- The loop is **outside** `test()`: three separate tests, with separate names, and they fail separately. If you put the loop *inside* one test, the first error blocks the remaining cases.
- The test name has an id, so you can trace it back to the manual case.

Builder:

```ts run
interface Order { customer: string; qty: number; note: string; ref: string }

const unique = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;

const anOrder = (over: Partial<Order> = {}): Order => ({
  customer: 'C001', qty: 1, note: '', ref: unique('QA'), ...over,
});

console.log(anOrder({ qty: 0 }).qty);              // => 0
console.log(anOrder().ref !== anOrder().ref);      // => true
```

`anOrder({ qty: 0 })` says clearly: this test cares about a quantity of zero.

Why a random value and not a counter or the time? Each worker is a separate process with its own counter, and two workers can ask for a code in the same millisecond.

A scenario with many steps, described as data:

```ts
type Op = { choose: string } | { check: 'locked' | 'open' };

const scenarios: { id: string; ops: Op[] }[] = [
  { id: 'DL-01', ops: [{ check: 'open' }, { choose: 'pickup' }, { check: 'locked' }] },
  { id: 'DL-02', ops: [{ choose: 'pickup' }, { check: 'locked' }, { choose: 'express' }, { check: 'open' }] },
];
```

Here, choosing store pickup (`pickup`) locks the address field. DL-01 has `check: 'open'` before the action. This lets us prove that the action itself changed the state.
@practice
[B] Turn the failed-login cases into data-driven tests.
[I] Write a builder for checkout info. Use it for 3 cases, each missing one required field.
[A] Take 8 real manual cases with nearly the same steps. Merge them into one data table. Which case should not be merged, and why?
@quiz
Q: Where should the case loop go?
* Outside test(), one test per case
- Inside one single test
> Each case has its own result, name and evidence.
Q: Two people run the same suite and both create the code `TEST01`. What happens, and how do you fix it?
> The person who runs later may get a duplicate error or change the other person's data by mistake. Use a unique value for each run.
@real
Before it runs, a suite should verify that the base data exists: store, customer, product. If something is missing, report BLOCKED with a reason, not FAIL.
@summary
- One data table, many independent tests.
- A builder highlights what matters.
- Unique data and a plan to clean up.
@more
- [Parameterize tests](https://playwright.dev/docs/test-parameterize): tests from a table or a CSV file
- [Utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html): Partial and similar types for builders
- [crypto.randomUUID](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID): creating unique values

# G3 | Mini-project and Gate 3 | End of week 14 and week 16
@project
### Project 1: move the shop test suite to POM
1. At least 4 page objects and 2 components.
2. No selectors in spec files.
3. The same 12 tests still PASS, and the commit history shows each step.

### Project 2: a portable test suite
1. Two environment configs, switched with `TEST_ENV`.
2. Two users, using `storageState`.
3. At least 6 data-driven cases.
4. An `app` fixture so tests start right at the business step.
5. A 5-step README: another person can get the project and run it without asking you.
@gate
Do it yourself, without AI.
- Score 80/100 or more on the **end-of-phase test** (last entry of the lesson list): live coding, a timer and automatic grading.
- Receive a picture of an unfamiliar screen, draw the page objects and components, and defend each boundary.
- Add a new role and a new environment **without changing any test**.
- Explain a real fixture: what it sets up, what it hands over, what it cleans up, where it can break.

**Pass when:** another person can add a test to your project without you sitting next to them.
