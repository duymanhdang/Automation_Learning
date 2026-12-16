# L13 | Test runner và mô hình trình duyệt | 6 giờ
@goal
- Phân biệt browser, context và page.
- Đọc hiểu `playwright.config.ts`.
- Chạy đúng test mình cần từ dòng lệnh.
@theory
```text
Browser   (một tiến trình Chrome)
 └─ Context   (một "hồ sơ ẩn danh": cookie, đăng nhập riêng)
     └─ Page   (một tab)
```

Playwright tạo **context mới cho mỗi test**. Vì vậy test này không thấy cookie của test kia. Muốn hai người dùng cùng lúc, bạn mở hai context.

**Test runner** tìm file `*.spec.ts`, chia cho các **worker** (tiến trình chạy song song), chạy rồi tổng hợp báo cáo. Mặc định, các file chạy song song; các test trong một file chạy lần lượt trong cùng worker. Khi một test fail, worker bị bỏ và worker mới được tạo, nên **đừng để test sau dựa vào biến của test trước**.

**Bốn loại timeout**

| Loại | Mặc định | Áp dụng cho |
|---|---|---|
| Test timeout | 30 giây | Toàn bộ một test |
| Expect timeout | 5 giây | Một `expect` tự thử lại |
| Action timeout | Không giới hạn | `click`, `fill`... (vẫn bị test timeout chặn) |
| Navigation timeout | Không giới hạn | `goto`, `waitForURL`... |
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

- `baseURL`: cho phép viết `page.goto('/')`. Đổi môi trường chỉ ở một chỗ.
- `testIdAttribute`: trang này dùng thuộc tính `data-test` thay cho `data-testid` mặc định.
- `trace: 'retain-on-failure'`: ghi lại mọi bước, chỉ giữ khi fail.
- `projects`: một cách chạy. Có thể khai nhiều trình duyệt hoặc một project đăng nhập trước.

Các lệnh dùng hằng ngày:

```bash
npx playwright test tests/login.spec.ts      # một file
npx playwright test -g "locked out"          # theo tên
npx playwright test --headed                 # thấy trình duyệt
npx playwright test --ui                     # chế độ UI, rất tốt để học
npx playwright test --last-failed            # chỉ chạy lại test vừa fail
npx playwright test --list                   # liệt kê, không chạy
```

Nhóm test:

```ts
test.describe('Đăng nhập', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('hiện form đăng nhập', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });
});
```
@practice
[B] Tạo config như trên, viết 2 test trong một `describe`, chạy riêng từng test bằng `-g`.
[I] Viết test mở **hai** context, chứng minh cookie đăng nhập ở context này không có ở context kia.
?? Fixture `browser`, rồi `browser.newContext()` hai lần. So sánh `context.cookies()`.
[A] Đọc config của một framework thật. Giải thích vì sao họ đặt `workers: 1` và `retries: 0`, và cái giá phải trả.
@quiz
Q: Test A đăng nhập, test B mở trang và thấy chưa đăng nhập. Vì sao?
* Mỗi test có context riêng
- Trình duyệt bị lỗi
- Thiếu await
> Đây là thiết kế có chủ ý để test độc lập. Bạn sẽ học cách dùng lại phiên đăng nhập ở L26.
Q: `retries: 2` có sửa được test không ổn định không?
> Không. Nó chỉ che triệu chứng. Test PASS ở lần thử lại được đánh dấu "flaky": đó là danh sách việc cần điều tra.
@real
Khi nhiều test cùng bật/tắt một cấu hình chung trên server, chạy song song sẽ cho kết quả sai. Nhiều dự án phải dùng một worker vì lý do này, không phải vì Playwright chậm.
@summary
- Context = phiên riêng; page = tab.
- Test không được dựa vào nhau.
- Biết bốn loại timeout trước khi tăng bất kỳ con số nào.

# L14 | Locator | 6 giờ
@goal
- Chọn locator ổn định theo thứ tự ưu tiên.
- Dùng `filter`, `has`, nối chuỗi để tìm đúng phần tử.
- Hiểu strict mode và id động.
@theory
**Locator là mô tả cách tìm, không phải phần tử đã tìm thấy.** Mỗi lần dùng, Playwright tìm lại từ đầu. Nhờ vậy nó vẫn đúng khi trang vẽ lại.

Thứ tự ưu tiên, theo cách người dùng nhìn thấy trang:

