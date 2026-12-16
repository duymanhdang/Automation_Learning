# L01 | Tools and project structure | 3 hours
@goal
- Explain the role of Node.js, npm, `package.json`, `package-lock.json`, and `tsconfig.json`.
- Create a Playwright project yourself and run your first test.
- Read basic setup errors instead of deleting everything and starting over.
@theory
A browser has a built-in engine that runs JavaScript. **Node.js** takes that engine out of the browser. This is why your computer can run `.js` files. Playwright is a Node.js program: your test code runs in Node, and then it *sends commands* to the browser. Remember this boundary. It explains many things in Phase 5.

| Part | Job | Commit to Git? |
|---|---|---|
| `package.json` | Project name, shortcut commands (`scripts`), list of libraries | Yes |
| `package-lock.json` | Locks the exact version of every library | Yes |
| `node_modules/` | The downloaded libraries | No |
| `tsconfig.json` | TypeScript checking rules | Yes |
| `playwright.config.ts` | How tests run: folder, timeout, browser | Yes |

**`npm install` is not the same as `npm ci`.** `npm install` may update the lock file. `npm ci` deletes `node_modules` and installs exactly what the lock file says. When you get someone else's project, or when you run on CI, use `npm ci`.

**TypeScript** is JavaScript plus data types. Playwright converts TypeScript to JavaScript when it runs, but it **does not check types**. So a test can still run even when the types in your code are wrong. To check types, you must run `npx tsc --noEmit`.
@code
Create a new project:

```bash
mkdir pw-practice
cd pw-practice
npm init playwright@latest     # choose TypeScript, folder tests
npm install -D typescript      # to get the tsc command
npx playwright test            # run all tests
npx playwright show-report     # open the HTML report
```

A minimal `package.json`:

```json
{
  "name": "pw-practice",
  "private": true,
  "scripts": {
    "test": "playwright test",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "@playwright/test": "^1.49.1",
    "typescript": "^5.7.2"
  }
}
```

- `scripts`: type `npm run typecheck` instead of the long command.
- `devDependencies`: libraries that you only need for development and testing.
- `^1.49.1`: allows newer versions within the same major version (1.x). Write `1.49.1` if you want to pin it.

Your first test, `tests/first.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('home page has the correct title', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await expect(page).toHaveTitle('Swag Labs');
});
```

1. `import` gets two tools, `test` and `expect`, from the library.
2. `test(name, function)` registers a test. Playwright will call that function later.
3. `{ page }` is a new browser tab that Playwright prepares for you.
4. `await` means: wait for this step to finish before you go to the next step.
@practice
[B] Create the project `pw-practice`, run the sample test, open the HTML report, and find the run time of each test.
[I] On purpose, delete one comma in `package.json`, then run `npm test`. Read the error and write down: which file, which line, and why. Then fix it.
?? Look for the words `JSON` and `position` or `line` in the message. The real error is often just *before* the reported position.
[A] Open a real framework that you have. For each file in the root folder, write one sentence: what this file is for, and what breaks if you delete it.
@quiz
Q: A colleague sends you a project that already has a lock file. Which command is the safest way to install?
- npm install
* npm ci
- npm update
> `npm ci` installs the exact versions in the lock file, so you and your colleague run the same set of libraries.
Q: A test runs and PASSES. Does that mean the code has no TypeScript type errors?
- Yes
* No
> Playwright only converts TypeScript. It does not check types. You need to run `tsc --noEmit` separately.
@real
In a real framework, `scripts` is the "front door" for new people: `npm run login`, `npm test`, `npm run report`. Your colleagues do not need to remember long commands, and CI calls the same commands.
@summary
- Node runs the test code. The browser runs the web page. These are two different places.
- Commit the lock file. Do not commit `node_modules`.
- Running tests and checking types are two separate jobs.

# L02 | Git basics | 3 hours
@goal
- Understand the three areas of Git and know which area a file is in.
- Make small, clear commits; review the history; undo changes safely.
- Never put a password in Git.
@theory
Git stores "snapshots" of your project. A change moves through three areas:

```text
Working directory  --git add-->  Staging area  --git commit-->  Repository
(you are editing)                (chosen to save)               (saved)
```

**Why a staging area?** You can edit 5 files but save only the 2 files that belong to the same task. Small commits with one idea make it easier to find bugs and to undo changes.

A **remote** (GitHub, GitLab) is a copy on a server. `commit` only saves on your machine. Only `push` sends it to the server.

**`.gitignore`** lists the files that Git ignores. It only works for files that are **not yet** tracked. If `.env` was ever committed, adding it to `.gitignore` is not enough: the password is still in the history, and you must change that password.
@code
The daily cycle:

```bash
git status                         # what has changed?
git diff                           # what exactly did I edit?
git add tests/login.spec.ts        # choose the exact file
git commit -m "Add negative login test"
git log --oneline -5               # the last 5 commits
git push                           # send to the remote
```

Undo:

| Situation | Command | Risk |
|---|---|---|
| Unstage a file that you `add`ed | `git restore --staged <file>` | No code is lost |
| Discard changes that are not committed | `git restore <file>` | You **lose** those changes |
| Reverse a commit that is already pushed | `git revert <hash>` | Safe, creates a new commit |

`.gitignore` for a Playwright project:

```text
node_modules/
test-results/
playwright-report/
.auth/
.env
```

```text bad
update code
fix
final final 2
```

