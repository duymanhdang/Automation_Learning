# L36 | page.evaluate và SAP UI5 | 8 giờ
@goal
- Giải thích hai thế giới: Node và trình duyệt.
- Truyền dữ liệu qua `page.evaluate` đúng cách.
- Tìm và đọc control UI5, biết khi nào không nên dùng cách này.
@theory
**Hai thế giới tách biệt** (nhớ lại L01):

| | Node (code test) | Trình duyệt (trang web) |
|---|---|---|
| Có | `fs`, biến của test, Playwright | `document`, `window`, `sap` |
| Không có | `document` | `fs`, biến của test |

`page.evaluate(fn, arg)` gửi **bản text của hàm** sang trình duyệt để chạy. Hàm đó không nhìn thấy biến bên ngoài; muốn dùng phải truyền qua `arg`. Kết quả trả về phải chuyển được thành dữ liệu: object, chuỗi, số. Nếu trả về phần tử DOM hay hàm, bạn không thấy lỗi nào, chỉ nhận được thứ vô dụng như chuỗi `ref: <Node>` hoặc `undefined`. Muốn giữ tham chiếu tới phần tử thì dùng locator, hoặc `evaluateHandle`.

**SAP UI5** vẽ giao diện từ các **control** (Button, Input, Select...). Mỗi control có id, thuộc tính và sự kiện, rồi sinh ra HTML. Id tự sinh như `__input12` thay đổi theo lần chạy, nhưng *loại control, label, phần đuôi id do dev đặt* thì ổn định.

**Click thật hay gọi sự kiện?**

| | Click thật | Gọi sự kiện UI5 (`firePress`) |
|---|---|---|
| Giống người dùng | Có | Không |
| Phát hiện nút bị che | Có | **Không** |
| Ổn định với control phức tạp | Đôi khi khó | Tốt |

Nguyên tắc: hành vi **đang test** dùng click thật; phần **chuẩn bị** có thể dùng sự kiện. Nếu buộc phải dùng sự kiện, tự kiểm tra hiển thị và enabled trước.
@code
Lỗi kinh điển và cách sửa:

```ts bad
const label = 'Name';
await page.evaluate(() => {
  return document.querySelector(`[aria-label="${label}"]`);  // label is not defined
});
```

```ts good
const value = await page.evaluate((label) => {
  const el = document.querySelector<HTMLInputElement>(`[aria-label="${label}"]`);
  return el?.value ?? null;          // trả về dữ liệu, không trả phần tử
}, 'Name');
```

Trang UI5 nhỏ để luyện tập, lưu thành `ui5.html`:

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

Trang này khởi động bằng một hàm toàn cục (`start`) để ví dụ gói gọn trong một file. Ứng dụng UI5 thật khởi động từ một module: `data-sap-ui-on-init="module:my/app/main"`.

Đọc và điều khiển control:

```ts
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { test, expect } from '@playwright/test';

test('điều khiển control UI5', async ({ page }) => {
  await page.goto(pathToFileURL(path.resolve('ui5.html')).href);

  // Nhập như người dùng: input thật có đuôi "-inner"
  await page.locator('#qty-inner').fill('5');
  await page.locator('#qty-inner').press('Tab');

  // Đọc trạng thái từ control, không phải từ DOM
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

**Phiên bản UI5.** `Element.getElementById` có từ UI5 1.119. Để duyệt mọi control, dùng module `sap/ui/core/ElementRegistry` (từ 1.120). Dự án cũ dùng `sap.ui.getCore().byId(id)` và `sap.ui.core.Element.registry`. Các cách cũ này đã bị đánh dấu lỗi thời, nên hãy kiểm tra phiên bản UI5 của ứng dụng trước khi viết helper.

Helper chọn nhiều giá trị, phiên bản an toàn:

```ts
async function selectKeys(page: Page, controlId: string, keys: string[]): Promise<void> {
  const missing = await page.evaluate(([id, wanted]) => {
    const Element = (window as any).sap.ui.require('sap/ui/core/Element');
    const c = Element.getElementById(id);
    const available: string[] = c.getItems().map((i: any) => i.getKey());
    const notFound = wanted.filter((k) => !available.includes(k));
    if (notFound.length) return notFound;          // chưa đổi gì cả
    c.setSelectedKeys(wanted);
    c.fireSelectionFinish({ selectedItems: c.getSelectedItems() });
    return [];
  }, [controlId, keys] as const);
  if (missing.length) throw new Error(`Không có giá trị: ${missing.join(', ')}`);
}
```
@practice
[B] Dùng `page.evaluate` để đọc tiêu đề trang và số lượng nút. Sau đó viết lại bằng locator. Khi nào nên chọn cách nào?
[I] Thêm vào trang UI5 một `sap.m.Select` có 3 mục. Viết helper chọn theo text và ném lỗi khi không có mục đó.
?? Sau `setSelectedItem`, phải tự gọi `fireChange`, vì đổi bằng code không phát sự kiện.
[A] Trong một helper chọn nhiều giá trị, mã không tồn tại bị bỏ qua âm thầm. Viết test chứng minh nó tạo ra PASS giả, rồi sửa.
@quiz
Q: Vì sao `page.evaluate(() => fs.readFileSync('a.txt'))` bị lỗi?
> Hàm chạy trong trình duyệt, nơi không có `fs`. Hãy đọc file ở Node rồi truyền nội dung vào qua tham số.
Q: Dùng `firePress()` để test nút Submit, PASS. Người dùng báo không bấm được. Vì sao?
* Nút bị lớp khác che, firePress bỏ qua điều đó
- Trình duyệt quá cũ
- Thiếu await
> Gọi sự kiện không kiểm tra khả năng tương tác. Đây là cái giá của sự ổn định.
@real
Lõi của một framework cho UI5 thường là một class bọc các thao tác này: chờ rảnh, tìm control theo label, chọn mục, đọc trạng thái. Toàn bộ page object đứng trên lớp đó, nên một lỗi im lặng ở đây ảnh hưởng tới mọi test.
@summary
- `evaluate` chạy ở trình duyệt, dữ liệu truyền qua tham số.
- Tìm control theo loại và label, không theo id tự sinh.
- Hành vi cần test: ưu tiên thao tác như người dùng.
@more
- [Playwright: Evaluating JavaScript](https://playwright.dev/docs/evaluating): thêm các cách truyền tham số và handle vào trang.
- [UI5: Use stable IDs](https://github.com/UI5/docs/blob/main/docs/03_Get-Started/use-stable-ids-79e910e.md): vì sao id tự sinh thay đổi, kèm ví dụ để bạn đưa cho dev xem.
- [UI5: Deprecated Core API](https://github.com/UI5/docs/blob/main/docs/04_Essentials/deprecated-core-api-798dd9a.md): thứ thay thế cho từng lời gọi `sap.ui.getCore()` cũ.

# L37 | Đọc một test từ đầu đến cuối | 6 giờ
@goal
- Lần theo một test qua mọi tầng của framework.
- Vẽ được đường đi của lời gọi.
- Đọc code lạ có phương pháp, không đọc từ dòng 1.
@theory
Không ai hiểu một framework bằng cách đọc lần lượt từng file. Hãy chọn **một test đơn giản** và đi theo nó.

**Phương pháp 5 lượt**
1. **Tên và kỳ vọng**: test này chứng minh điều gì?
2. **Đường chính**: nó gọi phương thức nào, theo thứ tự nào? Chưa vào chi tiết.
3. **Đi sâu**: dùng *Go to Definition* (F12) vào từng phương thức, ghi lại tầng của nó.
4. **Nguồn dữ liệu**: mỗi giá trị đến từ đâu? Config, scenario, hay sinh ra?
5. **Đường lỗi**: điều gì xảy ra khi không tìm thấy, hết giờ, sai kỳ vọng?

Phím tắt VS Code: `F12` tới định nghĩa, `Alt+←` quay lại, `Shift+F12` tìm nơi sử dụng, `Ctrl+P` mở file theo tên.

**Dùng AI để đọc code đúng cách**: tự viết giải thích trước, rồi nhờ AI *phản biện*. Nếu nhờ AI giải thích ngay, bạn chỉ có cảm giác là mình hiểu.
@code
Một ví dụ thu nhỏ: ở trang thanh toán, chọn nhận tại cửa hàng thì ô địa chỉ bị khoá.

```ts
// 1. data: mô tả kịch bản
export const scenarios = [
  { id: 'DL-01', title: 'nhận tại cửa hàng thì khoá địa chỉ', option: 'pickup', expected: 'locked' },
  { id: 'DL-03', title: 'giao nhanh thì không khoá địa chỉ', option: 'express', expected: 'open' },
] as const;
```

```ts
// 2. flow: các bước nghiệp vụ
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
// 3. spec: điều cần chứng minh
for (const s of scenarios) {
  test(`${s.id} ${s.title}`, async ({ app }) => {
    const flow = new DeliveryFlow(app.checkout);
    await app.checkout.open();
    expect(await flow.addressState(), 'trạng thái ban đầu').toBe('open');

    await flow.choose(s.option);
    await expect.poll(() => flow.addressState()).toBe(s.expected);
  });
}
```

Đường đi của lời gọi:

```text
spec DL-01
 ├─ fixture app           → đăng nhập sẵn, tạo page object
 ├─ CheckoutPage.open()   → điều hướng, chờ form sẵn sàng
 ├─ DeliveryFlow.choose()
 │   └─ CheckoutPage.selectDelivery()
 │       └─ lớp UI5: tìm control theo label → nhập → Enter → rời ô
 ├─ expect.poll(DeliveryFlow.addressState)
 │   └─ CheckoutPage.isEditable() → page.evaluate → control.getEditable()
 └─ teardown             → ảnh bằng chứng