| Ưu tiên | Locator | Khi nào |
|---|---|---|
| 1 | `getByRole('button', { name })` | Nút, link, ô nhập, bảng, hộp thoại |
| 2 | `getByLabel`, `getByPlaceholder` | Ô nhập trong form |
| 3 | `getByText` | Nội dung không tương tác |
| 4 | `getByTestId` | Dev đã gắn id dành cho test |
| 5 | CSS / XPath | Khi không còn cách nào khác |

**Strict mode**: một hành động phải trúng **đúng một** phần tử. Trúng nhiều sẽ báo lỗi. Đừng vội thêm `.first()`: lỗi này đang nói rằng mô tả của bạn chưa đủ rõ.

**Id động** như `__input27` do framework giao diện sinh ra, đổi theo từng lần tải. Không bao giờ viết cứng.
@code
Nối chuỗi: thu hẹp từ khung lớn đến phần tử nhỏ.

```ts
const card = page
  .getByTestId('inventory-item')
  .filter({ hasText: 'Sauce Labs Backpack' });

await expect(card).toHaveCount(1);                            // chắc chắn đúng một thẻ
await card.getByRole('button', { name: 'Add to cart' }).click();
```

Tìm một dòng trong bảng theo khoá nghiệp vụ:

```ts
const row = page
  .getByRole('row')
  .filter({ has: page.getByRole('cell', { name: 'TC-02', exact: true }) });

await expect(row.getByRole('cell').nth(1)).toHaveText('FAIL');
```

- `filter({ hasText })`: phần tử *chứa* đoạn chữ, so khớp lỏng.
- `filter({ has })`: phần tử *chứa một locator khác*, chính xác hơn.
- `nth(1)`: cột thứ hai, vì đếm từ 0. Vị trí cột chấp nhận được; vị trí dòng thì thường không.

Hộp thoại đang mở:

```ts
const dialog = page.getByRole('dialog');
await dialog.getByRole('button', { name: 'Save', exact: true }).click();
```

Giới hạn trong `dialog` giúp không bấm nhầm nút Save ở trang phía sau.

```ts bad
page.locator('#__xmlview2--__button14');
page.locator('div > div:nth-child(3) > span > button');
page.getByRole('button').first();
```

```ts good
page.getByRole('dialog').getByRole('button', { name: 'Confirm' });
```
@practice
[B] Trên Sauce Demo, viết locator cho: ô username, nút Login, icon giỏ hàng, giá của "Sauce Labs Onesie".
[I] Viết `productCard(page, name)` trả về thẻ của đúng một sản phẩm. Thử với tên là một phần của tên khác. Làm sao để không bị nhầm?
?? Dùng `filter({ has: page.getByText(name, { exact: true }) })`.
[A] Một hàm chọn giá trị trong dropdown dùng `startsWith(value)` làm phương án dự phòng. Viết ví dụ dữ liệu khiến nó chọn nhầm mà test vẫn PASS, rồi đề xuất cách sửa.
?? Danh sách gồm `10`, `1`. Bạn yêu cầu `1` đúng lúc mục `1` chưa tải xong.
@quiz
Q: Lỗi "strict mode violation: resolved to 3 elements". Cách xử lý tốt nhất?
- Thêm .first()
* Thu hẹp locator cho tới khi chỉ còn đúng phần tử cần
- Tăng timeout
> `.first()` chỉ đúng khi "phần tử đầu tiên" là ý nghĩa nghiệp vụ thật sự.
Q: Vì sao không cần `await` khi viết `const btn = page.getByRole('button')`?
> Đó chỉ là mô tả. Chưa có việc tìm kiếm nào xảy ra cho tới khi bạn click, đọc hoặc kiểm tra.
@real
Trong giao diện doanh nghiệp có thể có nhiều hộp thoại chồng nhau. Framework thường lấy hộp thoại **đang hiển thị và mở sau cùng**. Đây là một trường hợp `.last()` có lý do nghiệp vụ rõ ràng.
@summary
- Ưu tiên cách người dùng nhận ra phần tử.
- Thu hẹp phạm vi, không chọn theo vị trí ngẫu nhiên.
- Lỗi strict mode là lời cảnh báo hữu ích.

# L15 | Hành động và auto-wait | 6 giờ
@goal
- Nêu được Playwright kiểm tra gì trước khi click.
- Chọn đúng giữa `fill`, `pressSequentially`, `press`.
- Biết auto-wait **không** làm được gì.
@theory
Trước khi `click()`, Playwright tự chờ phần tử:
1. chỉ có đúng một,
2. đang hiển thị,
3. đứng yên (không chạy hiệu ứng),
4. nhận được click (không bị lớp khác che),
5. đang bật (enabled).