```text good
Add locked-out user test
Fix cart badge locator after UI change
Move login steps into LoginPage
```
@practice
[B] Initialize Git for `pw-practice`, create a `.gitignore`, then make 3 small commits, one idea per commit.
[I] Edit two files for two different tasks, but split them into two separate commits. Use `git diff --staged` to check before you commit.
[A] Create a fake `.env` file and commit it on purpose. Then answer: is it safe enough to delete the file in a later commit? Prove it with one Git command.
?? Try `git log --all -- .env`, then `git show <hash>:.env`.
@quiz
Q: You made a commit, but your colleague cannot see the code yet. Which step is missing?
- git add
* git push
- git status
> A commit stays on your machine until you push.
Q: A password was pushed to the remote. What must you do first?
- Add the file to .gitignore
- Delete the file and commit again
* Change that password
> Treat the password as leaked. Cleaning the history comes later.
@real
A good commit helps answer the question "since when has this test been failing?". You compare the commit before and after, instead of re-reading the whole project.
@summary
- Working directory → staging → repository → remote.
- Always look at `git diff` before you commit.
- A password that has entered Git is a leaked password.

# L03 | Values, variables, and comparisons | 4 hours
@goal
- Tell apart the types `string`, `number`, `boolean`, `null`, `undefined`.
- Predict the result of `===`, truthy/falsy, `?.`, and `??` correctly.
- Spot the comparisons that can create a false PASS.
@theory
A **variable** is a name attached to a value. Use `const` by default. Use `let` only when you need to assign again. Do not use `var`.

| Type | Example | Remember |
|---|---|---|
| `string` | `'0001'` | Text, keeps the leading zeros |
| `number` | `1` | A number, no leading zeros |
| `boolean` | `true` | True / false |
| `undefined` | | No value yet |
| `null` | `null` | Empty on purpose |

Everything you read from the screen is a **string**. A price like `'29.99'` must be converted to a number before you compare which is bigger.

**`===` compares both the type and the value.** `==` converts types by itself, so it often gives surprises. Always use `===`.

**Truthy / falsy.** In an `if`, these values count as false: `false`, `0`, `''`, `null`, `undefined`, `NaN`. The trap: a quantity of `0` is valid data, but it is falsy.

**Two very common operators:**
- `a?.b`: if `a` is `null` or `undefined`, it returns `undefined` and does not throw an error.
- `a ?? b`: uses `b` only when `a` is `null` or `undefined`. This is different from `||`, which also replaces `0` and `''`.
@code
```ts run
const fromScreen = '29.99';
console.log(typeof fromScreen);            // => string
console.log(Number(fromScreen) + 1);       // => 30.99
console.log(fromScreen + 1);               // => 29.991

const expectedCode: string = '0001';
const actualCode: string = '1';
console.log(expectedCode === actualCode);                  // => false
console.log(Number(expectedCode) === Number(actualCode));  // => true
```

The last two lines are very important for QA. If a product code is `0001`, converting to numbers before you compare will **hide the bug** of the missing zeros.

```ts run
const stock = 0;
console.log(stock || 10);   // => 10
console.log(stock ?? 10);   // => 0

const user: { address?: { city: string } } = {};
console.log(user.address?.city);              // => undefined
console.log(user.address?.city ?? 'None');    // => None
```

A template string joins text and values:

```ts
const name = 'Backpack';
const price = 29.99;
const message = `${name} costs $${price}`;
```

Compare two ways of writing:

```ts bad
if (actualQty) {
  // a quantity of 0 will never get in here
  checkQuantity(actualQty);
}
```

```ts good
if (actualQty !== undefined) {
  checkQuantity(actualQty);
}
```
@practice
[B] Declare the price `'$29.99'` as a string. Convert it to the number `29.99`, then add 8% tax.
?? Use `.replace('$', '')` before you call `Number(...)`.
[I] Write a table with 8 rows that predicts the result of `===` and truthy for: `0`, `'0'`, `''`, `' '`, `null`, `undefined`, `NaN`, `'false'`. Then run the code to check.
[A] A compare function in a framework treats `'0001'` and `'1'` as equal. Name 2 data fields where this is correct, and 2 fields where it creates a false PASS.
?? Think about price, quantity, item code, postal code.
@quiz
Q: What is the value of `'' ?? 'default'`?
* The empty string
- 'default'
- undefined
> `??` only replaces `null` and `undefined`. An empty string is a real value.
Q: Why is `expect(priceText > 100)` a dangerous check?
> `priceText` is a string, so JavaScript converts the type silently. `'$120' > 100` gives `false` because `'$120'` becomes `NaN` as a number. Clean the text and convert it to a number explicitly.
@real
A framework often has a function that normalizes values before comparing, for example it treats `''`, `null`, and `undefined` as the same "empty". This is very convenient, but every normalization rule is a place that can hide a bug. The person who writes the test must know what it is ignoring.
@summary
- Data from the screen is always a string.
- Use `===` and `??`; be careful with `0` and `''`.
- Too much normalization can create a false PASS.

# L04 | Conditions, loops, and functions | 5 hours
@goal
- Write `if`, `for...of`, and functions with parameters and return values.
- Read and understand arrow functions and callbacks.
- Understand scope: where a variable lives.
@theory
A **function** groups one job under one name. A good function takes input through parameters, returns the result with `return`, and does only one job.

A **pure function** does not touch anything outside: the same input always gives the same output. Pure functions are very easy to test, because they do not need a browser. Separate the calculation part from the screen-clicking part.

