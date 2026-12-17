# L31 | HTTP and API testing | 6 hours
@goal
- Read and understand requests, responses, status codes, headers and bodies.
- Write API tests with the `request` fixture.
- Check both the happy path and the failure path.
@theory
When you click a button, the browser sends a **request** and the server returns a **response**. An API test skips the UI and talks straight to the server.

| Method | Meaning | Safe to call again? |
|---|---|---|
| GET | Read | Yes |
| POST | Create | No: it may create two records |
| PUT | Replace everything | Yes |
| PATCH | Change part of a record | Depends on the API |
| DELETE | Delete | Yes |

The standard word for "safe to repeat" is **idempotent**: the final state is the same after one call or five. The status can still differ: the second DELETE often returns 404.

| Status | Group | Examples |
|---|---|---|
| 2xx | Success | 200 OK, 201 Created, 204 No Content |
| 3xx | Redirect | 302 to the login page |
| 4xx | Caller error | 400, 401 not logged in, 403 no permission, 404 |
| 5xx | Server error | 500, 503 |

**Status 200 is not enough.** The server can return 200 with wrong data, or with an HTML login page. Check the content too.

**GraphQL** makes this rule even more important. Usually every call is a POST to one endpoint, such as `/graphql`, and the body says which data you want. When part of a query fails, the server can still answer 200 and describe the problem in an `errors` field. So a GraphQL test checks that `errors` is absent first, then checks `data`.

**Where should a test live?** Calculation rules and many data combinations: API (fast, stable). Display, interaction and user flows: UI.
@code
We use Restful Booker, a public API for practice. In the config:

```ts
use: {
  baseURL: 'https://restful-booker.herokuapp.com',
  extraHTTPHeaders: { Accept: 'application/json' },
},
```

```ts
import { test, expect } from '@playwright/test';

const newBooking = {
  firstname: 'An', lastname: 'Le', totalprice: 120, depositpaid: true,
  bookingdates: { checkin: '2027-01-10', checkout: '2027-01-12' },
  additionalneeds: 'Breakfast',
};

test('create a booking, then read it back', async ({ request }) => {
  const created = await request.post<{ bookingid: number }>('/booking', { data: newBooking });
  expect(created.status()).toBe(200);
  const { bookingid } = await created.json();

  const read = await request.get(`/booking/${bookingid}`);
  expect(read.status()).toBe(200);
  expect(await read.json()).toEqual(newBooking);
});
```

- `data` is converted to JSON automatically, and the `Content-Type` header is added for you.
- `post<{ bookingid: number }>` gives `json()` a type (Playwright 1.63 or later; before that, write `as { bookingid: number }` after `json()`). It only informs TypeScript. Nobody checks that the server really sent that shape.
- `toEqual` compares the **whole** object. `toMatchObject` compares only the fields you list.
- Reading back with GET is what proves the data was **saved**. The POST response may only repeat what you sent.
- This API returns 200 on create, even though 201 is the standard. Your expectation must follow that API's documentation.

A negative case:

```ts
test('cannot delete without a token', async ({ request }) => {
  const { bookingid } = await (await request.post('/booking', { data: newBooking })).json();

  const res = await request.delete(`/booking/${bookingid}`);
  expect(res.status()).toBe(403);

  const still = await request.get(`/booking/${bookingid}`);
  expect(still.status()).toBe(200);          // the record is still there
});
```

```ts bad
expect(res.ok()).toBeTruthy();               // a failure only says: false
```