`fill()` yêu cầu hiển thị, bật và sửa được.

**Auto-wait không biết gì về nghiệp vụ.** Nó không biết tổng tiền đã tính lại xong, dữ liệu đã lưu, hay danh sách đã lọc lại. Những việc đó bạn phải chờ bằng một kiểm tra rõ ràng.

**`force: true`** bỏ qua các bước kiểm tra trên. Người dùng thật không bấm được nút bị che, nhưng test của bạn lại bấm được, vậy là bug bị che giấu.
@code
| Cần làm | Dùng | Ghi chú |
|---|---|---|
| Nhập text thông thường | `fill('abc')` | Nhanh, thay toàn bộ nội dung |
| Ô gợi ý, cần từng phím | `pressSequentially('abc')` | Phát sự kiện từng ký tự |
| Enter, Tab, Escape | `press('Enter')` | Tab để rời ô, kích hoạt tính toán |
| Checkbox | `check()`, `uncheck()` | Chạy nhiều lần vẫn đúng |
| `<select>` thật của HTML | `selectOption('lohi')` | Không dùng cho dropdown tự vẽ |

```ts
test('sắp xếp giá từ thấp đến cao', async ({ page }) => {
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

1. Chọn kiểu sắp xếp.
2. `toHaveText` **tự thử lại**: đây là tín hiệu danh sách đã sắp xếp xong.
3. `allTextContents()` đọc **một lần, không chờ**. Vì vậy phải có bước 2 trước nó.
4. Kiểm tra số lượng trước, để danh sách rỗng không bị coi là đúng thứ tự.
5. `[...prices]` tạo bản sao, vì `sort` sửa array gốc.

Dropdown tự vẽ (không phải `<select>`):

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
[B] Tự động hoá: đăng nhập, thêm 2 sản phẩm, mở giỏ hàng, xoá 1 sản phẩm.
[I] Viết test cho cả 4 kiểu sắp xếp. Phần so sánh thứ tự là hàm thuần, tách riêng.
[A] Tìm một chỗ trong framework thật dùng cách kích hoạt sự kiện bằng code thay cho click. Nêu một bug mà người dùng gặp nhưng test đó không phát hiện được.
@quiz
Q: Sau khi click "Filter", bạn gọi ngay `allTextContents()` và nhận danh sách cũ. Vì sao?
- Playwright bị lỗi
* Hàm này đọc ngay, không chờ danh sách cập nhật
- Cần force: true
> Chờ một dấu hiệu của kết quả mới trước, rồi mới đọc.
Q: Mã giảm giá chỉ được áp dụng khi rời khỏi ô nhập. `fill()` xong mà tổng tiền không đổi. Thêm gì?
> Rời ô như người dùng: `await input.press('Tab')`, rồi kiểm tra tổng tiền.
@real
Đây là ranh giới hay bị hiểu nhầm: Playwright chờ **phần tử sẵn sàng**, còn bạn phải chờ **nghiệp vụ hoàn tất**.
@summary
- Auto-wait lo phần tử, bạn lo nghiệp vụ.
- `fill` là mặc định; `pressSequentially` khi cần từng phím.
- `force` thường là dấu hiệu bạn chưa hiểu vì sao bị chặn.

# L16 | Assertion | 6 giờ
@goal
- Dùng web-first assertion thay cho đọc rồi so sánh.
- Viết kiểm tra phủ định đáng tin.
- Chọn đúng `expect`, `expect.soft`, `expect.poll`, `toPass`.
@theory
Có hai loại `expect`:

| Loại | Ví dụ | Tự thử lại? |
|---|---|---|
| Web-first, nhận locator/page | `await expect(locator).toHaveText('x')` | **Có** |
| Giá trị thường | `expect(total).toBe(30)` | Không |

Dấu hiệu nhận biết: loại web-first luôn cần `await`.

**Kiểm tra phủ định dễ tạo PASS giả.** "Không thấy thông báo lỗi" đúng ngay lập tức, vì trang chưa kịp phản hồi. Cách làm đúng: trước tiên chờ một **dấu hiệu tích cực** rằng xử lý đã xong, sau đó mới kiểm tra "không có".

**Positive control (đối chứng dương)**: chứng minh tính năng *có thể* chạy. Nếu bạn kiểm tra "mã hết hạn không được giảm giá", hãy chứng minh trong cùng màn hình rằng mã còn hạn thì được giảm. Nếu không, tính năng giảm giá bị tắt cũng làm test PASS.
@code
```ts
// Nội dung và trạng thái
await expect(page.getByTestId('title')).toHaveText('Products');   // khớp toàn bộ
await expect(page.getByTestId('title')).toContainText('Prod');    // chứa một phần
await expect(page.getByLabel('Email')).toHaveValue('a@b.com');
await expect(page.getByRole('button', { name: 'Save' })).toBeDisabled();
await expect(page.getByRole('row')).toHaveCount(5);
await expect(page).toHaveURL(/inventory/);
```

Kiểm tra nhiều trường mà không dừng ở lỗi đầu tiên:

```ts
await expect.soft(page.getByTestId('subtotal-label')).toContainText('$29.99');
await expect.soft(page.getByTestId('tax-label')).toContainText('$2.40');
// test vẫn FAIL ở cuối nếu có soft nào sai
```

Chờ giá trị không nằm trên giao diện:

```ts
await expect.poll(() => getOrderStatus(id), { timeout: 60_000 }).toBe('APPROVED');
```

Thử lại cả một khối:

```ts
await expect(async () => {
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.getByTestId('status')).toHaveText('Done', { timeout: 1_000 });
}).toPass({ timeout: 30_000 });
```

Chỉ đặt hành động **lặp lại an toàn** trong `toPass`. Đừng đặt nút Submit vào đó.

```ts bad
const text = await page.getByTestId('title').textContent();
expect(text).toBe('Products');            // đọc một lần, không thử lại
await expect(page.getByText('Error')).toBeHidden();   // đúng ngay cả khi chưa xử lý xong
```

```ts good
await expect(page.getByTestId('title')).toHaveText('Products');
await expect(page.getByText('Saved')).toBeVisible();  // xử lý đã xong
await expect(page.getByText('Error')).toBeHidden();   // giờ mới có ý nghĩa
```
@practice
[B] Viết test cho `locked_out_user`: thấy đúng thông báo lỗi và **không** vào được trang sản phẩm.
[I] Trang checkout: tính lại tổng tiền hàng + thuế từ giao diện và so với tổng hiển thị. Cẩn thận sai số số thập phân.
?? `toBeCloseTo(value, 2)`.
[A] Chọn một case phủ định thật của bạn ("không được giảm giá khi..."). Viết lại các bước có positive control. Kết quả nào là FAIL, kết quả nào là "không kết luận được"?
@quiz
Q: Câu nào tự thử lại?
- expect(await loc.textContent()).toBe('x')
* await expect(loc).toHaveText('x')
- expect(await loc.isVisible()).toBe(true)
> Hai câu còn lại đọc giá trị một lần rồi mới so sánh.
Q: Tính năng giảm giá đang bị tắt. Test "mã hết hạn không được giảm giá" cho kết quả PASS. Test này thiếu gì?
> Thiếu positive control: chứng minh mã còn hạn thì được giảm giá. Không có nó, PASS không chứng minh được gì.
@real
Kỹ năng "bằng chứng phải rõ" của QA thể hiện mạnh nhất ở đây. Nếu màn hình đã ở sẵn trạng thái mong đợi trước khi bạn thao tác, kết quả đúng là **INCONCLUSIVE**, không phải PASS.
@summary
- Ưu tiên `await expect(locator)`.
- Phủ định: chờ dấu hiệu xong trước đã.
- Có positive control thì PASS mới có giá trị.

# L17 | Debug có phương pháp | 6 giờ
@goal
- Tìm nguyên nhân từ thông báo lỗi và stack trace.
- Dùng UI mode, Inspector, trace viewer.
- Theo một quy trình, không đoán mò.
@theory
Quy trình 6 bước:
1. **Đọc hết thông báo lỗi.** Lỗi gì, dòng nào, đang chờ gì?
2. **Tái hiện** chỉ với test đó.
3. **Nhìn trang lúc lỗi** bằng trace.
4. **Đặt một giả thuyết.** "Tôi nghĩ hộp thoại chưa mở."
5. **Kiểm chứng giả thuyết** bằng một thay đổi duy nhất.
6. **Sửa nguyên nhân**, chạy lại nhiều lần để xác nhận.

Đọc lỗi Playwright:

| Thông báo | Thường có nghĩa |
|---|---|
| `waiting for getByRole(...)` | Không tìm thấy: sai locator, sai trang, hoặc chưa tải |
| `strict mode violation` | Locator trúng nhiều phần tử |
| `element intercepts pointer events` | Có lớp khác đang che |
| `Target page, context or browser has been closed` | Thường là thiếu `await`, hoặc test đã hết giờ |
| `Test timeout of 30000ms exceeded` | Xem bước nào đang chạy dở, đừng chỉ tăng timeout |

**Trace** là hộp đen của test: từng hành động, DOM trước/sau, network, console. Với lỗi trên CI, đây là công cụ số một.
@code
```bash
npx playwright test -g "checkout" --debug      # Inspector, đi từng bước
npx playwright test --ui                       # xem lại thời gian từng hành động
npx playwright test --trace on                 # luôn ghi trace
npx playwright show-trace test-results/.../trace.zip
npx playwright test -g "checkout" --repeat-each=10   # kiểm tra độ ổn định
```

Dừng giữa test để thử locator:

```ts
await page.pause();   // mở Inspector tại đây; nhớ xoá trước khi commit
```

Ví dụ phân tích:

```text
Error: expect(locator).toHaveText(expected) failed
Locator: getByTestId('shopping-cart-badge')
Expected string: "2"
Received string: "1"
Timeout: 10000ms

  > 18 |   await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
