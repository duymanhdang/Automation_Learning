# L31 | HTTP và kiểm thử API | 6 giờ
@goal
- Đọc hiểu request, response, status code, header, body.
- Viết test API bằng fixture `request`.
- Kiểm tra cả đường đúng lẫn đường sai.
@theory
Khi bạn bấm nút, trình duyệt gửi **request** và server trả **response**. Test API bỏ qua giao diện và nói chuyện thẳng với server.

| Method | Ý nghĩa | Gọi lặp lại có an toàn? |
|---|---|---|
| GET | Đọc | Có |
| POST | Tạo mới | Không: có thể tạo hai bản ghi |
| PUT | Thay toàn bộ | Có |
| PATCH | Sửa một phần | Tuỳ API |
| DELETE | Xoá | Có |

Từ chuẩn cho "gọi lặp lại an toàn" là **idempotent**: gọi một lần hay năm lần thì trạng thái cuối vẫn như nhau. Status thì có thể khác: lần DELETE thứ hai thường trả 404.

| Status | Nhóm | Ví dụ |
|---|---|---|
| 2xx | Thành công | 200 OK, 201 Created, 204 No Content |
| 3xx | Chuyển hướng | 302 tới trang đăng nhập |
| 4xx | Bên gọi sai | 400, 401 chưa đăng nhập, 403 không có quyền, 404 |
| 5xx | Server lỗi | 500, 503 |

**Status 200 chưa đủ.** Server có thể trả 200 kèm dữ liệu sai, hoặc kèm trang HTML đăng nhập. Hãy kiểm tra cả nội dung.

**GraphQL** khiến quy tắc này càng quan trọng. Thường mọi lời gọi đều là POST tới một endpoint duy nhất, ví dụ `/graphql`, và body nói rõ bạn muốn lấy dữ liệu gì. Khi một phần truy vấn bị lỗi, server vẫn có thể trả 200 và mô tả lỗi trong trường `errors`. Vì vậy test GraphQL cần kiểm tra không có `errors` trước, rồi mới kiểm tra `data`.

**Nên đặt test ở đâu?** Quy tắc tính toán, nhiều tổ hợp dữ liệu: API (nhanh, ổn định). Hiển thị, tương tác, luồng người dùng: UI.
@code
Dùng Restful Booker, một API công khai để luyện tập. Trong config:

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