```ts good
expect(res.status(), await res.text()).toBe(200);   // a failure includes what the server returned
```
@practice
[B] Write a test for GET on the booking list, and a GET for an id that does not exist.
[I] Write a data-driven table for 5 invalid inputs. Record the real behavior of the API and judge it: is it reasonable, or is it a bug?
[A] Pick a screen you often test. Use the Network tab in DevTools and list the APIs called when you save. Which UI cases could move down to the API?
@quiz
Q: An API returns status 200, but the body is the HTML of the login page. What happened?
> The session expired, the request was redirected to the login page, and that page returned 200. You also need to check `content-type`.
Q: Which status means "logged in, but not allowed"?
- 401
* 403
- 404
> 401: the server does not know who you are. 403: the server knows who you are but does not allow it.
@real
The skill of reading the API to explain a UI bug (a hidden field sent `null`, or an old value) is the foundation of this lesson. Now you turn that manual check into a test.
@summary
- Check the status **and** the content.
- Read back to prove the data was saved.
- Negative case: confirm the data was not changed.
@more
- [Playwright: API testing](https://playwright.dev/docs/api-testing): the `request` fixture, setup and cleanup through an API.
- [MDN: HTTP request methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods): what each method promises, and which ones are idempotent.
- [MDN: HTTP status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status): look up any code you meet.
- [GraphQL: Serving over HTTP](https://graphql.org/learn/serving-over-http/): how requests look, and why errors can come with status 200.

# L32 | A typed API client | 6 hours
@goal
- Put API calls into one client class.
- Write an error class that carries context.
- Understand OData filters and CSRF tokens.
@theory
When 20 tests all call `/booking`, the URL, headers and error handling get repeated. An **API client** does for the API what a page object does for a screen.

**Good design**
- Methods named after business actions: `create(booking)`, not `post(url)`.
- Throw an error on failure by default, with the method, URL, status and body.
- Provide a way to get the raw response for negative tests.

**OData** is a common API standard in SAP systems. You filter with parameters in the URL:

```text
/Orders?$filter=status eq 'NEW' and qty gt 5&$select=id,qty&$top=10
```

In OData, a `'` inside a string must be written as `''`. If not, the name `O'Brien` breaks the filter.

The example is written for reading. In a real URL, the value must also be **encoded**: a space becomes `%20`, and `&` becomes `%26`. Without that, the `&` in `Salt & Co` ends the filter too early.

**CSRF token**: the server asks for a secret code on every write, so that another website cannot borrow your session. The flow with SAP: GET with the header `X-CSRF-Token: Fetch` → take the token from the response → send that token with the write, **in the same session**.
@code
```ts
import type { APIRequestContext, APIResponse } from '@playwright/test';

export interface Booking {
  firstname: string; lastname: string; totalprice: number; depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
}

export class ApiError extends Error {
  constructor(readonly status: number, readonly body: string, what: string) {
    super(`${what} -> ${status}: ${body.slice(0, 300)}`);
    this.name = 'ApiError';
  }
}

async function readJson<T>(res: APIResponse, what: string): Promise<T> {
  const body = await res.text();
  const type = res.headers()['content-type'] ?? '';
  if (!res.ok() || !type.includes('json')) throw new ApiError(res.status(), body, what);
  return JSON.parse(body) as T;
}

export class BookingApi {
  private token?: string;
  constructor(private readonly request: APIRequestContext) {}

  async login(username: string, password: string): Promise<void> {
    const res = await this.request.post('/auth', { data: { username, password } });
    const { token } = await readJson<{ token?: string }>(res, 'POST /auth');
    if (!token) throw new Error('API login failed: no token');
    this.token = token;
  }

  async create(data: Booking): Promise<number> {
    const res = await this.request.post('/booking', { data });
    return (await readJson<{ bookingid: number }>(res, 'POST /booking')).bookingid;
  }

  async get(id: number): Promise<Booking> {
    return readJson<Booking>(await this.request.get(`/booking/${id}`), `GET /booking/${id}`);
  }

  async remove(id: number): Promise<void> {
    const res = await this.request.delete(`/booking/${id}`, { headers: { Cookie: `token=${this.token}` } });
    if (!res.ok()) throw new ApiError(res.status(), await res.text(), `DELETE /booking/${id}`);
  }
}
```

- This API returns **200** even for a wrong password, but without a `token`. So `login` must check this itself.
- `content-type` is checked to catch the case where you get an HTML page back.

Escaping for OData: double the quotes first, then encode the whole filter before you put it in the URL.

```ts run
const q = (s: string) => s.replace(/'/g, "''");
const filter = `name eq '${q("O'Brien & Co")}'`;
console.log(filter);                       // => name eq 'O''Brien & Co'
console.log(encodeURIComponent(filter));   // => name%20eq%20'O''Brien%20%26%20Co'
```

A write with CSRF:

```ts
async function postWithCsrf(request: APIRequestContext, service: string, path: string, data: unknown) {
  const head = await request.get(service, { headers: { 'X-CSRF-Token': 'Fetch' } });
  const token = head.headers()['x-csrf-token'];
  if (!token) throw new Error(`Could not get a CSRF token from ${service}`);
  return request.post(service + path, { data, headers: { 'X-CSRF-Token': token } });
}
```

Playwright returns header names in **lowercase**.
@practice
[B] Add `update(id, data)` (PUT) and `patch(id, partial)` to `BookingApi`.
?? The type for `patch`: `Partial<Booking>`.
[I] Write a `bookingApi` fixture that is already logged in, remembers the ids it created, and deletes them at the end.
[A] Explain line by line an OData write function in a real framework: where is the token taken from, how is an error reported, and what happens when the session is lost?
@quiz
Q: Why should a client throw an error by default instead of returning the response for the test to check?
> A call used to *prepare* data that fails silently makes the test fail at a different step. For negative tests, use a separate method that returns the raw response.
Q: A write returns 403 even though you are logged in and have permission. With an SAP system, what is your first suspect?
* A missing or wrong CSRF token
- A wrong password
- A URL that does not exist
> The response often has the header `x-csrf-token: Required`.
@real
An internal API client is the strongest tool for preparing data: turning on a promotion through the API takes under a second, while through the admin UI it takes half a minute and many things can break.
@summary
- A client for an API is like a page object for a screen.
- Errors must carry the method, URL, status and body.
- Escape data; understand CSRF when writing.
@more
- [Playwright: APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext): every method and option your client can use.
- [OData 4.01: URL conventions](https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part2-url-conventions.html): the exact rules for `$filter`, quotes and encoding.
- [UI5: OData V4 model, security token handling](https://github.com/UI5/docs/blob/main/docs/04_Essentials/model-instantiation-and-data-access-9613f1f.md): how a UI5 app itself fetches and renews the CSRF token.
- [MDN: Cross-site request forgery](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF): the attack that the token prevents.

# L33 | API schema and authentication | 4 hours
@goal
- Check the structure of a response, not only the status.
- Tell 401 from 403; send a Bearer token correctly.
- Get an access token and reuse it in tests.
@theory
**TypeScript does not check data at run time.** Writing `as Booking` is only a promise to the compiler. If the server returns the wrong type, the test goes on and breaks somewhere else, where it is harder to understand. To be sure, **check the schema**: which fields are required, which type they have, which values are allowed.

| Check | What it finds |
|---|---|
| Status | Whether the request succeeded |
| Schema | Missing fields, wrong types, renamed fields |
| Values | Wrong business results: total, state |

You need all three. A correct schema does not mean the values are correct.

**Authentication** answers "who are you?". **Authorization** answers "what are you allowed to do?".

| Status | Meaning | Example |
|---|---|---|
| 401 | Not authenticated: the token is missing, wrong or expired | Call the API without a token |
| 403 | We know who you are, but you are not allowed | A customer calls an admin API |
| 404 | Does not exist, or the system hides that it exists on purpose | Open another person's order |

A **Bearer token** is sent in the header `Authorization: Bearer <token>`. Anyone who has the token can use it, so treat it like a password: do not print it in a log, do not put it in Git.

**OAuth 2.0** is the standard for issuing access tokens. For tests that call an API directly, you often meet *client credentials*: send a client id and a secret to the token endpoint and get a token that expires. A real person who logs in through the browser uses another type with a redirect; in that case reuse the login session (L29).
@code
A hand-written schema check, to understand what a library does:

```ts run
interface Order { id: number; status: 'new' | 'paid'; note?: string }

function orderProblems(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) return ['not an object'];
  const o = value as Record<string, unknown>;
  const problems: string[] = [];
  if (typeof o.id !== 'number') problems.push(`id: expected number, got ${typeof o.id}`);
  if (o.status !== 'new' && o.status !== 'paid') problems.push(`status: unknown value "${o.status}"`);
  if (o.note !== undefined && typeof o.note !== 'string') problems.push('note: expected string');
  return problems;
}

function parseOrder(value: unknown): Order {
  const problems = orderProblems(value);
  if (problems.length) throw new Error(`Order does not match the schema: ${problems.join('; ')}`);
  return value as Order;      // now the promise has evidence
}

console.log(parseOrder({ id: 7, status: 'paid' }).id);   // => 7
try {
  parseOrder({ id: '7', status: 'done' });
} catch (e) {
  console.log((e as Error).message);
  // => Order does not match the schema: id: expected number, got string; status: unknown value "done"
}
```

A real project should use a library such as Zod. You declare it once and get both the run-time check and the TypeScript type:

```ts
import { z } from 'zod';

const Order = z.object({
  id: z.number().int(),
  status: z.enum(['new', 'paid']),
  note: z.string().optional(),
});
type Order = z.infer<typeof Order>;

test('an order matches the schema', async ({ request }) => {
  const res = await request.get('/orders/7');
  expect(res.status()).toBe(200);
  const order = Order.parse(await res.json());   // throws and names the wrong field
  expect(order.status).toBe('paid');             // only then check the values
});
```

Get the token once per worker:

```ts
export const test = base.extend<{}, { token: string }>({
  token: [async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext();
    const res = await ctx.post(process.env.TOKEN_URL!, {
      form: {
        grant_type: 'client_credentials',
        client_id: process.env.CLIENT_ID!,
        client_secret: process.env.CLIENT_SECRET!,
      },
    });
    if (!res.ok()) throw new Error(`Could not get a token: ${res.status()}`);   // do not print the body
    await use((await res.json()).access_token);
    await ctx.dispose();
  }, { scope: 'worker' }],
});
```

A permission matrix, one test per cell:

```ts
const cases = [
  { who: 'no token', headers: {}, status: 401 },
  { who: 'wrong token', headers: { Authorization: 'Bearer wrong' }, status: 401 },
  { who: 'customer', headers: bearer(customerToken), status: 403 },
  { who: 'admin', headers: bearer(adminToken), status: 200 },
];
```

```ts bad
const order = (await res.json()) as Order;   // checks nothing at all
```

```ts good
const order = Order.parse(await res.json());
```
@practice
[B] Write a schema check for the create-booking response of Restful Booker: `bookingid` is a number, `booking.firstname` is a string.
[I] Rewrite it with Zod, then break the schema on purpose and read the message. Does it tell you which field is wrong?
?? Try `safeParse` to get the list of problems without an exception.
[A] Draw a permission matrix for an API you know: 3 roles × 4 actions. Which cell is the most dangerous if it is wrong? Write the tests for those cells first.
@quiz
Q: A logged-in customer calls an API that is only for admins. Which status is correct?
- 401
* 403
- 500
> The system knows who is calling but does not allow it. 401 is for callers who are not authenticated.
Q: You write `const b = (await res.json()) as Booking`. The server renames the field `firstname`. What happens?
- TypeScript reports an error at run time
* No error on this line, `b.firstname` is undefined
- Playwright reports FAIL by itself
> TypeScript types are removed at run time. Only a schema check finds the problem right there.
Q: Why should the error for a failed token request not print the whole response?
> The response can contain a token or other sensitive data, and many people can read CI logs.
@real
A schema check catches a bug that is common when several teams work together: the backend renames a field, the screen shows an empty box, and nobody knows why. Do not be too strict: a new extra field is usually not a bug, so forbid unknown fields only when the requirement says so.
@summary
- Check the status, the schema, then the values.
- 401: we do not know who you are. 403: we know, but you may not.
- A token is a password: do not log it, do not commit it.
@more
- [Zod: Basic usage](https://zod.dev/basics): declare a schema, `parse` and `safeParse`.
- [JSON Schema: Getting started](https://json-schema.org/learn/getting-started-step-by-step): a schema standard that works in every language.
- [MDN: HTTP authentication](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Authentication): the `Authorization` header, 401 and 403.
- [OAuth 2.0](https://oauth.net/2/): the ways to get a token.

# L34 | SQL for QA | 5 hours
@goal
- Write `SELECT` with `WHERE`, `JOIN` and `GROUP BY` to check data.
- Find bad data: duplicates, orphans, totals that do not match.
- Use a database in tests safely.
@theory
A screen that says "Saved" does not prove that the data was saved correctly. SQL lets you look straight at the data.

**The order in which a statement runs** is different from the order in which you write it:

| Step | Part | What it does |
|---|---|---|
| 1 | `FROM`, `JOIN` | Takes and combines tables |
| 2 | `WHERE` | Filters single rows |
| 3 | `GROUP BY` | Builds groups |
| 4 | `HAVING` | Filters groups |
| 5 | `SELECT` | Chooses columns, calculates |
| 6 | `ORDER BY`, `LIMIT` | Sorts and limits |

That is why a condition on the result of `COUNT` goes in `HAVING`, not in `WHERE`.

**`JOIN`** keeps only the rows that match in both tables. **`LEFT JOIN`** keeps every row on the left; where nothing matches, the columns on the right are `NULL`. This is how you find missing data.

**`NULL` means "unknown"**. `NULL = NULL` is not true, so you must write `IS NULL`.

**Safety rules**
1. Use a **read-only** account. A QA checks data and does not change it directly.
2. Prepare data through the API or the screen. Writing straight into a table skips the business rules and creates data that could never exist.
3. Do not glue strings into a statement; use parameters.
4. Never experiment on production.
@code
Node.js has SQLite built in, good for practice (no flag needed since 22.13; it is still experimental, so it prints a warning line). You can run this whole block right away:

```ts run
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(`
  CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, email TEXT);
  CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total INTEGER, status TEXT);
  INSERT INTO customers VALUES (1,'An','an@shop.test'), (2,'Binh','binh@shop.test'), (3,'Chi','an@shop.test');
  INSERT INTO orders VALUES (10,1,300,'paid'), (11,1,200,'new'), (12,2,500,'paid'), (13,9,100,'new');
`);
const show = (sql: string, ...params: (string | number)[]) =>
  console.log(db.prepare(sql).all(...params).map((row) => Object.values(row).join(' ')).join(' | '));