```

- Tìm thấy badge, vậy locator đúng.
- Đã chờ 10 giây, vậy không phải do chậm.
- Nhận "1": chỉ một sản phẩm được thêm. Mở trace, xem lần click thứ hai có trúng đúng nút không.

Bạn vừa loại hai giả thuyết chỉ bằng cách **đọc**.

```ts bad
// "Hay bị fail nên tăng lên cho chắc"
test.setTimeout(300_000);
await page.waitForTimeout(3000);
```

```ts good
// Nguyên nhân: hộp thoại có hiệu ứng mở, click trúng lớp nền
const dialog = page.getByRole('dialog');
await expect(dialog.getByRole('heading', { name: 'Confirm' })).toBeVisible();
await dialog.getByRole('button', { name: 'Yes' }).click();
```
@practice
[B] Cố tình viết sai một locator. Ghi lại từng dòng trong thông báo lỗi có ý nghĩa gì.
[I] Nhận 3 test hỏng, tìm nguyên nhân **chỉ từ trace**, chưa được sửa code. Viết mỗi lỗi một câu giả thuyết và một câu bằng chứng.
?? Nhờ đồng nghiệp hoặc mentor phá giúp: một lỗi locator, một lỗi thiếu chờ, một lỗi dữ liệu.
[A] Lấy một case FAIL gần đây của bạn. Viết nhật ký debug theo 6 bước. Bước nào trước đây bạn hay bỏ qua?
@quiz
Q: "Target page has been closed" ở giữa test, trong khi không ai đóng trang. Nghi ngờ đầu tiên?
* Thiếu await ở một lệnh nào đó
- Mạng chậm
- Chrome quá cũ
> Test kết thúc trước khi lệnh chạy xong, Playwright đóng trang, rồi lệnh đó báo lỗi. Cũng hãy kiểm tra test có hết giờ không.
Q: Vì sao chỉ đổi một thứ mỗi lần debug?
> Đổi ba thứ mà test PASS thì bạn không biết cái nào đã sửa được, và có thể để lại hai thay đổi vô ích.
@real
Khi chạy ban đêm có 30 test fail, đừng debug từng cái. Nhóm theo thông báo lỗi trước: 25 lỗi giống nhau thường chỉ có một nguyên nhân, ví dụ phiên đăng nhập hết hạn.
@summary
- Đọc lỗi trước, chạm vào code sau.
- Trace cho thấy sự thật lúc lỗi.
- Một giả thuyết, một thay đổi.

# L18 | Tương tác khó | 6 giờ
@goal
- Xử lý dialog, bảng, upload, download, tab mới, iframe, toast.
- Chọn cách chờ phù hợp cho từng loại.
@theory
Hầu hết tương tác khó đều thuộc một trong hai nhóm:

1. **Sự kiện** (download, tab mới, dialog của trình duyệt): phải *đăng ký chờ trước* khi bấm (L11).
2. **Vùng riêng** (iframe, hộp thoại, bảng): phải *thu hẹp phạm vi* trước khi tìm (L14).

**Dialog của trình duyệt** (`alert`, `confirm`) khác **hộp thoại HTML**. Playwright tự đóng dialog trình duyệt nếu bạn không xử lý, tức là `confirm` sẽ nhận "Cancel". Hộp thoại HTML là phần tử bình thường, dùng `getByRole('dialog')`.

**Toast** biến mất sau vài giây. `expect(toast).toBeVisible()` hoạt động tốt nếu gọi ngay sau hành động. Nếu phía sau còn bước khác, hãy kiểm tra toast trước.
@code
**Upload**

```ts
await page.getByLabel('Choose file').setInputFiles('test-data/invoice.pdf');