test('tạo rồi đọc lại booking', async ({ request }) => {
  const created = await request.post<{ bookingid: number }>('/booking', { data: newBooking });
  expect(created.status()).toBe(200);
  const { bookingid } = await created.json();

  const read = await request.get(`/booking/${bookingid}`);
  expect(read.status()).toBe(200);
  expect(await read.json()).toEqual(newBooking);
});
```

- `data` được tự chuyển thành JSON, header `Content-Type` được thêm sẵn.
- `post<{ bookingid: number }>` gán kiểu cho `json()` (từ Playwright 1.63; bản cũ hơn thì viết `as { bookingid: number }` sau `json()`). Nó chỉ báo cho TypeScript biết. Không có gì kiểm tra server có thật sự trả về đúng dạng đó hay không.
- `toEqual` so sánh **toàn bộ** object. `toMatchObject` chỉ so các trường bạn nêu.
- Đọc lại bằng GET mới chứng minh dữ liệu đã được **lưu**. Response của POST có thể chỉ lặp lại điều bạn gửi.
- API này trả 200 khi tạo, dù 201 mới đúng chuẩn. Kỳ vọng phải theo tài liệu của API đó.

Case phủ định:

```ts
test('không có token thì không xoá được', async ({ request }) => {
  const { bookingid } = await (await request.post('/booking', { data: newBooking })).json();

  const res = await request.delete(`/booking/${bookingid}`);
  expect(res.status()).toBe(403);

  const still = await request.get(`/booking/${bookingid}`);
  expect(still.status()).toBe(200);          // bản ghi vẫn còn
});
```

```ts bad
expect(res.ok()).toBeTruthy();               // fail chỉ báo: false
```

```ts good
expect(res.status(), await res.text()).toBe(200);   // fail kèm nội dung server trả về
```
@practice
[B] Viết test GET danh sách booking, và GET một id không tồn tại.
[I] Viết bảng data-driven cho 5 dữ liệu không hợp lệ. Ghi lại hành vi thật của API và đánh giá: hợp lý hay là bug?
[A] Chọn một màn hình bạn hay test. Dùng tab Network của DevTools, liệt kê các API được gọi khi lưu. Case UI nào có thể chuyển xuống API?
@quiz
Q: API trả status 200 nhưng body là HTML của trang đăng nhập. Điều gì đã xảy ra?
> Phiên hết hạn, request bị chuyển hướng tới trang đăng nhập và trang đó trả 200. Cần kiểm tra thêm `content-type`.
Q: Status nào nghĩa là "đã đăng nhập nhưng không có quyền"?
- 401
* 403
- 404
> 401: chưa xác định được bạn là ai. 403: biết bạn là ai nhưng không cho phép.
@real
Kỹ năng xem API để giải thích bug giao diện (field ẩn gửi lên `null` hay giá trị cũ) chính là nền tảng của bài này. Giờ bạn biến thao tác xem tay đó thành test.
@summary
- Kiểm tra status **và** nội dung.
- Đọc lại để chứng minh đã lưu.
- Phủ định: xác nhận dữ liệu không bị đổi.
@more
- [Playwright: API testing](https://playwright.dev/docs/api-testing): fixture `request`, chuẩn bị và dọn dẹp qua API.
- [MDN: HTTP request methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods): mỗi method cam kết điều gì, method nào là idempotent.
- [MDN: HTTP status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status): tra cứu mọi mã bạn gặp.
- [GraphQL: Serving over HTTP](https://graphql.org/learn/serving-over-http/): request trông thế nào, và vì sao lỗi có thể đi kèm status 200.

# L32 | API client có kiểu | 6 giờ
@goal
- Gom lời gọi API vào một client class.
- Viết lớp lỗi có ngữ cảnh.
- Hiểu OData filter và CSRF token.
@theory
Khi 20 test cùng gọi `/booking`, URL, header và cách xử lý lỗi bị lặp lại. **API client** làm cho API điều mà page object làm cho màn hình.

**Thiết kế tốt**
- Phương thức theo nghiệp vụ: `create(booking)`, không phải `post(url)`.
- Mặc định ném lỗi khi thất bại, kèm method, URL, status, body.
- Có cách lấy response thô cho các test phủ định.

**OData** là chuẩn API phổ biến trong hệ thống SAP. Bạn lọc bằng tham số trong URL:

```text
/Orders?$filter=status eq 'NEW' and qty gt 5&$select=id,qty&$top=10
```

Trong OData, dấu `'` bên trong chuỗi phải viết thành `''`. Nếu không, tên `O'Brien` làm hỏng câu lọc.

Ví dụ trên viết cho dễ đọc. Trong URL thật, giá trị còn phải được **mã hoá (encode)**: dấu cách thành `%20`, dấu `&` thành `%26`. Nếu không, dấu `&` trong `Salt & Co` sẽ cắt ngang câu lọc.

**CSRF token**: server yêu cầu một mã bí mật cho mỗi lệnh ghi, để trang web khác không thể mượn phiên của bạn. Quy trình với SAP: GET kèm header `X-CSRF-Token: Fetch` → lấy token trong response → gửi token đó cùng lệnh ghi, **trong cùng phiên**.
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
    if (!token) throw new Error('Đăng nhập API thất bại: không có token');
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

- API này trả **200** cả khi sai mật khẩu, nhưng không có `token`. Vì vậy `login` phải tự kiểm tra.
- `content-type` được kiểm tra để bắt trường hợp nhận về trang HTML.

Escape cho OData: nhân đôi dấu nháy trước, rồi encode cả câu lọc trước khi ghép vào URL.

```ts run
const q = (s: string) => s.replace(/'/g, "''");
const filter = `name eq '${q("O'Brien & Co")}'`;
console.log(filter);                       // => name eq 'O''Brien & Co'
console.log(encodeURIComponent(filter));   // => name%20eq%20'O''Brien%20%26%20Co'
```

Lệnh ghi có CSRF:

```ts
async function postWithCsrf(request: APIRequestContext, service: string, path: string, data: unknown) {
  const head = await request.get(service, { headers: { 'X-CSRF-Token': 'Fetch' } });
  const token = head.headers()['x-csrf-token'];
  if (!token) throw new Error(`Không lấy được CSRF token từ ${service}`);
  return request.post(service + path, { data, headers: { 'X-CSRF-Token': token } });
}
```

Playwright trả tên header ở dạng **chữ thường**.
@practice
[B] Thêm `update(id, data)` (PUT) và `patch(id, partial)` vào `BookingApi`.
?? Kiểu cho `patch`: `Partial<Booking>`.
[I] Viết fixture `bookingApi` đã đăng nhập, ghi nhớ các id đã tạo và tự xoá khi kết thúc.
[A] Giải thích từng dòng một hàm ghi OData trong framework thật: token lấy ở đâu, lỗi được báo thế nào, mất phiên thì điều gì xảy ra?
@quiz
Q: Vì sao client nên ném lỗi mặc định thay vì trả về response cho test tự kiểm tra?
> Lời gọi dùng để *chuẩn bị* mà thất bại âm thầm sẽ khiến test fail ở bước khác. Test phủ định thì dùng riêng phương thức trả response thô.
Q: Lệnh ghi trả về 403 dù bạn đã đăng nhập và có quyền. Với hệ thống SAP, nghi ngờ đầu tiên?
* Thiếu hoặc sai CSRF token
- Sai mật khẩu
- URL không tồn tại
> Thường response có header `x-csrf-token: Required`.
@real
Client API nội bộ là công cụ chuẩn bị dữ liệu mạnh nhất: bật một khuyến mãi qua API mất chưa tới một giây, trong khi qua giao diện admin mất nửa phút và nhiều chỗ có thể hỏng.
@summary
- Client cho API giống page object cho màn hình.
- Lỗi phải kèm method, URL, status, body.
- Escape dữ liệu; hiểu CSRF khi ghi.
@more
- [Playwright: APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext): mọi phương thức và tuỳ chọn mà client của bạn có thể dùng.
- [OData 4.01: URL conventions](https://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part2-url-conventions.html): quy tắc chính xác cho `$filter`, dấu nháy và encode.
- [UI5: OData V4 model, security token handling](https://github.com/UI5/docs/blob/main/docs/04_Essentials/model-instantiation-and-data-access-9613f1f.md): chính ứng dụng UI5 lấy và làm mới CSRF token như thế nào.
- [MDN: Cross-site request forgery](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF): kiểu tấn công mà token ngăn chặn.

# L33 | Kiểm tra schema và xác thực API | 4 giờ
@goal
- Kiểm tra cấu trúc response, không chỉ status.
- Phân biệt 401 và 403; gửi Bearer token đúng cách.
- Lấy và dùng lại access token trong test.
@theory
**TypeScript không kiểm tra dữ liệu lúc chạy.** Viết `as Booking` chỉ là lời hứa với trình biên dịch. Server trả về sai kiểu thì test vẫn chạy tiếp và hỏng ở chỗ khác, khó hiểu hơn. Muốn chắc, phải **kiểm tra schema**: trường nào bắt buộc, kiểu gì, giá trị nào được phép.

| Kiểm tra | Phát hiện được |
|---|---|
| Status | Yêu cầu thành công hay không |
| Schema | Thiếu trường, sai kiểu, đổi tên trường |
| Giá trị | Sai nghiệp vụ: tổng tiền, trạng thái |

Cần cả ba. Schema đúng không có nghĩa là giá trị đúng.

**Xác thực (authentication)** trả lời "bạn là ai?". **Phân quyền (authorization)** trả lời "bạn được làm gì?".

| Status | Nghĩa | Ví dụ |
|---|---|---|
| 401 | Chưa xác thực được: thiếu, sai hoặc hết hạn token | Gọi API không có token |
| 403 | Biết bạn là ai, nhưng không cho phép | Khách hàng gọi API của admin |
| 404 | Không có, hoặc hệ thống cố ý giấu là có | Xem đơn của người khác |

**Bearer token** gửi trong header `Authorization: Bearer <token>`. Ai cầm token đều dùng được, nên phải giữ như mật khẩu: không in ra log, không đưa vào Git.

**OAuth 2.0** là chuẩn để cấp access token. Với test gọi thẳng API, hay gặp kiểu *client credentials*: gửi client id và secret tới token endpoint, nhận token có thời hạn. Đăng nhập của người thật qua trình duyệt dùng kiểu khác, có bước chuyển trang; khi đó hãy dùng lại phiên đăng nhập (L29).
@code
Kiểm tra schema tự viết, để hiểu việc thư viện làm:

```ts run
interface Order { id: number; status: 'new' | 'paid'; note?: string }

function orderProblems(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) return ['không phải object'];
  const o = value as Record<string, unknown>;
  const problems: string[] = [];
  if (typeof o.id !== 'number') problems.push(`id: cần number, nhận ${typeof o.id}`);
  if (o.status !== 'new' && o.status !== 'paid') problems.push(`status: giá trị lạ "${o.status}"`);
  if (o.note !== undefined && typeof o.note !== 'string') problems.push('note: cần string');
  return problems;
}