An **arrow function** is a short way to write a function. These three ways do the same job:

```ts
function double1(n: number): number { return n * 2; }
const double2 = (n: number): number => { return n * 2; };
const double3 = (n: number) => n * 2;   // without {} it returns automatically
```

A **callback** is a function that you pass into another function, to be called later. `test('name', async () => {...})` is a callback: you give the function, and Playwright decides when to call it.

**Scope.** A variable declared inside `{ }` lives only inside it. An inner function can see variables from outside; this is called a **closure**.
@code
```ts run
type Status = 'PASS' | 'FAIL' | 'BLOCKED';

function verdict(expected: string, actual: string | undefined): Status {
  if (actual === undefined) return 'BLOCKED';   // exit early
  return expected === actual ? 'PASS' : 'FAIL';
}

console.log(verdict('29.99', '29.99'));    // => PASS
console.log(verdict('29.99', '30.00'));    // => FAIL
console.log(verdict('29.99', undefined));  // => BLOCKED
```

- `: Status` after the parentheses is the return type. TypeScript shows an error if you return a different value.
- "Exit early" helps you avoid many levels of nested `if`.
- `condition ? a : b` is the short way to write `if/else`.

Loops and callbacks:

```ts run
const prices = [9.99, 29.99, 15.99];

let total = 0;
for (const p of prices) total += p;
console.log(total.toFixed(2));   // => 55.97

function repeat(times: number, action: (i: number) => void) {
  for (let i = 1; i <= times; i++) action(i);
}
repeat(2, (i) => console.log(`round ${i}`));
// => round 1
// => round 2
```

`action: (i: number) => void` reads as: `action` is a function that takes a number and returns nothing.

```ts bad
function check(a: any, b: any, c: any) {
  if (a) { if (b) { if (c) { return true; } } }
  return false;
}
```

```ts good
function canSubmit(hasName: boolean, hasPrice: boolean, isLocked: boolean): boolean {
  return hasName && hasPrice && !isLocked;
}
```
@practice
[B] Write `discount(price, percent)` that returns the price after the discount. Check with 0%, 10%, 100%.
[I] Write `countByStatus(list, status)` that counts the results with a given status, using only `for...of`.
[A] Write a function `worst(statuses)` that returns the worst status in the order FAIL > BLOCKED > PASS. What should an **empty** list return? Defend your choice.
?? If there are no results and you return PASS, what untrue thing is the report saying?
@quiz
Q: What does this arrow function return: `const f = (n: number) => { n * 2; }`?
- n * 2
* undefined
- It throws an error
> When you use `{ }`, you must write `return`. This is a very common mistake in `map` and `filter`.
Q: Why should you separate the total-price calculation from the screen-clicking part?
> A pure function can be tested in a few milliseconds, without a browser, and when it fails you know right away whether it is a calculation error or a UI error.
@real
The wait functions in a framework all take callbacks, for example `until(readValue, conditionIsTrue)`. The wait function does not know what you are waiting for; it only calls back the function that you gave it.
@summary
- One function, one job, a clear name.
- With `{ }` you must have `return`.
- A callback is a function that you give to someone else to call.

# L05 | Arrays, objects, and collections | 6 hours
@goal
- Use `map`, `filter`, `find`, `some`, `every` with confidence.
- Read destructuring and spread.
- Choose correctly between array, object, `Map`, and `Set`.
@theory
An **array** holds an ordered list. An **object** holds name-value pairs. Most test data is an *array of objects*: each object is one row.

| Method | The question it answers | Returns |
|---|---|---|
| `map` | What does each item turn into? | A new array, same length |
| `filter` | Which items do we keep? | A new array, maybe shorter |
| `find` | What is the first item that meets the condition? | The item or `undefined` |
| `some` | Is there at least one? | `boolean` |
| `every` | Are all of them? | `boolean` |

**The trap:** `[].every(...)` always returns `true`. If a locator finds no rows, the check "every row is correct" still PASSES. Always check the count first.

A **`Set`** holds values with no duplicates. A **`Map`** holds key-value pairs when the keys are dynamic data.

**Objects are assigned by reference.** `const b = a` does not make a copy; changing `b` also changes `a`. This is why one test can break the data of another test.
@code
```ts run
const results = [
  { id: 'TC-01', status: 'PASS', ms: 1200 },
  { id: 'TC-02', status: 'FAIL', ms: 5400 },
  { id: 'TC-03', status: 'PASS', ms: 900 },
];

const failedIds = results.filter((r) => r.status === 'FAIL').map((r) => r.id);
console.log(failedIds.join(','));                         // => TC-02
console.log(results.find((r) => r.id === 'TC-03')?.ms);   // => 900
console.log(results.some((r) => r.ms > 5000));            // => true
console.log([].every((x) => x === 'PASS'));               // => true
```

Read the first line from left to right: keep the FAIL rows, then take the `id` of each row.

Destructuring and spread:

```ts run
const base = { url: 'https://dev.example.com', timeout: 30, user: 'qa' };
const override = { timeout: 60 };

const config = { ...base, ...override };   // the later one overrides the earlier one
console.log(config.timeout);               // => 60
console.log(base.timeout);                 // => 30

const { user, timeout } = config;          // take them out as variables
console.log(`${user} ${timeout}`);         // => qa 60
```

This is exactly how many frameworks merge the default config with the config of each environment.