// Filter and sort
show('SELECT id, total FROM orders WHERE status = ? ORDER BY total DESC', 'paid');
// => 12 500 | 10 300

// Join tables and add up per customer
show(`SELECT c.name, COUNT(o.id), SUM(o.total) FROM customers c
      JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY c.name`);
// => An 2 500 | Binh 1 500

// Duplicate emails
show('SELECT email, COUNT(*) FROM customers GROUP BY email HAVING COUNT(*) > 1');
// => an@shop.test 2

// "Orphan" orders: the customer does not exist
show('SELECT o.id FROM orders o LEFT JOIN customers c ON c.id = o.customer_id WHERE c.id IS NULL');
// => 13
```

The last two statements are everyday patterns for a QA: **find duplicates** and **find orphans**.

In a test, wait for the data with `expect.poll`, because the system can write later than the screen updates:

```ts
test('a placed order is saved', async ({ page, db }) => {
  const id = await placeOrder(page);
  await expect.poll(() => db.orderStatus(id), { timeout: 10_000 }).toBe('new');
});
```

```ts bad
db.query(`SELECT * FROM orders WHERE id = '${id}'`);   // glued string: fragile and open to SQL injection
```

```ts good
db.query('SELECT status FROM orders WHERE id = $1', [id]);   // PostgreSQL style
```
@practice
[B] With the data above, write a statement that counts orders per `status`.
[I] Find the customers who have **no** order yet.
?? Start from the `customers` table and use `LEFT JOIN`.
[A] Add a table `order_items (order_id, price, qty)`. Write a statement that finds orders whose `total` differs from the sum of `price * qty`. What kind of bug is this?
?? Group by order, then filter the groups with `HAVING`.
@quiz
Q: To find emails that appear more than once, where does the count condition go?
- WHERE COUNT(*) > 1
* HAVING COUNT(*) > 1
- ORDER BY COUNT(*) > 1
> `WHERE` filters rows before they are grouped, so there is no count yet.
Q: What does `SELECT * FROM users WHERE phone = NULL` return when 5 people have no phone number?
- 5 rows
* 0 rows
- An error
> A comparison with NULL is never true. Write `phone IS NULL`.
Q: Why should you not create test data with `INSERT` straight into a table?
> It skips the rules of the application: default values, related tables, history. The data can be in a state that never happens in real life, and the test then finds false bugs.
@real
Not every test needs SQL. If the user can see the result on a screen or through the API, check it there first. SQL helps most when you investigate a bug, when you check migrated data, and when the result is not shown anywhere.
@summary
- `WHERE` filters rows, `HAVING` filters groups, `LEFT JOIN` + `IS NULL` finds what is missing.
- Read only, use parameters, stay away from production.
- Prepare data through the API, check it with SQL when needed.
@more
- [PostgreSQL: Tutorial, the SQL part](https://www.postgresql.org/docs/current/tutorial-sql.html): learn step by step from `SELECT` to `JOIN`.
- [SQLite: SELECT](https://www.sqlite.org/lang_select.html): look up the full syntax.
- [Node.js: SQLite](https://nodejs.org/api/sqlite.html): the module used in the example.

# L35 | Combining API and UI | 6 hours
@goal
- Prepare and clean up data with the API, verify with the UI.
- Wait for and check the requests the UI sends.
- Mock a response when needed.
@theory
A good end-to-end test: **API prepares → UI performs the behavior under test → UI or API verifies → API cleans up**.

The rule: the behavior *being tested* must go through the UI. Everything else can take a shortcut.

**Sharing the session.** `page.request` shares cookies with the page: if you are logged in on the UI, you can call the API. The `request` fixture keeps its own separate cookies. It starts from the `storageState` in your config if there is one (L29), but it never sees a login that happens on the page during the test.

**Three ways to work with the network**

| Task | Tool | Use when |
|---|---|---|
| Wait for a response | `page.waitForResponse` | You need to know the server has finished processing |
| Inspect the request sent | `response.request().postDataJSON()` | You check that the UI sends the right data |
| Mock | `page.route` | A 500 error, an empty list, or any case that is hard to create |

**Mocks have limits**: they only test the UI. If the real API changes, the mock test still PASSES. Always keep some tests running against the real system.
@code
Wait for the right response and check the data that was sent:

```ts
const saved = page.waitForResponse(
  (r) => r.url().includes('/api/orders') && r.request().method() === 'POST',
);
await page.getByRole('button', { name: 'Save' }).click();
const res = await saved;