function parseOrder(value: unknown): Order {
  const problems = orderProblems(value);
  if (problems.length) throw new Error(`Order sai schema: ${problems.join('; ')}`);
  return value as Order;      // giờ lời hứa này có bằng chứng
}

console.log(parseOrder({ id: 7, status: 'paid' }).id);   // => 7
try {
  parseOrder({ id: '7', status: 'done' });
} catch (e) {
  console.log((e as Error).message);
  // => Order sai schema: id: cần number, nhận string; status: giá trị lạ "done"
}
```

Dự án thật nên dùng thư viện như Zod. Khai báo một lần, có cả kiểm tra lúc chạy lẫn kiểu TypeScript:

```ts
import { z } from 'zod';

const Order = z.object({
  id: z.number().int(),
  status: z.enum(['new', 'paid']),
  note: z.string().optional(),
});
type Order = z.infer<typeof Order>;

test('đơn hàng đúng schema', async ({ request }) => {
  const res = await request.get('/orders/7');
  expect(res.status()).toBe(200);
  const order = Order.parse(await res.json());   // ném lỗi, ghi rõ trường sai
  expect(order.status).toBe('paid');             // rồi mới kiểm tra giá trị
});
```

Lấy token một lần cho mỗi worker:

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
    if (!res.ok()) throw new Error(`Không lấy được token: ${res.status()}`);   // không in body
    await use((await res.json()).access_token);
    await ctx.dispose();
  }, { scope: 'worker' }],
});
```