// Tạo file ngay trong test, không cần file trên đĩa
await page.getByLabel('Choose file').setInputFiles({
  name: 'empty.txt',
  mimeType: 'text/plain',
  buffer: Buffer.from(''),
});
```

**Download và kiểm tra nội dung**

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

**Tab mới**

```ts
const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Open report' }).click();
const report = await popupPromise;
await expect(report).toHaveTitle(/Report/);
```

**Dialog trình duyệt**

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
await frame.getByRole('textbox').fill('Nội dung');
```

**Đọc bảng thành dữ liệu**

```ts
const rows = page.getByRole('row').filter({ has: page.getByRole('cell') }); // bỏ dòng tiêu đề
await expect(rows).not.toHaveCount(0);
const data = await rows.evaluateAll((trs) =>
  trs.map((tr) => [...tr.querySelectorAll('td')].map((td) => td.innerText.trim())),
);
```

`evaluateAll` chạy **trong trình duyệt** và đọc cả bảng trong một lần, nhanh hơn nhiều so với đọc từng ô.
@practice
[B] Trên trang `the-internet.herokuapp.com/upload`, upload một file tạo từ `Buffer` và kiểm tra tên file hiển thị.
[I] Trên `the-internet.herokuapp.com`, tự động hoá: `/javascript_alerts` (cả OK lẫn Cancel) và `/windows`.
[A] Viết `readTable(page)` trả về array object với khoá là tiêu đề cột. Dùng nó để tìm dòng theo mã, không theo vị trí.
?? Đọc tiêu đề trước, rồi dùng `Object.fromEntries(headers.map((h, i) => [h, cells[i]]))`.
@quiz
Q: Bạn bấm Delete, test PASS nhưng bản ghi vẫn còn. Trang dùng `confirm()`. Vì sao?
> Không có handler, Playwright tự đóng dialog, tương đương bấm Cancel. Cần `page.once('dialog', ...)` **trước** khi click.
Q: Cách nào đúng để bắt download?
- click rồi waitForEvent
* waitForEvent (chưa await), click, rồi await
- waitForTimeout sau khi click
> Đăng ký trước thì không thể lỡ sự kiện.
@real
Chức năng xử lý hàng loạt thường là: tải file Excel mẫu, điền dữ liệu, upload, chờ trạng thái, tải kết quả. Đó là download + upload + polling ghép lại.
@summary
- Sự kiện: đăng ký trước, bấm sau.
- Vùng riêng: thu hẹp phạm vi trước.
- Kiểm tra nội dung file, không chỉ việc tải xong.