expect(res.status()).toBe(201);
expect(res.request().postDataJSON()).toMatchObject({ qty: 2, customer: 'C001' });
```

The "register first, click later" pattern from L11 is back. The condition includes the method, so it does not catch a GET call to the same URL by mistake.

Mock a server error. This example runs on its own, with no website needed:

```ts
test('shows a message when the server fails', async ({ page }) => {
  await page.route('**/api/orders', (route) =>
    route.fulfill({ status: 500, json: { message: 'DB down' } }),
  );
  await page.route('https://shop.test/', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<button onclick="load()">Load</button><p role="alert"></p>
        <script>
          async function load() {
            const r = await fetch('/api/orders');
            document.querySelector('p').textContent = r.ok ? 'OK' : 'Please try again';
          }
        </script>`,
    }),
  );

  await page.goto('https://shop.test/');
  await page.getByRole('button', { name: 'Load' }).click();
  await expect(page.getByRole('alert')).toHaveText('Please try again');
});
```

Two traps with `page.route`:
- The pattern must match the **whole** URL. `**/api/orders` does not catch `/api/orders?status=NEW`; for that, use `**/api/orders?*` or a regular expression.
- It only catches requests sent by the page. Calls through `page.request` or `request` still go to the real server.

A complete combination:

```ts
test('an order created by API shows correctly in the UI', async ({ page, orderApi }) => {
  const order = anOrder({ qty: 3 });
  const id = await orderApi.create(order);        // fast preparation
  try {
    await page.goto(`/orders/${id}`);             // the behavior under test
    await expect(page.getByLabel('Quantity')).toHaveValue('3');
  } finally {
    await orderApi.remove(id);                    // clean up even if the check above fails
  }
});
```

`finally` has a limit: when the test hits its **timeout**, Playwright closes the page and the `request` context, so this cleanup call fails too. Cleanup after `use()` in a fixture (L27) still runs after a timeout, so prefer it for data that must not stay behind.

```ts bad
await page.waitForLoadState('networkidle');  // only means "no requests for 500 ms", not "the screen is ready"
```

```ts good
await expect(page.getByRole('row')).toHaveCount(10);   // wait for the result the user sees
```
@practice
[B] Use `page.on('response', ...)` to print every API call while you log in to any page.
[I] Extend the mock example: add an empty-list case and a case where the response is 2 seconds slow ("Loading" must appear).
?? In the handler, wait for a while before you `fulfill`. Here the delay is *test data*, not a way of waiting.
[A] Pick one slow UI case. Rewrite it with the preparation done through the API. Which part **must not** move to the API, and why?
@quiz
Q: You want to test "an admin creates a promotion through the screen". Should you create the promotion with the API?
- Yes, to be fast
* No, because that is exactly the behavior under test
> The API only replaces the preparation. For other tests that only *need* a promotion to exist, use the API.
Q: All tests that use mocks PASS, but the real product is broken. Why can this happen?
> A mock is your assumption about the API. The real API changed, but the mock did not.
@real
When the UI shows something wrong, compare the data sent and the data received. This tells you whether the bug is in the front-end or the back-end, and it gets your ticket handled much faster.
@summary
- API prepares, UI verifies, API cleans up.
- The behavior under test takes no shortcut.
- Mocks add to the real system, they do not replace it.
@more
- [Playwright: Mock APIs](https://playwright.dev/docs/mock): replace a response, or change a real one before the page gets it.
- [Playwright: Network](https://playwright.dev/docs/network): watching requests, and the rules for URL patterns.
- [Playwright: API testing](https://playwright.dev/docs/api-testing#context-request-vs-global-request): which API context shares cookies with the page.

# G4 | Mini-project and Gate 4 | End of week 19
@project
### Project: a Booking API test suite
1. A fully typed client, with no `any`.
2. At least 10 tests: create, read, update, partial update, delete, and 4 negative cases.
3. A fixture that deletes every booking it created.
4. Every negative case confirms the data was **not** changed.
5. A table listing the API behaviors you think are bugs, with reasons.

Note: this is a shared public API, so other people may change the data. Only check bookings that your own tests created.
@gate
Do it yourself, without AI.
- Score 80/100 or more on the **end-of-phase test** (last entry of the lesson list): live coding, a timer and automatic grading.
- Write a client for an endpoint you have never seen, including error handling, in 60 minutes.
- From the Network tab, show whether this bug belongs to the UI or the server, with evidence.
- Explain the CSRF flow in your own words.

**You pass when:** for a new case, you can choose the right test layer and say clearly why.