Count with an object and remove duplicates with `Set`:

```ts run
const statuses = ['PASS', 'FAIL', 'PASS'];
const count: Record<string, number> = {};
for (const s of statuses) count[s] = (count[s] ?? 0) + 1;
console.log(JSON.stringify(count));          // => {"PASS":2,"FAIL":1}
console.log([...new Set(statuses)].length);  // => 2
```

```ts bad
const allOk = rows.every((r) => r.price > 0);   // empty rows => true
```

```ts good
const allOk = rows.length > 0 && rows.every((r) => r.price > 0);
```
@practice
[B] From a list of 5 products `{ name, price }`, get the names of the products under 20 dollars, sorted by price from low to high.
?? `sort((a, b) => a.price - b.price)`. Remember that `sort` changes the original array.
[I] Write `summary(results)` that returns the total count, the PASS count, the FAIL count, and the list of ids that FAILED.
[A] Write `mergeConfig(defaults, override)`: merge two objects, but any key that has the value `null` in `override` is **removed** from the result.
?? `Object.entries` and `Object.fromEntries` together with `filter`.
@quiz
Q: The page shows an error, so the table has no rows. What does `rows.every(isValid)` return?
* true
- false
- It throws an error
> No item breaks the rule, so `every` returns `true`. This is a classic false PASS.
Q: After `const b = a; b.name = 'X';`, what is `a.name` (a is an object)?
* 'X'
- The old value
> `a` and `b` point to the same object. Use `{ ...a }` to make a shallow copy.
@real
Reading a table on the UI = `map` each row into an object, then `find` the row you need to check by its business key, instead of using "row number 3".
@summary
- `filter` to select, `map` to transform, `find` to get one.
- `every` on an empty array is `true`: check the count.
- Spread makes a shallow copy; the one written later overrides.

# L06 | Strings and regex | 4 hours
@goal
- Clean and split strings taken from the UI.
- Read and write simple regex.
- Know when a regex is too loose.
@theory
Text on the UI often has extra spaces, line breaks, and currency symbols. We need to clean it before we compare.

A **regex** is a pattern for finding text. The pieces you will use often:

| Symbol | Meaning | Example |
|---|---|---|
| `\d` | One digit | `\d{10}`: exactly 10 digits |
| `\s` | Space, line break | `\s+`: one or more |
| `.` | Any character | `.*`: any amount |
| `^` `$` | Start and end of the string | `^OK$`: exactly the word OK |
| `( )` | A group to take out | `Order (\d+)` |
| `a\|b` | a or b | `^(OK\|Yes)$` |
| `i` (flag) | Ignore upper/lower case | `/error/i` |

**Special characters** like `.`, `(`, `$` need a `\` in front if you want them to mean the literal character. When you put data into a regex, escape that data first.
@code
```ts run
const raw = '  Total:\n  $1,234.50 ';
const clean = raw.replace(/\s+/g, ' ').trim();
console.log(clean);                                // => Total: $1,234.50

const amount = Number(clean.replace(/[^\d.]/g, ''));
console.log(amount);                               // => 1234.5
```

- `/\s+/g`: every group of spaces. `g` means replace all, not only the first group.
- `[^\d.]`: a character that is **not** a digit or a dot.

Take the order number out of a message:

```ts run
const toast = 'Order OD0000012345 was created';
const match = toast.match(/OD(\d{10})/);
console.log(match?.[0]);   // => OD0000012345
console.log(match?.[1]);   // => 0000012345
```

`match` returns `null` when it finds nothing, so you need `?.`.

Escape data before you put it into a regex:

```ts run
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const label = 'Price (USD)';
console.log(new RegExp(`^${label}$`).test(label));            // => false
console.log(new RegExp(`^${escapeRe(label)}$`).test(label));  // => true
```

```ts bad
await page.locator('button', { hasText: /OK/ }).click();   // also matches "BOOK NOW"
```

```ts good
await page.getByRole('button', { name: 'OK', exact: true }).click();
```
@practice
[B] Write `parsePrice(text)` that works correctly with `'$29.99'`, `'USD 1,200'`, and `' 15 '`.
[I] From `'Showing 1-20 of 358 items'`, take out the three numbers 1, 20, 358 into one object.
?? Use three `(\d+)` groups.
[A] Write `getOrderId(text)`: return the order number, and `throw` an error that includes the text when it finds nothing. Why is this better than returning `undefined`?
@quiz
Q: Which regex matches only the exact word "Save", and does not match "Save as"?
- /Save/
* /^Save$/
- /Save*/
> `^` and `$` force the whole string to match.
Q: The check `/error/i.test(message)` FAILS for the sentence "Saved with no errors". Where is the problem?
> The regex is too loose: it matches the word "error" inside "errors". Check the exact expected message, or check the type of the error dialog.
@real
After a submit, the new document number often appears only in a message. The framework must get the **new** number, and not confuse it with old numbers that are already on the screen. The way to do it: record the numbers before you click, then look for a number that is not in that list.
@summary
- Clean the text first, compare after.
- Use `^...$` when you need an exact match.
- When you find nothing, report a clear error.

# L07 | Describing data with TypeScript | 5 hours
@goal
- Write `interface` and `type` for test data.
- Use union types instead of free strings.
- Read `Record`, `keyof`, `as const`.
@theory
A type is a **contract**. You write down the shape of the data, and the editor gives you hints and shows errors before you run.

- **`interface`**: describes an object.
- **`type`**: gives a name to any type, including unions.
- **Union** `A | B`: the value is A or B. `'PASS' | 'FAIL'` is better than `string`, because a typo like `'PAS'` is reported at once.
- **`?`**: an optional property. The user must handle the case where it is missing.
- **`Record<K, V>`**: an object with keys of type K and values of type V. If K is a union, you must declare every key.
- **`as const`**: keeps values in their most specific form, so you can build a union from an array.

Types exist only while you write code. When the code runs, they disappear. So TypeScript does **not** check data from an API or a JSON file for you.
@code
```ts
interface Product {
  name: string;
  price: number;
  tags?: string[];          // may be missing
}

