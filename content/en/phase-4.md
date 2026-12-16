# L28 | HTTP and API testing | 6 hours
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

| Status | Group | Examples |
|---|---|---|
| 2xx | Success | 200 OK, 201 Created, 204 No Content |
| 3xx | Redirect | 302 to the login page |
| 4xx | Caller error | 400, 401 not logged in, 403 no permission, 404 |
| 5xx | Server error | 500, 503 |

**Status 200 is not enough.** The server can return 200 with wrong data, or with an HTML login page. Check the content too.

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
  const created = await request.post('/booking', { data: newBooking });
  expect(created.status()).toBe(200);
  const { bookingid } = (await created.json()) as { bookingid: number };

  const read = await request.get(`/booking/${bookingid}`);
  expect(read.status()).toBe(200);
  expect(await read.json()).toEqual(newBooking);
});
```

- `data` is converted to JSON automatically, and the `Content-Type` header is added for you.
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

# L29 | A typed API client | 6 hours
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

Escaping for OData:

```ts run
const q = (s: string) => s.replace(/'/g, "''");
console.log(`name eq '${q("O'Brien")}'`);   // => name eq 'O''Brien'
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

# L30 | Combining API and UI | 6 hours
@goal
- Prepare and clean up data with the API, verify with the UI.
- Wait for and check the requests the UI sends.
- Mock a response when needed.
@theory
A good end-to-end test: **API prepares → UI performs the behavior under test → UI or API verifies → API cleans up**.

The rule: the behavior *being tested* must go through the UI. Everything else can take a shortcut.

**Sharing the session.** `page.request` shares cookies with the page: if you are logged in on the UI, you can call the API. The `request` fixture has its own separate session.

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

A complete combination:

```ts
test('an order created by API shows correctly in the UI', async ({ page, orderApi }) => {
  const order = anOrder({ qty: 3 });
  const id = await orderApi.create(order);        // fast preparation
  try {
    await page.goto(`/orders/${id}`);             // the behavior under test
    await expect(page.getByLabel('Quantity')).toHaveValue('3');
  } finally {
    await orderApi.remove(id);                    // clean up even if the test fails
  }
});
```

```ts bad
await page.waitForLoadState('networkidle');  // a page that polls is never idle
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

# G4 | Mini-project and Gate 4 | End of week 17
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
- Write a client for an endpoint you have never seen, including error handling, in 60 minutes.
- From the Network tab, show whether this bug belongs to the UI or the server, with evidence.
- Explain the CSRF flow in your own words.

**You pass when:** for a new case, you can choose the right test layer and say clearly why.