```

**Bây giờ hãy đọc phản biện.** DL-03 mong đợi `open`, mà form cũng `open` ngay từ đầu. `expect.poll` PASS ngay lần đọc đầu tiên, có thể trước khi trang kịp xử lý. Test này chưa chứng minh được gì. Cần chờ giao diện ổn định **và** có positive control (L18).
@practice
[B] Với ví dụ trên, trả lời: chữ `'Address'` nên đặt ở đâu? Nếu label đổi tên, sửa mấy chỗ?
[I] Chọn test đơn giản nhất trong một framework thật. Vẽ sơ đồ đường đi đầy đủ, ghi tên file và tầng.
[A] Sửa DL-03 để nó thật sự chứng minh ô địa chỉ không bị khoá. Sau đó tìm trong framework thật một case có cùng điểm yếu.
?? Sau khi kiểm tra với `express`, chọn `pickup` trong cùng trang và xác nhận ô địa chỉ bị khoá.
@quiz
Q: Bước đầu tiên khi đọc một framework lạ?
- Đọc hết thư mục core
* Chọn một test đơn giản và đi theo nó
- Nhờ AI tóm tắt rồi dùng luôn
> Một đường đi trọn vẹn giúp bạn hiểu mọi tầng có mặt để làm gì.
Q: Khi nào `expect.poll(...).toBe('open')` cho PASS giả?
> Khi trạng thái ban đầu đã là `open`. Nó đúng ngay lập tức, trước khi hệ thống xử lý.
@real
Đây là kỹ năng giúp bạn kiểm soát code do AI viết: đi theo đường chạy, hỏi "giá trị này từ đâu tới", "nếu sai thì sao", và "PASS này chứng minh điều gì".
@summary
- Đi theo một test, không đọc theo file.
- Hỏi nguồn của từng giá trị và đường lỗi.
- Tự giải thích trước, nhờ phản biện sau.
@more
- [VS Code: Code navigation](https://code.visualstudio.com/docs/editing/editingevolved): Go to Definition, Peek và các cách khác để đi lại trong code.
- [VS Code: Debugging](https://code.visualstudio.com/docs/debugtest/debugging): dừng ở breakpoint và xem giá trị thật dọc đường đi.
- [Playwright: Fixtures](https://playwright.dev/docs/test-fixtures): thứ tự fixture được dựng lên và dọn đi.

# L38 | Phân loại lỗi và test không ổn định | 7 giờ
@goal
- Phân loại fail: sản phẩm, test, dữ liệu, môi trường.
- Tìm và sửa nguyên nhân flaky.
- Viết log và lỗi giúp người khác điều tra được.
@theory
Mỗi lần FAIL phải trả lời: **lỗi của ai?**

| Loại | Dấu hiệu | Hành động |
|---|---|---|
| Sản phẩm | Làm tay cũng sai | Tạo bug, giữ nguyên kỳ vọng đúng |
| Test | Làm tay thì đúng, script sai | Sửa script |
| Dữ liệu | Thiếu hoặc đã bị người khác đổi | Chuẩn bị lại, đánh BLOCKED |
| Môi trường | 503, hết phiên, đang deploy | Chạy lại khi ổn định |

**Không bao giờ đổi kỳ vọng để test xanh.** Bug đã biết thì giữ FAIL, gắn mã bug.

**Flaky**: cùng code, lúc PASS lúc FAIL. Nguyên nhân thường gặp:

| Nguyên nhân | Cách sửa |
|---|---|
| Chờ chưa đủ điều kiện | Chờ kết quả nghiệp vụ (L12) |
| Test phụ thuộc nhau | Tự chuẩn bị dữ liệu (L26) |
| Dữ liệu dùng chung bị đổi | Dữ liệu riêng (L30) |
| Cache của server | Biết thời gian cache, chờ dấu hiệu đã cập nhật |
| Thiếu `await` | ESLint (L41) |
| Phiên hết hạn giữa chừng | Kiểm tra phiên, đăng nhập lại ở setup |

**Retry** giúp phân biệt "luôn fail" với "lúc được lúc không". Nó không phải cách sửa. Playwright gắn nhãn **flaky** cho test fail lần đầu rồi pass khi retry, và mặc định lượt chạy vẫn được tính là thành công. Hãy đọc danh sách đó, hoặc thêm `--fail-on-flaky-tests` để không ai bỏ qua được.
@code
Quy trình phân loại:

```text
FAIL
 ├─ Nhiều test cùng lỗi? → tìm nguyên nhân chung trước (phiên, server)
 ├─ Mở trace tại bước lỗi
 ├─ Làm lại bằng tay, cùng dữ liệu
 │    ├─ Cũng sai → SẢN PHẨM → bug
 │    └─ Đúng     → chạy lại script 10 lần
 │                    ├─ luôn fail     → TEST (locator, logic)
 │                    └─ lúc có lúc không → FLAKY (chờ, dữ liệu, cache)
