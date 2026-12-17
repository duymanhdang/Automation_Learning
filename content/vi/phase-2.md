# L13 | Chọn case để tự động hoá | 3 giờ
@goal
- Quyết định case nào nên tự động hoá, case nào nên giữ manual.
- Chọn đúng tầng test: unit, API hay UI.
- Giải thích lựa chọn bằng giá trị và chi phí, không bằng cảm tính.
@theory
Tự động hoá không làm biến mất manual test. Script chỉ kiểm tra đúng điều bạn đã viết ra; nó không tò mò, không thấy giao diện lạ mắt, không hỏi "người dùng có hiểu chỗ này không?".

**Một case đáng tự động hoá khi:**
- Chạy lại nhiều lần, ví dụ regression mỗi bản phát hành.
- Kết quả đúng hay sai rõ ràng, máy so được.
- Tính năng đã ổn định, giao diện không đổi mỗi tuần.
- Hỏng thì thiệt hại lớn: thanh toán, phân quyền, dữ liệu.
- Làm tay dễ sai hoặc nhàm: nhiều tổ hợp dữ liệu, so nhiều số.

**Nên giữ manual khi:** chỉ chạy một hai lần, cần đánh giá cảm nhận, tính năng còn thay đổi liên tục, hoặc đang khám phá để tìm lỗi lạ (exploratory testing).

**Kim tự tháp test** giúp chọn tầng. Càng lên cao, mỗi test phủ nhiều phần của hệ thống hơn nhưng chạy chậm hơn và phụ thuộc nhiều thứ hơn. Vì vậy nên có nhiều test ở đáy và ít test ở đỉnh.

| Tầng | Kiểm tra gì | Số lượng | Ai thường viết |
|---|---|---|---|
| UI (end-to-end) | Luồng quan trọng của người dùng | Ít | QA |
| API / service | Quy tắc nghiệp vụ, quyền, dữ liệu sai | Vừa | QA và dev |
| Unit | Một hàm, một công thức | Nhiều | Dev |

Câu hỏi để chọn tầng: **"Tầng thấp nhất nào chứng minh được điều này?"** Công thức thuế có 20 tổ hợp thì không cần mở trình duyệt 20 lần: kiểm tra 20 tổ hợp ở API, và chỉ 1 case ở UI để chắc kết quả hiện đúng.

**Chi phí bị quên nhiều nhất là bảo trì.** Mỗi test là một đoạn code phải sửa khi sản phẩm đổi và phải điều tra khi nó fail.
@code
Chấm điểm giúp cả đội bàn bạc trên cùng một thang. Con số không quyết định thay bạn, nó chỉ làm lộ ra lý do:

```ts run
interface Candidate {
  title: string;
  runsPerMonth: number;
  risk: 1 | 2 | 3;        // 3 = hỏng thì thiệt hại lớn
  stable: boolean;        // tính năng đã ổn định
  clearResult: boolean;   // máy so được đúng/sai
}

function score(c: Candidate): number {
  if (!c.clearResult) return 0;               // không so được thì không tự động hoá
  const frequency = Math.min(c.runsPerMonth, 10);
  return (frequency + c.risk * 5) * (c.stable ? 1 : 0.5);
}

const candidates: Candidate[] = [
  { title: 'Thanh toán bằng thẻ', runsPerMonth: 20, risk: 3, stable: true, clearResult: true },
  { title: 'Trang chủ trông có đẹp không', runsPerMonth: 4, risk: 1, stable: true, clearResult: false },
  { title: 'Màn hình đang thiết kế lại', runsPerMonth: 8, risk: 2, stable: false, clearResult: true },
];

const ranked = [...candidates].sort((a, b) => score(b) - score(a));
for (const c of ranked) console.log(`${score(c)} ${c.title}`);
// => 25 Thanh toán bằng thẻ
// => 9 Màn hình đang thiết kế lại
// => 0 Trang chủ trông có đẹp không
```

Ví dụ chia tầng cho tính năng "mã giảm giá":