type Role = 'customer' | 'manager' | 'admin';

interface TestCase {
  id: string;
  title: string;
  role: Role;
  input: Product;
  expected: 'accepted' | 'rejected';
}
```

Build a union from an array so you do not write it twice:

```ts run
const ORDER_STATUSES = ['New', 'Paid', 'Shipped'] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];   // 'New' | 'Paid' | 'Shipped'

const codes: Record<OrderStatus, string> = {
  New: 'N',
  Paid: 'P',
  Shipped: 'S',
};
for (const r of ORDER_STATUSES) console.log(`${r}=${codes[r]}`);
// => New=N
// => Paid=P
// => Shipped=S
```

Read the second line step by step: `typeof ORDER_STATUSES` gets the type of the array; `[number]` means "the type of any one item".

The benefit of `Record`: if you add `'Cancelled'` to the array but forget to add it to `codes`, TypeScript shows an error right away.

```ts bad
function login(role: string) { /* ... */ }
login('manger');         // typo, you only find it when you run
```

```ts good
function login(role: Role) { /* ... */ }
login('manager');        // a typo gets a red underline right in the editor
```
@practice
[B] Write an `interface` for payment information: last name, first name, postal code, note (optional).
?? Should the postal code be a `string` or a `number`? Remember lesson L03.
[I] Take 5 of your real manual test cases and describe them as an array `TestCase[]`. Do not use `any`.
[A] Create `Record<Role, Account>`, then add a new role. Write down where TypeScript shows errors and why that is useful.
@quiz
Q: `interface Config { url: string }` and the JSON file has no `url`. Does TypeScript show an error at run time?
- Yes
* No
> Types are removed at run time. Data from outside must be checked with real code.
Q: Why is `Record<Role, string>` safer than `Record<string, string>`?
> It forces you to declare every role, and it does not allow a typo in a role name.
@real
The config file of each environment should have its own interface. A new person looks at the interface and knows what to fill in, which fields are required, and which are not.
@summary
- Union instead of free strings.
- `Record` forces you to declare every key.
- Types do not protect you from wrong data at run time.

# L08 | unknown, narrowing, and generics | 4 hours
@goal
- Explain why `any` is dangerous and replace it with `unknown`.
- Narrow types with `typeof`, `in`, and a discriminator field.
- Read and write basic generics.
@theory
**`any` turns off type checking.** It also spreads: a result taken from `any` is also `any`. **`unknown`** also accepts every value, but it forces you to check before you use it.

**Narrowing** means making a type smaller with a condition. After `if (typeof x === 'string')`, TypeScript knows `x` is a string inside that block.

**Discriminated union**: every form has a shared discriminator field. This fits well when you describe the steps of a scenario.

A **generic** is a parameter for a type. `first<T>(list: T[]): T` reads as: "whatever type of list you give in, you get the same type back". `Promise<string>` and `Array<number>` are generics that you have already used.
@code
```ts run
function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value);
    if (!Number.isNaN(n)) return n;
  }
  throw new Error(`Cannot convert to a number: ${JSON.stringify(value)}`);
}

console.log(toNumber('42'));   // => 42
try { toNumber('abc'); } catch (e) { console.log((e as Error).message); }
// => Cannot convert to a number: "abc"
```

Describe a test step with a discriminated union:

```ts run
type Step =
  | { kind: 'fill'; label: string; value: string }
  | { kind: 'click'; button: string }
  | { kind: 'check'; text: string };

