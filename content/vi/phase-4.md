# L28 | HTTP và kiểm thử API | 6 giờ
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

| Status | Nhóm | Ví dụ |
|---|---|---|
| 2xx | Thành công | 200 OK, 201 Created, 204 No Content |
| 3xx | Chuyển hướng | 302 tới trang đăng nhập |
| 4xx | Bên gọi sai | 400, 401 chưa đăng nhập, 403 không có quyền, 404 |
| 5xx | Server lỗi | 500, 503 |

**Status 200 chưa đủ.** Server có thể trả 200 kèm dữ liệu sai, hoặc kèm trang HTML đăng nhập. Hãy kiểm tra cả nội dung.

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
  const created = await request.post('/booking', { data: newBooking });
  expect(created.status()).toBe(200);
  const { bookingid } = (await created.json()) as { bookingid: number };

  const read = await request.get(`/booking/${bookingid}`);
  expect(read.status()).toBe(200);
  expect(await read.json()).toEqual(newBooking);
});
```

- `data` được tự chuyển thành JSON, header `Content-Type` được thêm sẵn.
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

# L29 | API client có kiểu | 6 giờ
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

Escape cho OData:

```ts run
const q = (s: string) => s.replace(/'/g, "''");
console.log(`name eq '${q("O'Brien")}'`);   // => name eq 'O''Brien'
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

# L30 | Kết hợp API và UI | 6 giờ
@goal
- Chuẩn bị và dọn dữ liệu bằng API, kiểm tra bằng UI.
- Chờ và kiểm tra request mà giao diện gửi đi.
- Giả lập response khi cần.
@theory
Một test end-to-end tốt: **API chuẩn bị → UI thực hiện hành vi cần test → UI hoặc API xác minh → API dọn dẹp**.

Nguyên tắc: hành vi *đang được kiểm tra* phải đi qua giao diện. Mọi thứ khác có thể đi đường tắt.

**Chia sẻ phiên.** `page.request` dùng chung cookie với trang: đã đăng nhập trên UI là gọi được API. Fixture `request` thì có phiên riêng.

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

Kết hợp trọn vẹn:

```ts
test('đơn tạo bằng API hiển thị đúng trên UI', async ({ page, orderApi }) => {
  const order = anOrder({ qty: 3 });
  const id = await orderApi.create(order);        // chuẩn bị nhanh
  try {
    await page.goto(`/orders/${id}`);             // hành vi cần test
    await expect(page.getByLabel('Quantity')).toHaveValue('3');
  } finally {
    await orderApi.remove(id);                    // dọn kể cả khi fail
  }
});
```

```ts bad
await page.waitForLoadState('networkidle');  // trang có polling thì không bao giờ rảnh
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

# G4 | Mini-project và Gate 4 | Cuối tuần 17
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
- Viết client cho một endpoint chưa từng thấy, gồm cả xử lý lỗi, trong 60 phút.
- Từ tab Network, chỉ ra bug này thuộc giao diện hay server, kèm bằng chứng.
- Giải thích luồng CSRF bằng lời của bạn.

**Đạt khi:** với một case mới, bạn chọn được tầng test phù hợp và nói rõ vì sao.