| Điều cần chứng minh | Tầng |
|---|---|
| Giảm 10% tính đúng với 15 mức giá | API |
| Mã hết hạn bị từ chối | API |
| Người không có quyền không tạo được mã | API |
| Nhập mã ở giỏ hàng, tổng tiền trên màn hình giảm | UI |
| Thông báo lỗi dễ hiểu với người dùng | Manual |
@practice
[B] Lấy 10 test case của một tính năng bạn biết. Ghi cho mỗi case: tự động hoá hay không, và một câu lý do.
[I] Với các case được chọn, ghi tầng thấp nhất chứng minh được nó. Có bao nhiêu case ban đầu bạn định làm ở UI nhưng thật ra nên ở API?
?? Hỏi: nếu không có màn hình, tôi còn kiểm tra được điều này không?
[A] Một bộ test có 300 test UI, chạy 5 giờ, 20 test flaky. Viết kế hoạch nửa trang để giảm thời gian mà không mất khả năng phát hiện lỗi.
?? Bắt đầu bằng cách nhóm các test kiểm tra cùng một quy tắc với dữ liệu khác nhau.
@quiz
Q: Case nào nên tự động hoá trước?
- Kiểm tra bố cục trang chủ có hài hoà
* Đặt hàng và thanh toán, chạy trước mỗi lần phát hành
- Màn hình mới, thiết kế còn đổi mỗi ngày
> Chạy thường xuyên, rủi ro cao, kết quả rõ ràng và tính năng ổn định.
Q: Phí giao hàng có 24 tổ hợp vùng và cân nặng. Nên kiểm tra thế nào?
- 24 test UI
* 24 tổ hợp ở API, thêm 1-2 test UI để chắc màn hình hiện đúng
- Chỉ 1 test UI với tổ hợp phổ biến nhất
> Dùng tầng thấp nhất chứng minh được quy tắc, rồi dùng UI cho phần chỉ UI mới có.
Q: Quản lý đặt mục tiêu "tự động hoá 100% test case". Bạn trả lời thế nào?
> Hỏi lại mục tiêu thật: phát hành nhanh hơn hay ít lỗi lọt hơn? Rồi đề xuất đo bằng rủi ro đã phủ, thời gian phản hồi và độ ổn định. Có những case tự động hoá tốn hơn giá trị nó mang lại.
@real
Đội mới thường tự động hoá những case *dễ* trước. Kết quả là nhiều test xanh nhưng các luồng quan trọng vẫn phải làm tay. Hãy bắt đầu bằng 5 luồng mà nếu hỏng, công ty phải gọi bạn lúc nửa đêm.
@summary
- Tự động hoá case chạy nhiều, rủi ro cao, ổn định, kết quả rõ.
- Chọn tầng thấp nhất chứng minh được điều cần chứng minh.
- Tính cả chi phí bảo trì.
@more
- [ISTQB CTFL 4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf): mục 5.1.6 về kim tự tháp test và mục 6.2 về lợi ích, rủi ro của tự động hoá.
- [Playwright: Best practices](https://playwright.dev/docs/best-practices): nên kiểm tra điều gì ở tầng UI.

# L14 | Thiết kế test trước khi viết code | 4 giờ
@goal
- Dùng phân vùng tương đương và giá trị biên để chọn dữ liệu.
- Dùng bảng quyết định cho quy tắc nhiều điều kiện.
- Dùng sơ đồ trạng thái cho đơn hàng, yêu cầu duyệt.
@theory
Tự động hoá một bộ case kém chỉ giúp bạn chạy case kém nhanh hơn. Bốn kỹ thuật dưới đây giúp chọn **ít case mà phát hiện nhiều lỗi**.

**1. Phân vùng tương đương (equivalence partitioning).** Chia dữ liệu thành các nhóm mà hệ thống phải xử lý giống nhau, rồi lấy một giá trị đại diện cho mỗi nhóm. Các nhóm không được chồng lên nhau, và phải có cả nhóm **không hợp lệ**.

**2. Giá trị biên (boundary value analysis).** Lỗi hay nằm ở mép nhóm, vì người viết code dễ nhầm `<` với `<=`. Kỹ thuật này chỉ dùng cho dữ liệu có thứ tự, như số, ngày, độ dài.

| Kiểu | Lấy giá trị nào | Với quy tắc "số lượng từ 1 đến 10" |
|---|---|---|
| 2 giá trị | Biên và giá trị sát bên ở nhóm kế cận | 0, 1, 10, 11 |
| 3 giá trị | Biên và cả hai giá trị sát bên | 0, 1, 2, 9, 10, 11 |

Kiểu 3 giá trị chặt hơn. Nếu code viết nhầm `x <= 10` thành `x === 10`, giá trị 10 và 11 vẫn đúng; chỉ có 9 làm lộ lỗi.

**3. Bảng quyết định (decision table).** Dùng khi kết quả phụ thuộc vào **tổ hợp** điều kiện. Mỗi cột là một quy tắc. Với 3 điều kiện đúng/sai có tối đa 8 cột; những tổ hợp không thể xảy ra thì bỏ.

**4. Chuyển trạng thái (state transition).** Dùng khi cùng một hành động cho kết quả khác nhau tuỳ trạng thái. Kiểm tra cả các bước **không được phép**, mỗi case chỉ một bước sai để lỗi này không che lỗi kia.
@code
Sinh giá trị biên bằng code, rồi đưa vào data-driven test (L30):

```ts run
function twoValue(min: number, max: number): number[] {
  return [min - 1, min, max, max + 1];
}
function threeValue(min: number, max: number): number[] {
  return [...new Set([min - 1, min, min + 1, max - 1, max, max + 1])];
}

const correct = (x: number) => x >= 1 && x <= 10;
const buggy = (x: number) => x === 1 || x === 10;   // lỗi: quên khoảng ở giữa

const findsBug = (values: number[]) => values.some((x) => correct(x) !== buggy(x));

console.log(twoValue(1, 10).join(' '));     // => 0 1 10 11
console.log(findsBug(twoValue(1, 10)));     // => false
console.log(findsBug(threeValue(1, 10)));   // => true
```

Bảng quyết định cho phí giao hàng:

| | Q1 | Q2 | Q3 | Q4 |
|---|---|---|---|---|
| Đơn từ 500.000đ | Đúng | Đúng | Sai | Sai |
| Là thành viên | Đúng | Sai | Đúng | Sai |
| **Miễn phí giao hàng** | Có | Có | Có | Không |

Mỗi cột thành một dòng dữ liệu. Bảng và test nhìn giống nhau nên dễ review:

```ts
const rules = [
  { id: 'Q1', bigOrder: true,  member: true,  free: true },
  { id: 'Q2', bigOrder: true,  member: false, free: true },
  { id: 'Q3', bigOrder: false, member: true,  free: true },
  { id: 'Q4', bigOrder: false, member: false, free: false },
];
for (const r of rules) {
  test(`${r.id}: miễn phí = ${r.free}`, async ({ request }) => {
    // tạo đơn theo r, rồi so phí giao hàng
  });
}
```

Trạng thái của đơn hàng, ô trống nghĩa là không được phép:

| Trạng thái | Thanh toán | Giao hàng | Huỷ |
|---|---|---|---|
| Mới | Đã thanh toán | | Đã huỷ |
| Đã thanh toán | | Đang giao | Đã huỷ |
| Đang giao | | | |

Bảng có 4 bước hợp lệ và 5 bước không hợp lệ. "Huỷ đơn khi đang giao" là case rất hay bị bỏ quên.

```ts bad
// 5 case nhưng chỉ thuộc 1 nhóm: không case nào tìm được lỗi ở biên
const quantities = [3, 4, 5, 6, 7];
```

```ts good
// mỗi giá trị có một lý do
const quantities = [0, 1, 2, 9, 10, 11];
```
@practice
[B] Mật khẩu dài từ 8 đến 20 ký tự. Liệt kê các nhóm và giá trị biên kiểu 2 giá trị.
?? Đừng quên nhóm "để trống" nếu hệ thống báo lỗi khác cho trường hợp đó.
[I] Viết bảng quyết định cho quy tắc: được hoàn tiền nếu đơn chưa giao, hoặc đã giao dưới 7 ngày và sản phẩm còn nguyên. Có bao nhiêu cột thật sự khác nhau?
?? Khi đơn chưa giao thì hai điều kiện còn lại có ý nghĩa gì không?
[A] Vẽ bảng trạng thái cho một yêu cầu cần duyệt (nháp, chờ duyệt, đã duyệt, bị từ chối). Viết danh sách case phủ mọi bước hợp lệ và mỗi bước không hợp lệ quan trọng.
@quiz
Q: Tuổi được chấp nhận từ 18 đến 60. Bộ giá trị biên kiểu 2 giá trị là?
- 18, 30, 60
* 17, 18, 60, 61
- 18, 19, 59, 60
> Mỗi biên đi cùng giá trị sát bên thuộc nhóm kế cận.
Q: Kỹ thuật nào hợp nhất với quy tắc "giảm giá nếu là thành viên VÀ đơn trên 1 triệu VÀ không dùng mã khác"?
- Giá trị biên
* Bảng quyết định
- Chuyển trạng thái
> Kết quả phụ thuộc vào tổ hợp nhiều điều kiện.
Q: Vì sao mỗi case chỉ nên có một dữ liệu sai?
> Hệ thống thường dừng ở lỗi đầu tiên. Nếu có hai dữ liệu sai, lỗi thứ nhất che mất việc lỗi thứ hai có được phát hiện hay không.
@real
Đây là lợi thế của QA so với người chỉ biết code. Khi AI viết test giúp bạn, nó thường đưa nhiều case trong cùng một nhóm. Dùng bốn kỹ thuật này để hỏi: "Case này tìm được lỗi nào mà case kia không tìm được?"
@summary
- Mỗi nhóm một đại diện, thêm giá trị ở biên.
- Nhiều điều kiện thì lập bảng quyết định; có vòng đời thì lập bảng trạng thái.
- Mỗi giá trị test phải có lý do.
@more
- [ISTQB CTFL 4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf): mục 4.2 giải thích cả bốn kỹ thuật và cách tính độ phủ.
- [Playwright: Parameterize tests](https://playwright.dev/docs/test-parameterize): biến bảng dữ liệu thành test.

# L15 | Test runner và mô hình trình duyệt | 6 giờ
@goal
- Phân biệt browser, context và page.
- Đọc hiểu `playwright.config.ts`.
- Chạy đúng test mình cần từ dòng lệnh.
@theory
```text
Browser   (một trình duyệt Chrome đang chạy)
 └─ Context   (một "hồ sơ ẩn danh": cookie, đăng nhập riêng)
     └─ Page   (một tab)
```

Playwright tạo **context mới cho mỗi test**. Vì vậy test này không thấy cookie của test kia. Muốn hai người dùng cùng lúc, bạn mở hai context.

**Test runner** tìm file `*.spec.ts`, chia cho các **worker** (tiến trình chạy song song), chạy rồi tổng hợp báo cáo. Mặc định, các file chạy song song; các test trong một file chạy lần lượt trong cùng worker. Khi một test fail, worker bị bỏ và worker mới được tạo, nên **đừng để test sau dựa vào biến của test trước**.

**Bốn loại timeout**

| Loại | Mặc định | Áp dụng cho |
|---|---|---|
| Test timeout | 30 giây | Toàn bộ một test, gồm cả `beforeEach` và phần chuẩn bị của fixture |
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
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

- `baseURL`: cho phép viết `page.goto('/')`. Đổi môi trường chỉ ở một chỗ.
- `testIdAttribute`: trang này dùng thuộc tính `data-test` thay cho `data-testid` mặc định.
- `trace: 'retain-on-failure'`: ghi lại mọi bước, chỉ giữ khi fail.
- `projects`: một cách chạy. Có thể khai nhiều trình duyệt hoặc một project đăng nhập trước.
- `devices['Desktop Chrome']` đặt sẵn kích thước màn hình và các giá trị tương tự. Còn trình duyệt là bản do Playwright tải về. Muốn dùng Chrome đã cài trên máy, thêm `channel: 'chrome'`.

Chạy trên Firefox và WebKit (nhân của Safari) chỉ cần thêm project, không cần thêm test:

```ts
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] }, default: false },
  { name: 'webkit', use: { ...devices['Desktop Safari'] }, default: false },
],
```

`default: false` (từ bản 1.64) để project đó không chạy khi bạn chỉ gõ `npx playwright test`. Khi nào cần thì gọi tên:

```bash
npx playwright install firefox webkit        # một lần, tải trình duyệt
npx playwright test --project=firefox        # chỉ Firefox
npx playwright test --project="*"            # mọi project, ví dụ chạy ban đêm
```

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
> Đây là thiết kế có chủ ý để test độc lập. Bạn sẽ học cách dùng lại phiên đăng nhập ở L29.
Q: `retries: 2` có sửa được test không ổn định không?
> Không. Nó chỉ che triệu chứng. Test PASS ở lần thử lại được đánh dấu "flaky": đó là danh sách việc cần điều tra.
@real
Khi nhiều test cùng bật/tắt một cấu hình chung trên server, chạy song song sẽ cho kết quả sai. Nhiều dự án phải dùng một worker vì lý do này, không phải vì Playwright chậm. Từ bản 1.63 có cách nhẹ hơn: chỉ đặt cùng một khoá cho những test đó, `test('...', { lock: 'discount-setting' }, ...)`. Chúng không bao giờ chạy cùng lúc, còn các test khác vẫn chạy song song. Khoá chỉ có tác dụng trong một lượt chạy: nó không chặn được đồng nghiệp đang chạy trên cùng server.
@summary
- Context = phiên riêng; page = tab.
- Test không được dựa vào nhau.
- Biết bốn loại timeout trước khi tăng bất kỳ con số nào.
@more
- [Isolation](https://playwright.dev/docs/browser-contexts): cách context tách các test khỏi nhau
- [Test configuration](https://playwright.dev/docs/test-configuration): các tuỳ chọn trong file config
- [Timeouts](https://playwright.dev/docs/test-timeouts): mọi loại timeout và chỗ để đặt
- [Parallelism](https://playwright.dev/docs/test-parallel): worker, chế độ song song và khoá test

# L16 | Locator | 6 giờ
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

**Nhờ công cụ gợi ý locator.** `codegen` mở trình duyệt và viết code trong lúc bạn bấm:

```bash
npx playwright codegen --test-id-attribute=data-test https://www.saucedemo.com
```

Dùng nút **Pick locator** để xem Playwright sẽ chọn locator nào cho một phần tử, rồi tự hỏi vì sao. Hãy coi code ghi được là bản nháp: xoá các click thừa, thu hẹp locator yếu và thêm phần kiểm tra. Bản ghi biết bạn đã làm gì, không biết bạn muốn chứng minh điều gì.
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
Trong giao diện doanh nghiệp có thể có nhiều hộp thoại chồng nhau. Framework thường lấy hộp thoại **đang hiển thị và mở sau cùng**. Đây là một trường hợp `.last()` có lý do nghiệp vụ rõ ràng. `getByRole` đã tự bỏ qua phần tử ẩn. Với locator khác, hãy thêm `.visible()` trước (từ bản 1.63; bản cũ hơn dùng `.filter({ visible: true })`).
@summary
- Ưu tiên cách người dùng nhận ra phần tử.
- Thu hẹp phạm vi, không chọn theo vị trí ngẫu nhiên.
- Lỗi strict mode là lời cảnh báo hữu ích.
@more
- [Locators](https://playwright.dev/docs/locators): mọi loại locator, bộ lọc và strict mode
- [Best practices](https://playwright.dev/docs/best-practices): vì sao nên ưu tiên những gì người dùng nhìn thấy
- [Test generator](https://playwright.dev/docs/codegen): cách ghi thao tác và chọn locator

# L17 | Hành động và auto-wait | 6 giờ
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
5. đang bật (enabled),
6. không nằm trong vùng bị trang khoá bằng thuộc tính `inert`, ví dụ phần trang phía sau hộp thoại đang mở (từ bản 1.65).

`fill()` yêu cầu hiển thị, bật, sửa được và không bị `inert`.

**`press()` và `pressSequentially()` không làm các kiểm tra này.** Chúng chỉ đưa con trỏ vào phần tử rồi gửi phím. Với ô chỉ đọc, không có chữ nào được nhập mà bạn cũng không thấy lỗi. Hãy kiểm tra `toBeEditable()` trước, hoặc kiểm tra giá trị sau khi nhập.

**Auto-wait không biết gì về nghiệp vụ.** Nó không biết tổng tiền đã tính lại xong, dữ liệu đã lưu, hay danh sách đã lọc lại. Những việc đó bạn phải chờ bằng một kiểm tra rõ ràng.

**`force: true`** bỏ qua phần lớn các kiểm tra trên: hiệu ứng, bị lớp khác che, đang bật. Phần tử vẫn phải là duy nhất và đang hiển thị. Người dùng thật không bấm được nút bị che, nhưng test của bạn lại bấm được, vậy là bug bị che giấu.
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
// click() tự chờ tới khi lớp đang tải không còn che nút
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
@more
- [Auto-waiting](https://playwright.dev/docs/actionability): bảng các kiểm tra của từng hành động
- [Actions](https://playwright.dev/docs/input): ví dụ cho mọi kiểu nhập liệu

# L18 | Assertion | 6 giờ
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

Chú ý giới hạn thời gian. `expect.poll` dùng expect timeout nếu bạn không đặt riêng. `toPass` **không có giới hạn riêng**, nên luôn phải đặt `timeout`. Cả hai vẫn bị test timeout chặn (L15): muốn chờ 60 giây, hãy tăng test timeout trước bằng `test.setTimeout()`.

**Kiểm tra cả một vùng cùng lúc.** *Aria snapshot* mô tả vùng đó bằng role, tên và thứ tự, đúng như trình đọc màn hình nhìn thấy:

```ts
await expect(page).toMatchAriaSnapshot(`
  - textbox "Username"
  - textbox "Password"
  - button "Login"
`);
```

Phần tử bạn không liệt kê sẽ được bỏ qua, nên kiểm tra này không hỏng vì mọi thay đổi nhỏ.

*So sánh hình ảnh* so từng điểm ảnh. Dùng nó cho những thứ chữ không diễn tả được, như bố cục và màu sắc:

```ts
await expect(page.getByRole('button', { name: 'Login' })).toHaveScreenshot('login-button.png');
```

Lần chạy đầu lưu ảnh mẫu và **cố ý báo fail**. Hãy xem ảnh, commit nó, rồi chạy lại. Font chữ và cách vẽ khác nhau giữa các hệ điều hành và phiên bản trình duyệt, nên hãy tạo ảnh mẫu trong đúng môi trường sẽ chạy test, thường là CI. Chỉ chạy `--update-snapshots` sau khi đã xem chỗ khác nhau.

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
@more
- [Assertions](https://playwright.dev/docs/test-assertions): danh sách đầy đủ, soft, poll và toPass
- [Snapshot testing](https://playwright.dev/docs/aria-snapshots): cú pháp aria snapshot và quy tắc so khớp
- [Visual comparisons](https://playwright.dev/docs/test-snapshots): ảnh mẫu và mức khác biệt cho phép

# L19 | Debug có phương pháp | 6 giờ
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
| `Test ended` | Test đã kết thúc khi một lệnh còn đang chạy: thường là thiếu `await` |
| `Target page, context or browser has been closed` | Trang đã bị đóng trước đó, do code của bạn, do ứng dụng hoặc do trình duyệt sập. Nếu không ai đóng trang, cũng hãy nghi ngờ thiếu `await` |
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
await page.pause();   // mở Inspector; cần --headed, và nhớ xoá trước khi commit
```

Ví dụ phân tích:

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('shopping-cart-badge')
Expected: "2"
Received: "1"
Timeout:  10000ms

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
// Nguyên nhân: hộp thoại mở ra còn trống, nút Yes chưa có tác dụng tới khi đơn hàng tải xong
const dialog = page.getByRole('dialog');
await expect(dialog.getByRole('heading', { name: 'Confirm order 1042' })).toBeVisible();
await dialog.getByRole('button', { name: 'Yes' }).click();
```
@practice
[B] Cố tình viết sai một locator. Ghi lại từng dòng trong thông báo lỗi có ý nghĩa gì.
[I] Nhận 3 test hỏng, tìm nguyên nhân **chỉ từ trace**, chưa được sửa code. Viết mỗi lỗi một câu giả thuyết và một câu bằng chứng.
?? Nhờ đồng nghiệp hoặc mentor phá giúp: một lỗi locator, một lỗi thiếu chờ, một lỗi dữ liệu.
[A] Lấy một case FAIL gần đây của bạn. Viết nhật ký debug theo 6 bước. Bước nào trước đây bạn hay bỏ qua?
@quiz
Q: Một lệnh `click` báo lỗi "Test ended", dù nút có trên trang. Nghi ngờ đầu tiên?
* Thiếu await ở một lệnh nào đó
- Mạng chậm
- Chrome quá cũ
> Không ai chờ lệnh click, nên hàm test chạy xong trước và Playwright dừng lệnh đó. Hãy tìm lời gọi Playwright thiếu `await` gần dòng được báo.
Q: Vì sao chỉ đổi một thứ mỗi lần debug?
> Đổi ba thứ mà test PASS thì bạn không biết cái nào đã sửa được, và có thể để lại hai thay đổi vô ích.
@real
Khi chạy ban đêm có 30 test fail, đừng debug từng cái. Nhóm theo thông báo lỗi trước: 25 lỗi giống nhau thường chỉ có một nguyên nhân, ví dụ phiên đăng nhập hết hạn.
@summary
- Đọc lỗi trước, chạm vào code sau.
- Trace cho thấy sự thật lúc lỗi.
- Một giả thuyết, một thay đổi.
@more
- [Debugging tests](https://playwright.dev/docs/debug): Inspector, VS Code và công cụ của trình duyệt
- [Trace viewer](https://playwright.dev/docs/trace-viewer): mỗi tab trong trace cho biết điều gì
- [UI mode](https://playwright.dev/docs/test-ui-mode): chạy và xem lại test theo từng bước

# L20 | Từ test fail đến bug report | 2 giờ
@goal
- Biết phải kiểm tra gì trước khi báo bug từ một test tự động.
- Viết bug report mà dev làm lại được ngay.
- Chọn đúng bằng chứng từ trace, ảnh và log.
@theory
Test fail là một **dấu hiệu**, chưa phải là bug. Báo nhầm vài lần thì dev sẽ không còn tin báo cáo của bạn.

**Bốn việc trước khi báo bug**
1. **Mở trace** (L19): test có thao tác đúng như bạn nghĩ không?
2. **Làm lại bằng tay** với cùng dữ liệu, cùng tài khoản, cùng môi trường.
3. **Thu nhỏ**: bỏ dần từng bước tới khi còn ít bước nhất mà vẫn lỗi.
4. **Tìm trùng**: bug này đã có ai báo chưa?

**Một bug report tốt có:**

| Phần | Câu hỏi nó trả lời |
|---|---|
| Tiêu đề | Chuyện gì sai, ở đâu, khi nào? |
| Môi trường | Bản nào, trình duyệt nào, tài khoản vai trò gì? |
| Điều kiện trước | Cần có dữ liệu gì? |
| Các bước | Làm thế nào để thấy lỗi? |
| Kết quả mong đợi | Phải thế nào, dựa vào yêu cầu nào? |
| Kết quả thực tế | Đang thế nào? |
| Bằng chứng | Ảnh, video, trace, request và response |
| Mức nghiêm trọng | Ảnh hưởng tới người dùng ra sao? |

**Severity và priority khác nhau.** Severity là mức ảnh hưởng. Priority là mức gấp phải sửa. Sai chính tả tên công ty trên trang chủ: severity thấp, priority cao.
@code
Đừng chép log của test vào bug. Dev cần biết *người dùng* thấy gì:

```text
TRÁNH
Tiêu đề: Test checkout fail
Nội dung: expect(locator).toHaveText(expected) failed
          Expected: "$32.39"  Received: "$32.40"
```

```text
NÊN
Tiêu đề: [Thanh toán] Tổng tiền cao hơn 0,01 khi thuế có 3 số lẻ
Môi trường: QA, bản 2.4.1, Chrome, tài khoản khách hàng
Điều kiện trước: giỏ hàng có 1 sản phẩm giá 29,99
Các bước:
  1. Mở giỏ hàng, bấm Thanh toán
  2. Nhập thông tin giao hàng, bấm Tiếp tục
Mong đợi: tổng = 32,39 (thuế 2,3992 làm tròn thành 2,40? yêu cầu chưa rõ)
Thực tế: tổng = 32,40
Tần suất: 5/5 lần
Bằng chứng: ảnh màn hình, response của POST /orders
```

Ví dụ trên vẫn còn một lỗi: phần *mong đợi* có dấu hỏi. **Nếu chưa chắc kết quả đúng là gì thì hỏi trước, báo bug sau.**

Để test tự thu bằng chứng khi fail:

```ts
export default defineConfig({
  use: {
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
});
```

Gắn mã bug vào test đã biết lỗi, và giữ nguyên kỳ vọng đúng (L38):

```ts
test('tổng tiền làm tròn đúng', {
  annotation: { type: 'issue', description: 'BUG-123' },
}, async ({ page }) => {
  test.fail();   // dự kiến fail tới khi bug được sửa
  // kỳ vọng ĐÚNG ở đây
});
```

**Trước khi đính kèm trace, hãy kiểm tra nội dung.** Trace có thể chứa cookie, token và dữ liệu người dùng.
@practice
[B] Viết lại bug report "Không login được, sửa gấp" thành bản đầy đủ. Tự giả định các chi tiết hợp lý và đánh dấu chi tiết nào là giả định.
[I] Đăng nhập Sauce Demo bằng `problem_user`, tìm một lỗi và viết bug report. Thu nhỏ tới ít bước nhất.
?? So sánh hành vi với `standard_user` để có phần *mong đợi*.
[A] Lấy một test đang fail của bạn. Viết một trang: đã loại trừ lỗi script, dữ liệu, môi trường bằng bằng chứng nào, rồi mới viết bug report.
@quiz
Q: Test fail 1 trong 10 lần chạy. Việc đầu tiên?
- Báo bug ngay, severity cao
* Mở trace của lần fail và so với một lần đạt
- Thêm retries rồi bỏ qua
> Có thể là lỗi chờ trong test, cũng có thể là race condition thật của sản phẩm. Trace giúp phân biệt.
Q: Tiêu đề nào tốt nhất?
- Lỗi giỏ hàng
- Test cart-03 fail
* [Giỏ hàng] Xoá sản phẩm cuối cùng, tổng tiền vẫn giữ giá cũ
> Đọc tiêu đề là biết sai gì, ở đâu, khi nào.
Q: Severity thấp nhưng priority cao là trường hợp nào?
> Ảnh hưởng chức năng nhỏ nhưng cần sửa ngay, ví dụ sai tên thương hiệu trên trang chủ trước ngày ra mắt.
@real
Bug report tốt tiết kiệm thời gian cho tất cả. Cách tự kiểm tra: đưa cho một đồng nghiệp chưa biết gì về tính năng. Nếu họ làm lại được lỗi mà không hỏi bạn câu nào, bug report đã đạt.
@summary
- Test fail là dấu hiệu: xác nhận bằng tay trước khi báo.
- Viết theo góc nhìn người dùng, không chép log của test.
- Chưa chắc kết quả đúng thì hỏi trước.
@more
- [ISTQB CTFL 4.0.1 syllabus](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf): mục 5.5 về quản lý lỗi và nội dung của defect report.
- [Playwright: Trace viewer](https://playwright.dev/docs/trace-viewer-intro): đọc trace để lấy bằng chứng.
- [Playwright: Annotations](https://playwright.dev/docs/test-annotations): gắn mã bug và đánh dấu test dự kiến fail.

# L21 | Tương tác khó | 6 giờ
@goal
- Xử lý dialog, bảng, upload, download, tab mới, iframe, toast.
- Chọn cách chờ phù hợp cho từng loại.
@theory
Hầu hết tương tác khó đều thuộc một trong hai nhóm:

1. **Sự kiện** (download, tab mới, dialog của trình duyệt): phải *đăng ký chờ trước* khi bấm (L11).
2. **Vùng riêng** (iframe, hộp thoại, bảng): phải *thu hẹp phạm vi* trước khi tìm (L16).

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
const lines = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/);   // file Windows xuống dòng bằng \r\n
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
let message = '';
page.once('dialog', async (dialog) => {
  message = dialog.message();
  await dialog.accept();
});
await page.getByRole('button', { name: 'Delete' }).click();
expect(message).toContain('Delete');
```

Đặt `expect` **bên ngoài** handler. Nếu nó fail ở bên trong, không ai trả lời dialog và lệnh click sẽ treo tới khi test hết giờ.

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
?? Ô chọn file này không có nhãn, nên `getByLabel` không tìm thấy gì. Đây là trường hợp "không còn cách nào khác" ở L16: `locator('input[type="file"]')`. Nó trúng hai phần tử, vì vùng kéo thả có ô chọn file ẩn riêng. Hãy thu hẹp về ô nằm trong form.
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
@more
- [Dialogs](https://playwright.dev/docs/dialogs): đồng ý, từ chối và cách xử lý tự động
- [Downloads](https://playwright.dev/docs/downloads): bắt và lưu file
- [Pages](https://playwright.dev/docs/pages): tab mới và popup
- [Frames](https://playwright.dev/docs/frames): tìm phần tử bên trong iframe

# G2 | Mini-project và Gate 2 | Cuối tuần 11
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
- Đạt từ 80/100 trong **bài kiểm tra cuối chặng** (mục cuối của danh mục bài học): có viết code, đồng hồ và chấm điểm tự động.
- Tự động hoá một luồng 8 bước chưa từng thấy trong 90 phút.
- Tìm nguyên nhân 3 test hỏng chỉ từ trace.
- Giải thích vì sao mỗi locator của bạn ổn định.

**Đạt khi:** bạn có thể gọi mình là người *viết được test*, không chỉ chạy test.