function describe(step: Step): string {
  switch (step.kind) {
    case 'fill':  return `Enter "${step.value}" into ${step.label}`;
    case 'click': return `Click ${step.button}`;
    case 'check': return `Check that "${step.text}" is visible`;
  }
}
console.log(describe({ kind: 'click', button: 'Login' }));   // => Click Login
```

In `case 'fill'`, TypeScript knows for sure that `label` and `value` exist. In `case 'click'` it does not.

Generic:

```ts run
function firstOrThrow<T>(list: T[], what: string): T {
  if (list.length === 0) throw new Error(`No ${what} found`);
  return list[0];
}
const n = firstOrThrow([10, 20], 'price');     // n: number
const s = firstOrThrow(['a', 'b'], 'name');    // s: string
console.log(n.toFixed(1), s.toUpperCase());    // => 10.0 A
```

```ts bad
const data: any = await response.json();
expect(data.totl).toBeUndefined();   // a typo in the name still PASSES
```

```ts good
const data = (await response.json()) as { total: number };
expect(data.total).toBe(3);          // a typo is reported as an error
```
@practice
[B] Write `isFilled(value: unknown): boolean` that returns `false` for `null`, `undefined`, and strings that contain only spaces.
[I] Add the step `{ kind: 'select'; label: string; option: string }` to `Step`. Which places does TypeScript tell you to fix?
[A] Write `groupBy<T>(list: T[], key: (item: T) => string): Record<string, T[]>` and use it to group test results by status.
?? Start with an empty object; for each item, create the array if it does not exist yet, then `push`.
@quiz
Q: When you receive data from outside and you do not know its shape, which type should you use?
- any
* unknown
- string
> `unknown` forces you to check before you use it.
Q: Does `as` in `data as Product` check the data at run time?
- Yes
* No
> `as` is only your promise to TypeScript. If the promise is wrong, the error shows up somewhere else, and it is harder to find.
@real
A shared wait function is usually generic: `until<T>(read: () => Promise<T>, ok: (v: T) => boolean): Promise<T>`. Because of this, the same wait function can wait for a string, a number, or a whole object.
@summary
- `any` turns off protection; `unknown` makes you check.
- The `kind` field helps TypeScript understand each branch.
- Generics keep the type information.

# L09 | Modules, files, and error handling | 4 hours
@goal
- Split code into modules with `import` / `export`.
- Read and write JSON files with `fs` and `path`.
- Throw and catch errors in the right place, and keep the root cause.
@theory
A **module** is a file. Only what has `export` can be used in another file. This way each file has one responsibility, and the inside parts are hidden.

An **Error** stops the program and carries a *stack trace*: the list of functions that were called. Read the stack trace from top to bottom, and find the first line that belongs to **your** code.

When do you use `try/catch`?
1. You **can handle** the error, for example by using another reasonable value.
2. You want to **add information** and then throw it again.
3. If you can do neither of the two, **do not catch it**. Letting the error come up is the best way to report it.

**`finally`** always runs, whether it succeeded or failed. Use it for cleanup: close a session, restore a config.
@code
`src/readJson.ts`:

```ts
import fs from 'node:fs';
import path from 'node:path';

export function readJson<T>(file: string): T {
  const full = path.resolve(file);
  if (!fs.existsSync(full)) throw new Error(`File not found: ${full}`);
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8')) as T;
  } catch (e) {
    throw new Error(`JSON file has a syntax error: ${full}`, { cause: e });
  }
}
```

- `path.resolve` creates the full path, and it works on both Windows and Linux.
- `cause` keeps the original error, so you have both the context and the detail.

Use it in another file:

```ts
import { readJson } from './readJson';
const users = readJson<{ name: string }[]>('data/users.json');
```

A custom error class helps you tell causes apart:

```ts run
class SetupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SetupError';
  }
}

function run(hasTestData: boolean) {
  if (!hasTestData) throw new SetupError('Missing test data');
  return 'done';
}

try {
  run(false);
} catch (e) {
  if (e instanceof SetupError) console.log(`BLOCKED: ${e.message}`);
  else throw e;              // unknown error: do not swallow it
} finally {
  console.log('cleanup');
}
// => BLOCKED: Missing test data
// => cleanup
```

```ts bad
try { await saveDraft(); } catch { /* ignore */ }
// the test keeps running and fails in an unrelated place
```

```ts good
try {
  await saveDraft();
} catch (e) {
  throw new Error('Could not save the draft before checking', { cause: e });
}
```
@practice
[B] Move the `parsePrice` function from L06 into its own file, `export` it, and reuse it in another file.
[I] Read a JSON file that holds a list of results, print a summary, then write the FAIL list to `failed.json`.
?? `fs.writeFileSync(file, JSON.stringify(data, null, 2))`.
[A] Find 3 places with `.catch(() => undefined)` in a real project. For each one, decide: is it reasonable, or is it hiding an error? Give your reason.
@quiz
Q: Which block always runs, whether the test fails or not?
- try
- catch
* finally
> That is why cleanup code must be in `finally` (or in the teardown part of a fixture).
Q: Why is catching an error and ignoring it more dangerous than not catching it?
> The root cause disappears. The test fails later, in another place, and you waste time investigating the wrong place.
@real
A good framework separates "wrong product" (FAIL), "missing precondition" (BLOCKED), and "script error" (ERROR). The base of this is different kinds of errors.
@summary
- One file, one responsibility, export only what is needed.
- Catch an error only when you can handle it or add information.
- Cleanup always goes in `finally`.

# L10 | Promise and async/await | 5 hours
@goal
- Explain what a Promise is and what states it has.
- Predict the run order of asynchronous code.
- Write `async` functions and use `await` in the right place.
@theory
Opening a web page takes 2 seconds. Node does not stand still and wait; it gets back a **Promise**: a "claim ticket" for a result in the future.

Three states: **pending** (waiting) → **fulfilled** (done, has a value) or **rejected** (error).

**`await`** pauses *the current function* until the Promise is done, then takes out the value. If the Promise is rejected, `await` throws the error, so `try/catch` works as normal.

**`async`** in front of a function makes that function **always** return a Promise, even when you `return 5`.

The **event loop** decides the order:
1. Run all the synchronous code.
2. Run the Promise continuations (microtasks).
3. Run `setTimeout` and other events.

Almost every Playwright command that touches the browser returns a Promise, so it needs `await`. The exception: creating a locator (`page.getByRole(...)`) is only a description, so it does not need `await`.
@code
```ts run
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
// => A
// => D
// => C
// => B
```

Even with a 0 ms wait, `B` still runs last: synchronous code first, then Promises, and timers last.

```ts run
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function loadPrice(): Promise<number> {
  await sleep(20);          // simulate a network call
  return 29.99;
}