```

Đo độ ổn định:

```bash
npx playwright test -g "DL-03" --repeat-each=20 --workers=1
npx playwright test -g "DL-03" --repeat-each=20 --workers=4   # lộ ra xung đột dữ liệu
npx playwright test --shuffle   # thứ tự ngẫu nhiên: lộ ra test phụ thuộc nhau
```

Nếu chỉ fail khi có 4 worker, nghi ngờ dữ liệu dùng chung. `--shuffle` (từ Playwright 1.64) in ra một seed. Truyền lại seed đó, `--shuffle <seed>`, để chạy đúng thứ tự cũ.

Log có ích trả lời: đang làm gì, với dữ liệu nào.

```ts
import { test } from '@playwright/test';

export async function submitOrder(form: FormPage, order: Order): Promise<string> {
  return test.step(`Gửi đơn ${order.ref} (qty=${order.qty})`, async () => {
    const id = await form.submit();
    test.info().annotations.push({ type: 'order', description: id });
    return id;
  });
}
```

`test.step` và `annotations` hiện ngay trong báo cáo HTML, dễ tìm hơn `console.log`.

Đánh dấu bug đã biết:

```ts
test('tổng tiền làm tròn đúng', async ({ page }) => {
  test.fail(true, 'BUG-123: làm tròn sai khi có 3 số lẻ');
  // kỳ vọng ĐÚNG được giữ nguyên
});
```

`test.fail()` nghĩa là "tôi biết test này sẽ fail". Khi bug được sửa, Playwright báo *"expected to fail, but passed"*, nhắc bạn gỡ dòng này. Cân nhắc với đội của bạn: báo cáo sẽ hiện test này như **đã qua theo dự kiến**, nên vẫn cần theo dõi danh sách bug riêng. Nó cũng chấp nhận **mọi** bước kiểm tra bị fail, nên một bug mới trong cùng test sẽ bị che mất.

```ts bad
throw new Error('Not found');
```

```ts good
throw new Error(`Không thấy đơn ${id} trong hộp thư của quản lý sau 60s. Đang có: ${ids.join(', ') || '(trống)'}`);
```
@practice
[B] Phân loại 5 mô tả fail do mentor đưa, mỗi cái kèm một bằng chứng cần tìm thêm.
[I] Viết một test cố tình flaky (dữ liệu dùng chung giữa hai test), chứng minh bằng `--repeat-each` và nhiều worker, rồi sửa.
[A] Lấy báo cáo của một lượt chạy thật có nhiều FAIL. Nhóm theo nguyên nhân. Bao nhiêu FAIL thật sự là bug sản phẩm?
@quiz
Q: Test fail. Làm tay với cùng dữ liệu thì đúng. Script fail 20/20 lần. Đây là loại nào?
- Sản phẩm
* Test
- Flaky
> Luôn fail và làm tay đúng: lỗi nằm trong script. Kiểm tra cả việc script thao tác khác người dùng ở điểm nào.
Q: Bạn vừa đổi một cấu hình nhưng test vẫn thấy hành vi cũ. Trước khi tạo bug nên kiểm tra gì?
> Cache của server. Nhiều hệ thống giữ cấu hình cũ một thời gian. Xác nhận thời gian đó với dev, chờ qua rồi test lại.
@real
Người đọc báo cáo mất niềm tin rất nhanh. Vài test flaky bị bỏ qua mỗi ngày sẽ khiến cả đội bỏ qua luôn một bug thật.
@summary
- Phân loại trước khi sửa.
- Giữ kỳ vọng đúng, kể cả khi có bug đã biết.
- Lỗi tốt cho biết chờ gì và thấy gì.
@more
- [Playwright: Retries](https://playwright.dev/docs/test-retries): "flaky" nghĩa chính xác là gì, và khi nào nên retry muộn hơn thay vì ngay lập tức.
- [Playwright: Parallelism](https://playwright.dev/docs/test-parallel#avoiding-shared-state-in-parallel-tests): các cách loại bỏ trạng thái dùng chung giữa các test.
- [Playwright: Trace viewer](https://playwright.dev/docs/trace-viewer): xem từng thao tác của test bị fail, trước và sau.

# L39 | Verdict và báo cáo | 6 giờ
@goal
- Dùng `TestInfo`, annotation, attachment.
- Thiết kế hệ thống kết quả nhiều hơn PASS/FAIL.
- Viết reporter đơn giản.
@theory
PASS/FAIL không đủ cho QA. Một bộ kết quả trung thực hơn:

| Verdict | Nghĩa | Hiển thị trong Playwright |
|---|---|---|
| PASS | Đủ kỳ vọng, và hiệu ứng **quan sát được** | Passed |
| FAIL | Sai kỳ vọng | Failed |
| BLOCKED | Thiếu điều kiện để chạy | Skipped + lý do |
| INCONCLUSIVE | Chạy được nhưng không chứng minh được gì | Skipped + lý do |
| ERROR | Script hoặc môi trường lỗi | Failed |

Nguyên tắc:
1. **Không có bằng chứng thì không PASS.** Danh sách kết quả rỗng phải là ERROR.
2. Một test gồm nhiều case: ghi kết quả từng case, rồi lấy trạng thái xấu nhất.
3. Test bị crash vẫn phải có một dòng trong báo cáo. Case biến mất nguy hiểm hơn case FAIL.

**`TestInfo`** (`test.info()` hoặc tham số thứ hai của test) cho biết tên, trạng thái, thư mục output, và cho phép đính kèm bằng chứng.
@code
```ts run
type Verdict = 'ERROR' | 'FAIL' | 'BLOCKED' | 'INCONCLUSIVE' | 'PASS';
const ORDER: Verdict[] = ['ERROR', 'FAIL', 'BLOCKED', 'INCONCLUSIVE', 'PASS'];