# G2 | Mini-project và Gate 2 | Cuối tuần 10
@project
### Dự án: bộ test UI cho cửa hàng (Sauce Demo)
Viết **12 test**, trong đó ít nhất 4 test phủ định.

| Nhóm | Gợi ý case |
|---|---|
| Đăng nhập | Thành công, bị khoá, sai mật khẩu, bỏ trống |
| Sản phẩm | 4 kiểu sắp xếp, nội dung khớp trang chi tiết |
| Giỏ hàng | Thêm, xoá, số trên icon |
| Thanh toán | Thành công, thiếu thông tin, tính tổng tiền |

**Điều kiện nhận**
1. Không có `waitForTimeout`, `force: true`, hay `.first()` không có lý do.
2. Mỗi test chạy được một mình và chạy theo thứ tự bất kỳ.
3. `npx playwright test --repeat-each=5` không có lần fail nào.
4. Mỗi test chứng minh đúng điều mà tên của nó nói.
@gate
Tự làm, không dùng AI.
- Tự động hoá một luồng 8 bước chưa từng thấy trong 90 phút.
- Tìm nguyên nhân 3 test hỏng chỉ từ trace.
- Giải thích vì sao mỗi locator của bạn ổn định.

**Đạt khi:** bạn có thể gọi mình là người *viết được test*, không chỉ chạy test.