const wrong = loadPrice();           // missing await
console.log(wrong instanceof Promise);   // => true

const price = await loadPrice();
console.log(price);                  // => 29.99
```

(The `sleep` function here is only to simulate delay while you learn. In a real test, do not wait with a fixed time.)

In Playwright:

```ts
test('login', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Login' }); // no await: only a description
  await button.click();                                       // await: a real action
  const text = await page.getByTestId('title').textContent(); // await: reads a real value
});
```

```ts bad
if (page.getByText('Error').isVisible()) {   // a Promise is always truthy!
  throw new Error('There is an error');
}
```

```ts good
if (await page.getByText('Error').isVisible()) {
  throw new Error('There is an error');
}
```
@practice
[B] On paper, predict the print order of 6 code snippets that use `setTimeout`, `.then`, and `await`, then run them to check.
[I] Write `withTimeout(promise, ms)`: return the result if it is in time, and throw an error if it is late.
?? `Promise.race` between the original promise and a promise that rejects after `ms`. Remember to remove the timer with `clearTimeout`.
[A] Open a real page object. Mark which lines need `await` and which do not, and explain each line.
@quiz
Q: What does the function `async function f() { return 5; }` return when you call `f()`?
- 5
* A Promise that holds 5
- undefined
> An `async` function always returns a Promise. You need `await f()` to get 5.
Q: Why does `if (locator.isVisible())` always go into the true branch?
> `await` is missing, so the condition is a Promise. A Promise is an object, and an object is always truthy.
@real
A missing `await` before `expect(locator)` is a dangerous mistake: the test can finish before the check is done and report PASS. In Phase 6 you will turn on the ESLint rule `no-floating-promises` so the machine catches this mistake for you.
@summary
- A Promise is a future result; `await` takes that result out.
- `async` always returns a Promise.
- A locator does not need `await`; actions and checks do.

# L11 | Order, parallel runs, and race conditions | 6 hours
@goal
- Choose correctly between sequential runs and `Promise.all`.
- Find a missing `await` and `forEach` with an async function.
- Explain race conditions and how to avoid them.
@theory
**Sequential**: the next job needs the result of the previous job. **Parallel**: the jobs are independent and can start at the same time.

| Tool | Use when |
|---|---|
| `await` line by line, `for...of` | Steps on the same screen |
| `Promise.all([...])` | Many independent jobs, and you need all of them to succeed |
| `Promise.allSettled([...])` | You want the result of each job, including failed jobs (for example: cleanup) |

Do **not** run many actions in parallel on the same page. There is only one mouse pointer and one focused field.

**Race condition**: the result depends on which job finishes first. This is the root of many tests that sometimes PASS and sometimes FAIL.

A special pattern: **listen first, act after**. If you click the button first and then wait for the event, the event may have already happened.
@code
```ts run
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const start = Date.now();
await sleep(60); await sleep(60);
console.log(Date.now() - start >= 110);      // => true

const start2 = Date.now();
await Promise.all([sleep(60), sleep(60)]);
console.log(Date.now() - start2 < 110);      // => true
```

`forEach` does not wait for an async function:

```ts run
const sleep2 = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const done: string[] = [];

['a', 'b'].forEach(async (x) => { await sleep2(10); done.push(x); });
console.log(done.length);          // => 0

for (const x of ['c', 'd']) { await sleep2(20); done.push(x); }
console.log(done.join(''));        // => abcd
```

The "listen first" pattern:

```ts bad
await page.getByRole('button', { name: 'Export' }).click();
const download = await page.waitForEvent('download');   // may have already been missed
```

```ts good
const downloadPromise = page.waitForEvent('download');  // register first, do not await yet
await page.getByRole('button', { name: 'Export' }).click();
const download = await downloadPromise;
```

A race condition with a cache:

```ts
const cache = new Map<string, boolean>();

async function exists(id: string): Promise<boolean> {
  if (!cache.has(id)) {
    cache.set(id, await callApi(id));   // while waiting, a second call also sees "not there yet"
  }
  return cache.get(id)!;
}
// Call it 10 times in parallel with the same id => it may call the API 10 times
```

The fix: store the **Promise** in the cache immediately, before you wait. Try writing it yourself in the practice part.
@practice
[B] Write a function that loads 3 "fake pages" (each page waits 100 ms) in two ways, then measure and compare the time.
[I] Fix a snippet that uses `forEach(async ...)` in two versions: sequential and parallel.
[A] Fix the function `exists` so that 10 parallel calls make exactly 1 API call. Write a check that proves it.
?? Change the cache type to `Map<string, Promise<boolean>>`. Think more: if that call fails, what does the cache keep?
@quiz
Q: You need to close 3 browser sessions, and you want every session to be tried even if an earlier one fails. What do you use?
- Promise.all
* Promise.allSettled
- forEach with async
> `allSettled` waits for all of them and tells you each result. After that, check and report the errors you met.
Q: Should you fill 5 input fields with `Promise.all` to make it faster?
- Yes
* No
> The actions fight for focus on the same page. The result is not stable.
@real
In a multi-role framework, the fixture opens extra sessions for the manager and the admin. If, during cleanup, the first session fails and the code stops, the later sessions will not be closed.
@summary
- Sequential when jobs depend on each other; parallel when they are independent.
- Do not use `forEach` with an async function.
- Register the wait for an event before you act.

# L12 | Polling, timeouts, and waiting on conditions | 5 hours
@goal
- Write a condition-based wait function yourself.
- Explain why a fixed `sleep` is both slow and unstable.
- Decide when a timeout must throw an error.
@theory
`sleep(5000)` is wrong in both directions: if the system is fast, you waste 5 seconds; if the system takes 6 seconds, it still fails.

**Polling**: read the value → check → if not ready, rest briefly → read again, until it is ready or time runs out. The rest *between two reads* is fine, because the loop stops as soon as the condition is true.

**Back-off**: a short rest at the start (100 ms), longer later (1 second). You get a quick response without overloading the system.

**Three questions when you design a wait function:**
1. Which *condition* are you waiting for? It must be something you can observe.
2. What happens on timeout? The default is to **throw an error**, with the last value that you read.
3. Can the condition be true **too early**? For example: "the loading icon is not visible" is also true *before* it has had time to appear.

**Settle**: when there is no signal at all, wait until the value does not change for a short period.
@code
```ts run
interface WaitOptions { timeout?: number; intervals?: number[]; what?: string }