function worst(list: Verdict[]): Verdict {
  if (list.length === 0) return 'ERROR';        // không có kết quả = không được PASS
  return ORDER.find((v) => list.includes(v))!;
}

function judge(before: string, after: string, expected: string): Verdict {
  if (after !== expected) return 'FAIL';
  return before === expected ? 'INCONCLUSIVE' : 'PASS';   // đã như vậy từ đầu?
}

console.log(worst([]));                          // => ERROR
console.log(worst(['PASS', 'BLOCKED']));         // => BLOCKED
console.log(judge('open', 'locked', 'locked'));  // => PASS
console.log(judge('locked', 'locked', 'locked')); // => INCONCLUSIVE
```

Nối với Playwright:

```ts
import { test, type TestInfo } from '@playwright/test';

export function recordVerdict(info: TestInfo, id: string, verdict: Verdict, detail = ''): void {
  info.annotations.push({ type: 'verdict', description: `${id} ${verdict} ${detail}` });
  if (verdict === 'BLOCKED' || verdict === 'INCONCLUSIVE') test.skip(true, `${verdict}: ${detail}`);
  if (verdict !== 'PASS') throw new Error(`${id} ${verdict}: ${detail}`);
}
```

Lưu bằng chứng:

```ts
await test.info().attach('trước khi gửi', {
  body: await page.screenshot(),
  contentType: 'image/png',
});
```

Reporter riêng, ghi một dòng JSON cho mỗi lần test chạy (mỗi lần retry thêm một dòng, nên hãy lấy dòng có `retry` lớn nhất):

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

Khai báo: `reporter: [['list'], ['./reporters/jsonl.ts']]`. File này chính là đầu vào cho *Result Analyzer* bạn đã viết ở Phase 1.

```ts bad
results.length && results.every((r) => r === 'PASS') ? 'PASS' : 'FAIL';
// BLOCKED bị gộp thành FAIL, báo cáo sai số bug
```

```ts good
worst(results);
```
@practice
[B] Đính kèm ảnh trước và sau một thao tác, mở báo cáo HTML để xem.
[I] Hoàn thiện `JsonlReporter` và chạy Result Analyzer trên kết quả thật của bạn.
[A] Thiết kế cách bảo đảm case bị crash vẫn có mặt trong báo cáo.
?? Auto fixture (L27): sau `use()`, kiểm tra đã có annotation `verdict` chưa.
@quiz
Q: Field đã bị khoá sẵn trước khi nhập dữ liệu. Sau khi nhập, field bị khoá đúng kỳ vọng. Verdict?
- PASS
* INCONCLUSIVE
- FAIL
> Không chứng minh được thao tác của bạn gây ra trạng thái đó.
Q: Báo cáo ghi 95 PASS / 5 FAIL, nhưng kế hoạch có 120 case. Câu hỏi đầu tiên?
> 20 case còn lại đâu? Chưa chạy, bị chặn hay bị crash đều phải hiện trong báo cáo.
@real
Chuẩn mực này đến từ tư duy QA, không phải từ Playwright. Đây là chỗ kinh nghiệm manual của bạn tạo ra giá trị mà một lập trình viên thuần tuý thường bỏ sót.
@summary
- Không có bằng chứng thì không PASS.
- Tách BLOCKED và INCONCLUSIVE khỏi FAIL.
- Mọi case trong kế hoạch phải có mặt trong báo cáo.
@more
- [Playwright: Reporters](https://playwright.dev/docs/test-reporters): các reporter có sẵn và cách chạy nhiều reporter cùng lúc.
- [Playwright: Reporter API](https://playwright.dev/docs/api/class-reporter): mọi sự kiện mà reporter của bạn có thể lắng nghe, theo thứ tự.
- [Playwright: TestInfo](https://playwright.dev/docs/api/class-testinfo): mọi điều một test biết về chính nó khi đang chạy.
- [Playwright: Annotations](https://playwright.dev/docs/test-annotations): skip, fail và annotation của riêng bạn.

# G5 | Mini-project và Gate 5 | Cuối tuần 22
@project
### Dự án: bảo trì một framework thật
Làm việc trên một nhánh học tập, trên môi trường test, **sau khi được đồng ý**.
1. Chọn **một** điểm yếu đã biết. Viết test chứng minh nó tồn tại, rồi sửa.
2. Thêm **một** case mới vào bộ data-driven có sẵn.
3. Viết nửa trang: nguyên nhân, cách sửa, rủi ro, cách kiểm chứng.
4. Nhờ một đồng nghiệp review.

**An toàn:** suite có thể bật/tắt cấu hình dùng chung. Đọc phần setup trước khi chạy, và báo cho người đang dùng môi trường đó.
@gate
Tự làm, không dùng AI.
- Đạt từ 80/100 trong **bài kiểm tra cuối chặng** (mục cuối của danh mục bài học): có viết code, đồng hồ và chấm điểm tự động.
- Phân loại đúng 5 lỗi: sản phẩm, test, dữ liệu, môi trường.
- Vẽ đường đi của một test thật từ spec tới trình duyệt, không nhìn tài liệu.
- Chỉ ra một PASS không có giá trị chứng minh, và cách sửa.

**Đạt khi:** bạn tự xử lý được lỗi của framework mà không cần chuyển ngay cho AI.