Ma trận quyền, mỗi ô là một test:

```ts
const cases = [
  { who: 'không token', headers: {}, status: 401 },
  { who: 'token sai', headers: { Authorization: 'Bearer wrong' }, status: 401 },
  { who: 'khách hàng', headers: bearer(customerToken), status: 403 },
  { who: 'admin', headers: bearer(adminToken), status: 200 },
];
```

```ts bad
const order = (await res.json()) as Order;   // không kiểm tra gì cả
```

```ts good
const order = Order.parse(await res.json());
```
@practice
[B] Viết hàm kiểm tra schema cho response tạo booking của Restful Booker: `bookingid` là số, `booking.firstname` là chuỗi.
[I] Viết lại bằng Zod, rồi sửa schema cho sai để xem thông báo lỗi. Thông báo có đủ để tìm ra trường sai không?
?? Thử `safeParse` để lấy danh sách lỗi mà không ném exception.
[A] Lập ma trận quyền cho một API bạn biết: 3 vai trò × 4 hành động. Ô nào rủi ro nhất nếu sai? Viết test cho các ô đó trước.
@quiz
Q: Khách hàng đã đăng nhập gọi API chỉ dành cho admin. Status đúng?
- 401
* 403
- 500
> Hệ thống biết người gọi là ai nhưng không cho phép. 401 dành cho trường hợp chưa xác thực được.
Q: Viết `const b = (await res.json()) as Booking`. Server đổi tên trường `firstname`. Điều gì xảy ra?
- TypeScript báo lỗi khi chạy
* Không có lỗi ở dòng này, `b.firstname` là undefined
- Playwright tự báo FAIL
> Kiểu TypeScript bị xoá khi chạy. Chỉ kiểm tra schema mới phát hiện ngay tại chỗ.
Q: Vì sao thông báo lỗi khi lấy token không nên in toàn bộ response?
> Response có thể chứa token hoặc thông tin nhạy cảm, và log của CI thường nhiều người đọc được.
@real
Kiểm tra schema bắt được loại lỗi hay gặp khi nhiều đội cùng làm: backend đổi tên một trường, màn hình hiện ô trống, và không ai biết vì sao. Đừng quá chặt: thêm một trường mới thường không phải là lỗi, nên chỉ cấm trường lạ khi yêu cầu nói vậy.
@summary
- Kiểm tra status, schema, rồi giá trị.
- 401: chưa biết bạn là ai. 403: biết nhưng không cho.
- Token là mật khẩu: không log, không commit.
@more
- [Zod: Basic usage](https://zod.dev/basics): khai báo schema, `parse` và `safeParse`.
- [JSON Schema: Getting started](https://json-schema.org/learn/getting-started-step-by-step): chuẩn mô tả schema dùng được cho mọi ngôn ngữ.
- [MDN: HTTP authentication](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Authentication): header `Authorization`, 401 và 403.
- [OAuth 2.0](https://oauth.net/2/): các kiểu cấp token.

# L34 | SQL cho QA | 5 giờ
@goal
- Viết `SELECT` với `WHERE`, `JOIN`, `GROUP BY` để kiểm tra dữ liệu.
- Tìm dữ liệu sai: trùng, mồ côi, lệch tổng.
- Dùng cơ sở dữ liệu trong test một cách an toàn.
@theory
Màn hình báo "Đã lưu" chưa chứng minh dữ liệu được lưu đúng. SQL cho phép bạn nhìn thẳng vào dữ liệu.

**Thứ tự đọc một câu lệnh** khác với thứ tự viết:

| Bước | Phần | Làm gì |
|---|---|---|
| 1 | `FROM`, `JOIN` | Lấy và ghép bảng |
| 2 | `WHERE` | Lọc từng dòng |
| 3 | `GROUP BY` | Gom nhóm |
| 4 | `HAVING` | Lọc nhóm |
| 5 | `SELECT` | Chọn cột, tính toán |
| 6 | `ORDER BY`, `LIMIT` | Sắp xếp, giới hạn |

Vì vậy điều kiện trên kết quả `COUNT` phải đặt ở `HAVING`, không phải `WHERE`.

**`JOIN`** chỉ giữ các dòng khớp ở cả hai bảng. **`LEFT JOIN`** giữ mọi dòng bên trái; không có dòng khớp thì cột bên phải là `NULL`. Đây là cách tìm dữ liệu bị thiếu.

**`NULL` nghĩa là "không biết"**. `NULL = NULL` không cho kết quả đúng, nên phải viết `IS NULL`.

**Quy tắc an toàn**
1. Dùng tài khoản **chỉ đọc**. QA kiểm tra dữ liệu, không sửa trực tiếp.
2. Chuẩn bị dữ liệu bằng API hoặc giao diện. Ghi thẳng vào bảng sẽ bỏ qua quy tắc nghiệp vụ và tạo ra dữ liệu không bao giờ có thật.
3. Không ghép chuỗi vào câu lệnh; dùng tham số.
4. Không bao giờ chạy thử trên production.
@code
Node.js có sẵn SQLite để luyện tập (từ bản 22.13 không cần cờ; tính năng còn thử nghiệm nên sẽ in một dòng cảnh báo). Chạy cả đoạn này được ngay:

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

// Lọc và sắp xếp
show('SELECT id, total FROM orders WHERE status = ? ORDER BY total DESC', 'paid');
// => 12 500 | 10 300

// Ghép bảng và tính tổng theo khách
show(`SELECT c.name, COUNT(o.id), SUM(o.total) FROM customers c
      JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY c.name`);
// => An 2 500 | Binh 1 500

// Email bị trùng
show('SELECT email, COUNT(*) FROM customers GROUP BY email HAVING COUNT(*) > 1');
// => an@shop.test 2

// Đơn "mồ côi": khách hàng không tồn tại
show('SELECT o.id FROM orders o LEFT JOIN customers c ON c.id = o.customer_id WHERE c.id IS NULL');
// => 13
```

Hai câu cuối là mẫu dùng hằng ngày của QA: **tìm trùng** và **tìm mồ côi**.

Dùng trong test: chờ dữ liệu bằng `expect.poll`, vì hệ thống có thể ghi chậm hơn giao diện:

```ts
test('đặt hàng xong thì đơn được lưu', async ({ page, db }) => {
  const id = await placeOrder(page);
  await expect.poll(() => db.orderStatus(id), { timeout: 10_000 }).toBe('new');
});
```

```ts bad
db.query(`SELECT * FROM orders WHERE id = '${id}'`);   // ghép chuỗi: dễ lỗi và mở đường cho SQL injection
```

```ts good
db.query('SELECT status FROM orders WHERE id = $1', [id]);   // kiểu viết của PostgreSQL
```
@practice
[B] Với dữ liệu trên, viết câu lệnh đếm số đơn theo từng `status`.
[I] Tìm khách hàng **chưa có** đơn nào.
?? Bắt đầu từ bảng `customers`, dùng `LEFT JOIN`.
[A] Thêm bảng `order_items (order_id, price, qty)`. Viết câu lệnh tìm các đơn có `total` khác tổng `price * qty`. Đây là loại lỗi nào khi kiểm thử?
?? Gom theo đơn, rồi lọc nhóm bằng `HAVING`.
@quiz
Q: Tìm email xuất hiện nhiều hơn một lần, điều kiện đếm đặt ở đâu?
- WHERE COUNT(*) > 1
* HAVING COUNT(*) > 1
- ORDER BY COUNT(*) > 1
> `WHERE` lọc từng dòng trước khi gom nhóm, lúc đó chưa có kết quả đếm.
Q: `SELECT * FROM users WHERE phone = NULL` trả về gì khi có 5 người chưa có số điện thoại?
- 5 dòng
* 0 dòng
- Báo lỗi
> So sánh với NULL không bao giờ đúng. Phải viết `phone IS NULL`.
Q: Vì sao không nên tạo dữ liệu test bằng `INSERT` thẳng vào bảng?
> Nó bỏ qua quy tắc của ứng dụng: giá trị mặc định, bảng liên quan, lịch sử. Dữ liệu có thể ở trạng thái không thể có trong thực tế, và test sẽ tìm ra lỗi giả.
@real
Không phải test nào cũng cần SQL. Nếu người dùng thấy được kết quả trên màn hình hoặc API, hãy kiểm tra ở đó trước. SQL có ích nhất khi điều tra lỗi, khi kiểm tra dữ liệu chuyển đổi, và khi kết quả không hiện ở đâu cả.
@summary
- `WHERE` lọc dòng, `HAVING` lọc nhóm, `LEFT JOIN` + `IS NULL` tìm phần thiếu.
- Chỉ đọc, dùng tham số, không chạm production.
- Chuẩn bị dữ liệu bằng API, kiểm tra bằng SQL khi cần.
@more
- [PostgreSQL: Tutorial, phần SQL](https://www.postgresql.org/docs/current/tutorial-sql.html): học từng bước từ `SELECT` tới `JOIN`.
- [SQLite: SELECT](https://www.sqlite.org/lang_select.html): tra cú pháp đầy đủ.
- [Node.js: SQLite](https://nodejs.org/api/sqlite.html): module dùng trong ví dụ.

# L35 | Kết hợp API và UI | 6 giờ
@goal
- Chuẩn bị và dọn dữ liệu bằng API, kiểm tra bằng UI.
- Chờ và kiểm tra request mà giao diện gửi đi.
- Giả lập response khi cần.
@theory
Một test end-to-end tốt: **API chuẩn bị → UI thực hiện hành vi cần test → UI hoặc API xác minh → API dọn dẹp**.

Nguyên tắc: hành vi *đang được kiểm tra* phải đi qua giao diện. Mọi thứ khác có thể đi đường tắt.

**Chia sẻ phiên.** `page.request` dùng chung cookie với trang: đã đăng nhập trên UI là gọi được API. Fixture `request` thì giữ cookie riêng. Nó bắt đầu từ `storageState` trong config nếu có (L29), nhưng không thấy lần đăng nhập diễn ra trên trang trong lúc test chạy.

**Ba cách làm việc với network**

| Việc | Công cụ | Dùng khi |
|---|---|---|
| Chờ response | `page.waitForResponse` | Cần biết server đã xử lý xong |
| Xem request gửi đi | `response.request().postDataJSON()` | Kiểm tra giao diện gửi đúng dữ liệu |
| Giả lập | `page.route` | Lỗi 500, danh sách rỗng, trường hợp khó tạo |

**Mock có giới hạn**: nó chỉ kiểm tra giao diện. Nếu API thật thay đổi, test mock vẫn PASS. Luôn giữ một số test chạy với hệ thống thật.
@code
Chờ đúng response và kiểm tra dữ liệu gửi đi:

```ts
const saved = page.waitForResponse(
  (r) => r.url().includes('/api/orders') && r.request().method() === 'POST',
);
await page.getByRole('button', { name: 'Save' }).click();
const res = await saved;

expect(res.status()).toBe(201);
expect(res.request().postDataJSON()).toMatchObject({ qty: 2, customer: 'C001' });
```

Mẫu "đăng ký trước, bấm sau" từ L11 quay lại. Điều kiện gồm cả method, để không bắt nhầm lời gọi GET cùng URL.

Giả lập lỗi server. Ví dụ này tự chạy được, không cần website nào:

```ts
test('hiện thông báo khi server lỗi', async ({ page }) => {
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

Hai cái bẫy với `page.route`:
- Mẫu phải khớp **toàn bộ** URL. `**/api/orders` không bắt được `/api/orders?status=NEW`; muốn bắt thì dùng `**/api/orders?*` hoặc biểu thức chính quy.
- Nó chỉ bắt request do trang gửi. Lời gọi qua `page.request` hoặc `request` vẫn tới server thật.

Kết hợp trọn vẹn:

```ts
test('đơn tạo bằng API hiển thị đúng trên UI', async ({ page, orderApi }) => {
  const order = anOrder({ qty: 3 });
  const id = await orderApi.create(order);        // chuẩn bị nhanh
  try {
    await page.goto(`/orders/${id}`);             // hành vi cần test
    await expect(page.getByLabel('Quantity')).toHaveValue('3');
  } finally {
    await orderApi.remove(id);                    // dọn kể cả khi bước kiểm tra trên fail
  }
});
```

`finally` có giới hạn: khi test **hết giờ (timeout)**, Playwright đóng trang và context của `request`, nên lời gọi dọn dẹp này cũng fail theo. Phần dọn dẹp sau `use()` trong fixture (L27) vẫn chạy sau khi timeout, nên hãy ưu tiên cách đó cho dữ liệu không được phép sót lại.

```ts bad
await page.waitForLoadState('networkidle');  // chỉ nghĩa là "500 ms không có request", không phải "màn hình đã sẵn sàng"
```

```ts good
await expect(page.getByRole('row')).toHaveCount(10);   // chờ kết quả người dùng thấy
```
@practice
[B] Dùng `page.on('response', ...)` để in mọi lời gọi API khi đăng nhập một trang bất kỳ.
[I] Mở rộng ví dụ mock: thêm case danh sách rỗng và case response chậm 2 giây (phải hiện "Loading").
?? Trong handler, chờ một khoảng rồi mới `fulfill`. Ở đây độ trễ là *dữ liệu test*, không phải cách chờ.
[A] Chọn một case UI chậm. Viết lại với phần chuẩn bị bằng API. Phần nào **không được** chuyển sang API, vì sao?
@quiz
Q: Bạn muốn kiểm tra "admin tạo khuyến mãi qua màn hình". Có nên tạo khuyến mãi bằng API?
- Có, cho nhanh
* Không, vì đó chính là hành vi cần test
> API chỉ thay cho phần chuẩn bị. Với test khác chỉ *cần có* khuyến mãi, hãy dùng API.
Q: Toàn bộ test dùng mock đều PASS nhưng sản phẩm thật hỏng. Vì sao có thể xảy ra?
> Mock là giả định của bạn về API. API thật đã thay đổi mà mock thì không.
@real
Khi giao diện hiển thị sai, hãy so dữ liệu gửi đi và nhận về. Điều đó cho biết bug thuộc front-end hay back-end, và giúp ticket của bạn được xử lý nhanh hơn nhiều.
@summary
- API chuẩn bị, UI kiểm tra, API dọn dẹp.
- Hành vi cần test không đi đường tắt.
- Mock bổ sung, không thay thế hệ thống thật.
@more
- [Playwright: Mock APIs](https://playwright.dev/docs/mock): thay response, hoặc sửa response thật trước khi trang nhận được.
- [Playwright: Network](https://playwright.dev/docs/network): theo dõi request, và quy tắc viết mẫu URL.
- [Playwright: API testing](https://playwright.dev/docs/api-testing#context-request-vs-global-request): context API nào dùng chung cookie với trang.

# G4 | Mini-project và Gate 4 | Cuối tuần 19
@project
### Dự án: bộ test Booking API
1. Client có kiểu đầy đủ, không dùng `any`.
2. Ít nhất 10 test: tạo, đọc, sửa, sửa một phần, xoá, và 4 case phủ định.
3. Fixture tự xoá mọi booking đã tạo.
4. Case phủ định đều xác nhận dữ liệu **không** bị thay đổi.
5. Một bảng ghi lại các hành vi API mà bạn cho là bug, kèm lý do.

Lưu ý: đây là API công khai dùng chung, dữ liệu có thể bị người khác đổi. Chỉ kiểm tra booking do chính test tạo ra.
@gate
Tự làm, không dùng AI.
- Đạt từ 80/100 trong **bài kiểm tra cuối chặng** (mục cuối của danh mục bài học): có viết code, đồng hồ và chấm điểm tự động.
- Viết client cho một endpoint chưa từng thấy, gồm cả xử lý lỗi, trong 60 phút.
- Từ tab Network, chỉ ra bug này thuộc giao diện hay server, kèm bằng chứng.
- Giải thích luồng CSRF bằng lời của bạn.

**Đạt khi:** với một case mới, bạn chọn được tầng test phù hợp và nói rõ vì sao.