async function waitUntil<T>(
  read: () => Promise<T> | T,
  ok: (value: T) => boolean,
  { timeout = 5000, intervals = [50, 100, 250, 500], what = 'condition' }: WaitOptions = {},
): Promise<T> {
  const end = Date.now() + timeout;
  let last: T;
  for (let i = 0; ; i++) {
    last = await read();
    if (ok(last)) return last;                       // ready: return at once
    if (Date.now() >= end) {
      throw new Error(`Timed out after ${timeout}ms waiting for ${what}. Last value: ${JSON.stringify(last)}`);
    }
    const pause = intervals[Math.min(i, intervals.length - 1)];
    await new Promise((r) => setTimeout(r, pause));
  }
}

let calls = 0;
const status = await waitUntil(() => (++calls < 3 ? 'PENDING' : 'DONE'), (s) => s === 'DONE');
console.log(status, calls);    // => DONE 3

try {
  await waitUntil(() => 'PENDING', (s) => s === 'DONE', { timeout: 120, what: 'status DONE' });
} catch (e) { console.log((e as Error).message); }
// => Timed out after 120ms waiting for status DONE. Last value: "PENDING"
```

- `read` and `ok` are callbacks (L04), `T` is a generic (L08): everything you learned comes together here.
- The error message says *what you waited for, how long, and what you saw*. The reader understands at once without running it again.

Playwright has a built-in equivalent tool:

```ts
await expect
  .poll(async () => (await api.getOrder(id)).status, { timeout: 30_000 })
  .toBe('COMPLETED');
```

```ts bad
await page.waitForTimeout(5000);
expect(await page.getByTestId('status').textContent()).toBe('Done');
```

```ts good
await expect(page.getByTestId('status')).toHaveText('Done', { timeout: 30_000 });
```
@practice
[B] Type `waitUntil` again without looking at the lesson, then run the two examples above again.
[I] Write `settle(read, stableMs, timeout)`: return the value when it does not change for `stableMs`.
?? Keep the previous value as `JSON.stringify` and the time when it last changed.
[A] A function that collects toasts always waits a full 3 seconds. Redesign it to return as soon as it sees the expected message, but it must still work for the case "I am sure there are no errors". How are these two cases different?
?? To prove "yes", you can stop early. To prove "none", you must watch for a whole period of time, or wait for another end signal.
@quiz
Q: A wait function times out but does not report an error, it just continues. What is the result?
> The test fails at a later step with an unrelated message, or worse, it checks data that is not ready. A wait function should throw an error, or return a clear result so the caller can decide.
Q: Which condition is best to know that a table has finished loading after a filter?
- Wait 2 seconds
- The loading icon is gone
* The first row contains the filtered value
> Wait for the business result that the user sees. The loading icon may not have appeared yet.
@real
Enterprise applications often recalculate after you leave an input field, and no signal tells you they are done. The framework must combine: wait for the UI to be idle, wait for the expected state, then wait for the value to settle.
@summary
- Wait for a condition, not for time.
- On timeout, say clearly: what you waited for, how long, what you saw.
- Watch out for a condition that is true too early.

# G1 | Mini-project and Gate 1 | End of week 4 and week 6
@project
### Project 1: Result Analyzer
A command-line program that reads a test result file and prints a summary.

**Input** `results.jsonl`, each line is one JSON:

```json
{"id":"TC-01","status":"PASS","ms":1200}
```

**Requirements**
1. Take the file path from the command line (`process.argv[2]`).
2. Print the total count for each status, and the list of ids that are not PASS.
3. A broken JSON line: report the line number, and do not stop the program.
4. An empty file: report "No results found". It must **not** print PASS.
5. Do not use `any`. `npx tsc --noEmit` has no errors.

### Project 2: Polling library
Package `waitUntil` and `settle` into one module, with at least 5 checks: ready at once, ready after a few tries, timeout, the read function throws an error, the value fluctuates and then becomes stable.
@gate
Work alone, **no AI**, you may look at the official documentation.
- Write a program of 40-60 lines with full types, from a task you have not seen before.
- Read aloud and explain every line of a real helper file.
- Find 5 async bugs that were planted in a piece of code.
- Rewrite the condition-based wait function in 30 minutes.

**You pass when:** you can do all four tasks on your own. If not, go back to the exact lesson where you are weak. Do not start learning from the beginning.
