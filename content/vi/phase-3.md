# L22 | Class và đối tượng | 5 giờ
@goal
- Viết class có constructor, thuộc tính và phương thức.
- Giải thích `this`, `private`, `readonly`.
- Tránh mất `this` khi truyền phương thức.
@theory
**Class là bản thiết kế, object là sản phẩm tạo ra từ nó.** `new LoginPage(page)` tạo một object giữ `page` bên trong, nên các phương thức không cần nhận `page` mỗi lần.

| Từ khoá | Nghĩa |
|---|---|
| `constructor` | Hàm chạy khi gọi `new` |
| `this` | Object đang được dùng |
| `private` | Chỉ dùng được trong class; phần bên trong có thể đổi tự do |
| `readonly` | Chỉ gán lúc khai báo hoặc trong constructor, sau đó không gán lại |
| `get` | Thuộc tính được tính khi đọc |
| `static` | Thuộc về class, không thuộc object nào |

**Parameter property**: `constructor(private readonly page: Page) {}` vừa nhận tham số vừa tạo thuộc tính. Đây là cách viết gọn của ba dòng.

**Khi nào dùng class?** Khi có *trạng thái chung* (như `page`) và *nhiều hành động* trên trạng thái đó. Nếu chỉ tính toán, một hàm thường là đủ.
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

- `private items`: bên ngoài không sửa trực tiếp được, chỉ qua `add`.
- `return this`: cho phép gọi nối tiếp.
- `cart.count` là getter, không có `()`.

Mất `this`:

```ts run
class Greeter {
  constructor(private readonly name: string) {}
  hi() { return `Chào ${this.name}`; }
}
const g = new Greeter('Lan');
const broken = g.hi;                      // tách phương thức ra khỏi object
try { broken(); } catch { console.log('mất this'); }   // => mất this
console.log((() => g.hi())());            // => Chào Lan
```

Khi truyền phương thức làm callback, hãy bọc: `until(() => page.status(), ...)`, không viết `until(page.status, ...)`.

Áp dụng cho Playwright:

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

Tạo locator trong constructor là an toàn, vì locator chỉ là mô tả (L16).

Nhưng đừng tạo ngay tại dòng khai báo:

```ts bad
export class CartPage {
  readonly badge = this.page.getByTestId('shopping-cart-badge');   // this.page vẫn đang là undefined
  constructor(private readonly page: Page) {}
}
```

Với `target` mới (ES2022 trở lên), giá trị viết ngay tại dòng khai báo được tính **trước khi** constructor lưu `page`. TypeScript sẽ cảnh báo. Playwright theo đúng quy tắc này từ bản 1.65, nên test dừng với lỗi `Cannot read properties of undefined`. Hãy khai báo trước, rồi gán trong constructor.
@practice
[B] Viết class `Timer` có `start()`, `stop()` và getter `elapsedMs`.
[I] Viết class `ResultCollector`: thêm kết quả, đếm theo trạng thái, và **không** cho bên ngoài sửa danh sách gốc.
?? Getter trả về bản sao `[...this.items]`.
[A] Chọn một class trong framework thật. Liệt kê: trạng thái nó giữ, phương thức public, phương thức private. Có phương thức nào không dùng `this` và nên là hàm thường?
@quiz
Q: `private` trong TypeScript có chặn truy cập lúc chạy không?
- Có
* Không, chỉ được kiểm tra khi viết code
> Nó là luật cho lập trình viên. JavaScript có `#field` nếu cần chặn thật khi chạy.
Q: Vì sao `setTimeout(cart.total, 100)` bị lỗi?
> Phương thức bị tách khỏi object. Bộ hẹn giờ gọi nó với `this` của riêng mình (trong Node.js là object timer), và object đó không có `items`. Viết `setTimeout(() => cart.total(), 100)`.
@real
Mọi page object, component, API client trong framework đều là class nhận `page` hoặc client ở constructor. Hiểu bài này là bạn đọc được phần khung của gần như toàn bộ dự án.
@summary
- Class = trạng thái chung + các hành động.
- Giấu chi tiết bằng `private`.
- Bọc phương thức bằng arrow function khi truyền đi.
@more
- [Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html): field, parameter property và mất this
- [this](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this): giá trị của this được quyết định thế nào
- [Private elements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/Private_elements): che giấu thật lúc chạy bằng dấu #
- [TypeScript in Playwright](https://playwright.dev/docs/test-typescript): class field theo tsconfig của bạn ra sao

# L23 | Page Object Model | 6 giờ
@goal
- Chỉ ra trong một dự án đâu là test, page object, dữ liệu.
- Thiết kế phương thức theo ý định của người dùng.
- Quyết định assertion nào nằm ở đâu.
@theory
**POM tách "kiểm tra cái gì" khỏi "thao tác thế nào".**

| Phần | Trả lời câu hỏi | Ví dụ |
|---|---|---|
| Test (spec) | Kiểm tra *cái gì*? | Người dùng bị khoá không đăng nhập được |
| Page object | *Làm thế nào* trên màn hình này? | Điền username, bấm Login |
| Data / model | *Dữ liệu* hình dạng ra sao? | `interface User { name; password }` |

Lợi ích chính: khi nút Login đổi tên, bạn sửa **một chỗ** thay vì 40 test.

**Quy tắc thiết kế**
1. Phương thức mang tên ý định: `login(user)`, không phải `clickButton3()`.
2. Test không chứa selector.
3. Phương thức đọc trả về **dữ liệu** hoặc **locator**, để test quyết định đúng sai.
4. Page object không chứa `if (môi trường === ...)` hay kỳ vọng nghiệp vụ.

**Assertion đặt ở đâu?**
- Kỳ vọng nghiệp vụ → trong test.
- Điều kiện "đã sẵn sàng" (trang đã mở xong) → trong page object, vì nó là một phần của thao tác.

**Khi nào không cần POM?** Một script dùng một lần, hoặc màn hình chỉ xuất hiện trong một test. Trừu tượng sớm cũng là chi phí.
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
    await expect(this.submit).toBeVisible();   // sẵn sàng để dùng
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

test('người dùng bị khoá không đăng nhập được', async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.login({ name: 'locked_out_user', password: 'secret_sauce' });

  await expect(login.error).toContainText('locked out');
  await expect(page).not.toHaveURL(/inventory/);
});
```

Để ý: `login()` **không** kiểm tra đăng nhập thành công. Nếu có, test phủ định này không dùng lại được nó.

```ts bad
class LoginPage {
  async loginAndCheckProductsAndAddBackpack() { /* ba việc, không dùng lại được */ }
  async isErrorCorrect() { return (await this.error.textContent()) === 'Epic sadface...'; }
}
```

```ts good
class LoginPage {
  readonly error: Locator;            // test tự kiểm tra nội dung
  async login(user: User) { /* một việc */ }
}
```
@practice
[B] Viết `InventoryPage` với: `addToCart(name)`, `sortBy(option)`, `cartCount`.
[I] Refactor 4 test ở Phase 2 sang POM. Các test phải PASS trước **và** sau, và không còn selector trong test.
?? Mỗi lần chuyển một test, chạy lại, rồi commit.
[A] Mở một spec thật. Tô ba màu: dòng nào là "cái gì", "thế nào", "dữ liệu". Có dòng nào đang nằm sai chỗ?
@quiz
Q: Đâu là page object, đâu là test, đâu là model: `LoginPage.ts`, `login.spec.ts`, `interface User`?
> `LoginPage.ts` là page object (thao tác), `login.spec.ts` là test (kiểm tra gì), `interface User` là model (hình dạng dữ liệu).
Q: Phương thức `login()` nên kết thúc bằng `expect(page).toHaveURL(/inventory/)`?
- Nên, để chắc chắn
* Không nên
> Nó khiến các case đăng nhập thất bại không dùng được. Có thể tạo thêm `loginSuccessfully()` nếu nhiều test cần.
@real
Một màn hình form lớn có thể khiến page object dài hàng trăm dòng. Đó là tín hiệu cần tách **component**, chủ đề của bài sau.
@summary
- Test nói "cái gì", page object lo "thế nào".
- Phương thức mang tên ý định, làm một việc.
- Kỳ vọng nghiệp vụ nằm trong test.
@more
- [Page object models](https://playwright.dev/docs/pom): thêm một ví dụ page object hoàn chỉnh
- [Best practices](https://playwright.dev/docs/best-practices): một test tốt nên kiểm tra điều gì

# L24 | Component và tái sử dụng | 5 giờ
@goal
- Tách phần giao diện lặp lại thành component.
- Giải thích composition và inheritance, và khi nào chọn cái nào.
@theory
Một hộp thoại tìm kiếm có thể xuất hiện ở 10 màn hình. Viết lại 10 lần là sai, mà nhét hết vào một `BasePage` khổng lồ cũng sai.

**Inheritance (kế thừa)**: `class OrderPage extends BasePage`. Nghĩa là "OrderPage **là một** BasePage".

**Composition (kết hợp)**: `OrderPage` **có một** `SearchDialog`.

| | Inheritance | Composition |
|---|---|---|
| Quan hệ | là một | có một |
| Thay đổi ở lớp cha | Ảnh hưởng mọi lớp con | Chỉ nơi dùng component |
| Dùng nhiều phần | Chỉ một lớp cha | Bao nhiêu cũng được |
| Hợp với | Các trang thật sự cùng khung | Dialog, bảng, thanh menu |

Mặc định chọn **composition**. Dùng kế thừa khi các lớp con thật sự cùng bản chất và lớp cha nhỏ, ổn định.

**Component nên nhận `root`** (locator bao ngoài). Mọi tìm kiếm nằm trong root, nên nhiều component giống nhau trên một trang không lẫn nhau.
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
    await expect(row, `phải có đúng một dòng "${key}"`).toHaveCount(1);
    await row.click();

    await this.root.getByRole('button', { name: 'Select', exact: true }).click();
    await expect(this.root).toBeHidden();      // chắc chắn đã đóng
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

- Tham số thứ hai của `expect` là lời giải thích, hiện trong báo cáo dù kiểm tra PASS hay FAIL.
- `toHaveCount(1)`: không chọn bừa khi có 0 hoặc 2 dòng.

Một cạm bẫy thật hay gặp:

```ts bad
async confirm() {
  const ok = this.root.getByRole('button', { name: 'OK' });
  if (await ok.count()) await ok.click();   // không có nút => im lặng bỏ qua
}
```

```ts good
async confirm() {
  await this.root.getByRole('button', { name: 'OK' }).click();  // thiếu nút => báo lỗi tại đây
  await expect(this.root).toBeHidden();
}
```
@practice
[B] Tách `CartIcon` (số lượng, mở giỏ hàng) thành component, dùng trong hai page object.
[I] Viết `ProductCard` nhận `root`. `InventoryPage.product(name)` trả về một `ProductCard`.
[A] So sánh hai dự án: một dùng `extends BasePage`, một dùng component. Viết nửa trang: thêm một màn hình mới ở mỗi bên cần làm gì?
@quiz
Q: 12 trang đều có thanh menu. Nên làm gì?
- Cho tất cả kế thừa MenuPage
* Tạo component Menu và đưa vào nơi cần
- Chép code menu vào từng trang
> Trang "có một" menu, không phải "là một" menu.
Q: `if (await btn.count()) await btn.click()` có vấn đề gì?
> Nó biến "thiếu nút" thành im lặng. Test tiếp tục trong trạng thái sai và fail ở nơi khác, hoặc PASS giả.
@real
Các dự án doanh nghiệp có những component lặp lại rất rõ: hộp thoại tìm giá trị, bảng thêm dòng, hộp thoại đính kèm. Viết tốt 4-5 component này là bao phủ phần lớn màn hình.
@summary
- "Có một" → composition. "Là một" → cân nhắc kế thừa.
- Component nhận `root` để giới hạn phạm vi.
- Thiếu phần tử bắt buộc thì phải báo lỗi.
@more
- [Locators](https://playwright.dev/docs/locators): tìm bên trong locator khác và lọc danh sách
- [Locator class](https://playwright.dev/docs/api/class-locator): mọi phương thức mà locator root có

# L25 | Flow và refactoring | 6 giờ
@goal
- Tách tầng flow cho các luồng đi qua nhiều trang.
- Refactor từng bước nhỏ mà không làm hỏng test.
- Nhận ra trùng lặp nào nên gộp, trùng lặp nào nên để.
@theory
Khi nhiều test cùng lặp "tạo đơn → gửi → duyệt", đó là một **flow**: luồng nghiệp vụ đi qua nhiều page object.

```text
Spec       → mô tả case, kiểm tra
  Flow     → tạo và gửi đơn (nhiều trang)
    Page   → thao tác trên một màn hình
      Component → một phần giao diện
```

**Quy tắc phụ thuộc: chỉ đi xuống.** Spec gọi flow, flow gọi page. Page không bao giờ gọi flow.

**Refactoring** là đổi cấu trúc mà **không đổi hành vi**:
1. Test đang xanh.
2. Đổi một thứ nhỏ.
3. Chạy lại.
4. Commit.
5. Lặp lại.

Không trộn refactor với sửa logic trong cùng một commit.

**Quy tắc ba lần**: lặp lần thứ ba hãy gộp. Hai đoạn giống nhau *tình cờ*, nhưng thay đổi vì lý do khác nhau, thì nên để riêng.
@code
```ts
export interface CheckoutInfo { firstName: string; lastName: string; zip: string }

export class CheckoutFlow {
  constructor(
    private readonly inventory: InventoryPage,
    private readonly cart: CartPage,
    private readonly checkout: CheckoutPage,
  ) {}

  /** Đi tới trang tổng kết, CHƯA bấm Finish. */
  async toOverview(products: string[], info: CheckoutInfo): Promise<void> {
    for (const name of products) await this.inventory.addToCart(name);
    await this.inventory.openCart();
    await this.cart.checkout();
    await this.checkout.fillInfo(info);
  }
}
```

Test giờ chỉ còn phần quan trọng:

```ts
test('tổng tiền bằng giá hàng cộng thuế', async ({ page }) => {
  // ...đăng nhập, tạo flow
  await flow.toOverview(['Sauce Labs Backpack'], { firstName: 'An', lastName: 'Le', zip: '70000' });
  const t = await checkout.totals();
  expect(t.total).toBeCloseTo(t.subtotal + t.tax, 2);
});
```

Dấu hiệu code cần refactor:

| Dấu hiệu | Cách xử lý |
|---|---|
| Chép dán khối 5 dòng ở 3 nơi | Tách hàm hoặc flow |
| Hàm có tham số `true, false, true` | Dùng object có tên |
| Hàm dài hơn một màn hình | Tách theo từng ý |
| Phải đọc phần thân mới hiểu tên hàm | Đổi tên |
| Cùng một kiểm tra nghiệp vụ lặp lại ở nhiều test | Viết matcher riêng |

```ts bad
await submit('order', true, false, true);
```

```ts good
await submit({ type: 'order', confirm: true, saveDraft: false, waitForApproval: true });
```

Matcher riêng cho phép bạn đặt tên nghiệp vụ cho một kiểm tra hay lặp lại. `fixtures/expect.ts`:

```ts
import { expect as base, type Locator } from '@playwright/test';

export const expect = base.extend({
  async toShowPrice(locator: Locator, amount: number, options?: { timeout?: number }) {
    const check = this.isNot ? base(locator).not : base(locator);
    try {
      await check.toHaveText(`$${amount.toFixed(2)}`, options);   // vẫn tự thử lại
      return { pass: !this.isNot, message: () => '' };
    } catch (error) {
      return { pass: this.isNot, message: () => (error as Error).message };
    }
  },
});
```

Test import `expect` từ file này và viết `await expect(price).toShowPrice(29.99)`. Matcher trả về `pass` và `message` để báo khi fail. `this.isNot` là true khi test dùng `.not`. Vì bên trong gọi `toHaveText`, nó vẫn tự thử lại và báo lỗi rõ ràng.
@practice
[B] Viết `CheckoutFlow` hoàn chỉnh với các page object của bạn.
[I] Refactor một test 40 dòng thành 10 dòng dễ đọc, với ít nhất 4 commit nhỏ, test luôn xanh sau mỗi commit.
[A] Vẽ sơ đồ phụ thuộc của một framework thật. Có mũi tên nào đi ngược không? Nếu có, hậu quả là gì?
@quiz
Q: Page object A gọi flow F, còn F lại dùng page object A. Vấn đề là gì?
> Phụ thuộc vòng tròn: khó hiểu, khó tách, có thể lỗi khi import. Page chỉ nên biết màn hình của nó.
Q: Trong lúc refactor bạn phát hiện một kỳ vọng sai. Làm gì?
- Sửa luôn trong cùng commit
* Ghi lại, xong refactor rồi sửa ở commit riêng
- Bỏ qua
> Trộn lẫn khiến người review không biết hành vi có đổi hay không.
@real
Với hệ thống có luồng duyệt, flow là nơi mô tả "khách gửi đơn, quản lý mở và duyệt". Spec chỉ còn lại kỳ vọng ở từng chặng.
@summary
- Phụ thuộc chỉ đi từ trên xuống.
- Refactor: bước nhỏ, luôn xanh, commit riêng.
- Gộp khi lặp lại vì cùng một lý do.
@more
- [Custom matchers](https://playwright.dev/docs/test-assertions#add-custom-matchers-using-expectextend): ví dụ dài hơn, có thông báo được định dạng
- [Page object models](https://playwright.dev/docs/pom): đưa các bước lặp lại ra khỏi test
- [Modules](https://www.typescriptlang.org/docs/handbook/2/modules.html): import và export giữa các file

# L26 | Hook và tính độc lập của test | 4 giờ
@goal
- Dùng đúng `beforeAll`, `beforeEach`, `afterEach`, `afterAll`.
- Nhận ra test phụ thuộc thứ tự.
- Thiết kế dọn dẹp chạy cả khi test fail.
@theory
| Hook | Chạy | Hợp với |
|---|---|---|
| `beforeAll` | Một lần cho mỗi worker | Chuẩn bị tốn thời gian, chỉ đọc |
| `beforeEach` | Trước mỗi test | Mở trang, trạng thái sạch |
| `afterEach` | Sau mỗi test, kể cả khi fail | Dọn dữ liệu của test đó |
| `afterAll` | Khi worker kết thúc nhóm | Khôi phục cấu hình chung |

**Điểm dễ sai:** `beforeAll` chạy *một lần cho mỗi worker*, không phải một lần cho cả lượt chạy. Khi worker được tạo lại sau một test fail, hoặc khi chế độ song song chia các test của một file cho nhiều worker, nó sẽ **chạy lại**. Vì vậy code trong đó phải chạy nhiều lần vẫn đúng (*idempotent*): "bảo đảm khuyến mãi đang bật", không phải "bật/tắt khuyến mãi".

**`beforeAll` không có fixture `page`**, vì `page` thuộc về từng test. Nó có `browser`.

**Test độc lập** nghĩa là: chạy một mình được, chạy theo thứ tự nào cũng được, chạy lại được.
@code
```ts
test.describe('Giỏ hàng', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login(users.standard);
  });

  test('thêm một sản phẩm', async ({ page }) => { /* ... */ });
  test('xoá sản phẩm', async ({ page }) => { /* tự thêm trước rồi xoá */ });
});
```

Bật cấu hình chung và khôi phục:

```ts
let wasEnabled: boolean | undefined;

test.beforeAll(async () => {
  wasEnabled = await settings.isEnabled('discount');
  await settings.setEnabled('discount', true);     // gọi nhiều lần vẫn đúng
});

test.afterAll(async () => {
  if (wasEnabled !== undefined) await settings.setEnabled('discount', wasEnabled);
});
```

`wasEnabled !== undefined` xử lý trường hợp `beforeAll` lỗi trước khi đọc được giá trị cũ. Nhưng hãy để ý một lỗ hổng: nếu worker bị dừng đột ngột, `afterAll` không chạy. Lượt sau sẽ đọc được giá trị đã bị đổi. Với cấu hình quan trọng, hãy khai rõ giá trị chuẩn trong config thay vì "nhớ giá trị cũ".

```ts bad
let orderId: string;
test('tạo đơn', async () => { orderId = await create(); });
test('duyệt đơn', async () => { await approve(orderId); });   // chạy riêng là hỏng
```

```ts good
test('duyệt đơn', async () => {
  const orderId = await api.createOrder();   // tự chuẩn bị dữ liệu
  await approve(orderId);
});
```

Nếu thật sự là một luồng dài, hãy viết một test và chia bằng `test.step`:

```ts
test('tạo và duyệt đơn', async ({ page }) => {
  const id = await test.step('tạo đơn', () => createOrder(page));
  await test.step('duyệt đơn', () => approveOrder(page, id));
});
```

Bạn cũng sẽ gặp **serial mode**, cách báo cho Playwright rằng các test này đi liền nhau:

```ts bad
test.describe('thanh toán', () => {
  test.describe.configure({ mode: 'serial' });
  test('điền địa chỉ', async () => { /* ... */ });
  test('trả tiền', async () => { /* cần địa chỉ từ test phía trên */ });
});
```

Nó không xoá bỏ sự phụ thuộc, chỉ thừa nhận sự phụ thuộc đó. Khi một test fail, mọi test phía sau bị bỏ qua, nên lượt chạy cho bạn ít thông tin hơn. Mỗi lần thử lại phải chạy lại cả nhóm. Các test độc lập, hoặc một test chia bước, gần như luôn tốt hơn.
@practice
[B] Chuyển phần đăng nhập lặp lại sang `beforeEach`.
[I] In một dòng log trong cả 4 hook. Cho một test ở giữa fail và giải thích vì sao `beforeAll` chạy thêm lần nữa.
[A] Một suite bật một khuyến mãi trong `beforeAll` và không khôi phục. Liệt kê 3 hậu quả cho người dùng chung môi trường, và đề xuất cách xử lý.
@quiz
Q: Suite có 10 test, test số 4 fail. `beforeAll` có thể chạy mấy lần với 1 worker?
- Luôn 1 lần
* 2 lần
- 10 lần
> Worker bị thay sau khi test fail, nên `beforeAll` chạy lại cho các test còn lại.
Q: Làm sao phát hiện nhanh test phụ thuộc thứ tự?
> Chạy riêng từng test bằng `-g`, hoặc chạy theo thứ tự ngẫu nhiên: `npx playwright test --shuffle --fully-parallel` (từ bản 1.64). Thiếu `--fully-parallel` thì chỉ thứ tự các file bị xáo trộn. Lượt chạy in ra một số seed; truyền lại số đó, `--shuffle <seed>`, để lặp lại đúng thứ tự cũ.
@real
Trên môi trường dùng chung, suite nên **kiểm tra điều kiện bằng thao tác chỉ đọc trước**. Nếu thiếu, nó dừng với thông báo rõ ràng, trước khi sửa bất cứ thứ gì.
@summary
- `beforeAll` có thể chạy nhiều lần: hãy viết idempotent.
- Mỗi test tự chuẩn bị dữ liệu của nó.
- Đã đổi cấu hình chung thì phải có kế hoạch khôi phục.
@more
- [Retries](https://playwright.dev/docs/test-retries): khi nào worker khởi động lại, và serial mode
- [Parallelism](https://playwright.dev/docs/test-parallel): giữ test độc lập khi chạy cùng lúc
- [Test class](https://playwright.dev/docs/api/class-test): chi tiết về hook, step và configure

# L27 | Fixture | 6 giờ
@goal
- Viết fixture bằng `test.extend`.
- Giải thích phần trước và sau `use()`.
- Dùng option fixture và auto fixture.
@theory
`{ page }` trong test chính là fixture có sẵn. **Fixture = chuẩn bị + giao cho test + dọn dẹp**, gói ở một chỗ.

So với `beforeEach`:
- Chỉ chạy khi test **yêu cầu** nó.
- Fixture này dùng được fixture khác.
- Chuẩn bị và dọn dẹp nằm cạnh nhau, khó quên.

```text
chuẩn bị  →  await use(giáTrị)  →  test chạy  →  dọn dẹp
```

Mọi dòng sau `use()` là teardown, và **vẫn chạy khi test fail**.

| Loại | Cách khai | Dùng cho |
|---|---|---|
| Thường | `app: async ({ page }, use) => {...}` | Page object, dữ liệu |
| Option | `role: ['user', { option: true }]` | Giá trị mà config hoặc test có thể đổi |
| Auto | `[fn, { auto: true }]` | Việc luôn chạy: log, thu bằng chứng |
| Worker | `[fn, { scope: 'worker' }]` | Tài nguyên đắt, dùng chung một worker |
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
    await use(inventory);                    // test chạy ở đây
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

Dùng trong test: chỉ còn nội dung chính.

```ts
import { test, expect } from '../fixtures/test';

test('thêm vào giỏ', async ({ inventory }) => {
  await inventory.addToCart('Sauce Labs Backpack');
  await expect(inventory.cartBadge).toHaveText('1');
});

test.describe('người dùng khác', () => {
  test.use({ userName: 'problem_user' });      // đổi option cho cả nhóm
  test('vẫn thấy sản phẩm', async ({ inventory }) => { /* ... */ });
});
```

Fixture dạng "nhà máy" khi test cần nhiều phiên:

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

Vòng lặp cuối có một điểm yếu. Bạn sẽ tìm và sửa nó trong bài tập.

Fixture cũng là chỗ tốt để đặt công cụ dùng chung, ví dụ quét accessibility (khả năng tiếp cận) bằng axe. Cài bằng `npm install -D @axe-core/playwright`, rồi thêm một fixture kiểu `() => AxeBuilder`:

```ts
makeAxe: async ({ page }, use) => {
  await use(() => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']));
},
```

```ts
test('trang đăng nhập không có lỗi accessibility mà máy phát hiện được', async ({ page, makeAxe }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();   // axe chỉ quét những gì đang có
  const { violations } = await makeAxe().analyze();
  expect(violations).toEqual([]);
});
```

Công cụ chỉ tìm được một phần vấn đề, như ô nhập thiếu nhãn hoặc độ tương phản thấp. Vẫn cần kiểm tra thủ công bằng bàn phím và trình đọc màn hình.
@practice
[B] Viết fixture `loginPage` đã mở sẵn trang đăng nhập.
[I] Viết fixture `cartWithItems`, nhận số sản phẩm qua option và xoá giỏ hàng khi dọn dẹp.
[A] Trong `openAs`, nếu `close()` đầu tiên lỗi thì các context sau có được đóng không? Viết test chứng minh, rồi sửa để vừa đóng hết, vừa không giấu lỗi.
?? `Promise.allSettled` (L11), sau đó kiểm tra `status === 'rejected'`.
@quiz
Q: Code sau `await use(...)` chạy khi nào?
- Chỉ khi test PASS
* Sau test, dù PASS hay FAIL
- Trước test
> Đó là teardown. Đây là lý do fixture an toàn hơn việc viết dọn dẹp ở cuối test.
Q: Khai fixture `admin` nhưng test không yêu cầu nó. Nó có chạy không?
- Có
* Không, trừ khi là auto
> Fixture chạy theo nhu cầu, nên không tốn thời gian vô ích.
@real
Nhờ fixture `app`, một test thật có thể bắt đầu ngay ở bước nghiệp vụ: đã đăng nhập, đúng role, đủ page object. Nếu thiếu phiên đăng nhập, fixture báo rõ "hãy chạy lại bước đăng nhập" thay vì fail khó hiểu.
@summary
- Chuẩn bị và dọn dẹp đặt cạnh nhau.
- Option để cấu hình, auto để luôn chạy.
- Teardown phải chịu được lỗi.
@more
- [Fixtures](https://playwright.dev/docs/test-fixtures): option, worker scope và thứ tự chạy
- [Accessibility testing](https://playwright.dev/docs/accessibility-testing): giới hạn vùng quét và xử lý lỗi đã biết

# L28 | Cấu hình môi trường và secret | 4 giờ
@goal
- Chạy cùng bộ test trên nhiều môi trường mà không sửa code.
- Phân biệt cấu hình và secret.
- Kiểm tra cấu hình sớm, báo lỗi dễ hiểu.
@theory
| Loại | Ví dụ | Để ở đâu |
|---|---|---|
| Giá trị chung | Tên trường, timeout | File mặc định trong Git |
| Khác nhau theo môi trường | Cửa hàng, mã dữ liệu | File riêng theo môi trường, trong Git |
| Secret | Mật khẩu, token | **Biến môi trường**, không bao giờ vào Git |

**Biến môi trường** là giá trị hệ điều hành đưa cho chương trình, đọc bằng `process.env.TÊN`. Nó luôn là `string | undefined`.

**`.env`** là file tiện dụng ở máy cá nhân, phải nằm trong `.gitignore`. Trong Git chỉ có `.env.example` với giá trị trống.

**Fail fast**: thiếu cấu hình thì dừng ngay đầu, nói rõ thiếu gì và sửa ở đâu. Đừng để 50 test cùng fail với lỗi "undefined".

**Secret còn lộ qua đường nào?** Log, ảnh chụp màn hình, **trace** (ghi lại cả giá trị điền vào ô), báo cáo HTML, và chat. Hãy tắt trace ở bước đăng nhập. Như vậy vẫn chưa đủ: báo cáo HTML đặt tên bước là `Fill "..."` kèm giá trị thật. Vì vậy chỉ dùng tài khoản test, và giới hạn người mở được báo cáo.
@code
`.env.example`

```text
BASE_URL=
TEST_ENV=dev
APP_USER=
# Không ghi mật khẩu vào file. Truyền khi chạy: APP_PASSWORD
```

`config/env.ts`

```ts
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });   // quiet: không in thêm dòng log về file đã nạp

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Thiếu biến môi trường ${name}. Xem .env.example.`);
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
    ...readIfExists(path.join(dir, 'envs', `${name}.json`)),   // ghi đè mặc định
  };
  for (const key of ['store', 'customer'] as const) {
    if (!data[key]) throw new Error(`config/envs/${name}.json thiếu "${key}"`);
  }
  return { name, baseUrl: required('BASE_URL').replace(/\/+$/, ''), data: data as EnvData };
}

export const password = () => required('APP_PASSWORD');   // chỉ đọc khi cần
```

`dotenv` không ghi đè biến đã có sẵn, nên giá trị bạn truyền trên dòng lệnh hoặc trong CI được ưu tiên hơn file. Node.js cũng có sẵn `process.loadEnvFile()`, nhưng hàm này báo lỗi khi không có file `.env`.

Truyền secret khi chạy:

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
[B] Đưa `baseURL` và user ra biến môi trường. Xoá mọi giá trị viết cứng trong test.
[I] Tạo hai file môi trường, chứng minh cùng bộ test chạy với cả hai chỉ bằng cách đổi `TEST_ENV`.
[A] Thêm trường không bắt buộc `optionalReport`. Khi thiếu, các case liên quan phải báo **BLOCKED kèm lý do**, không PASS và không FAIL.
?? `test.skip(!data.optionalReport, 'BLOCKED: ...')`.
@quiz
Q: `process.env.RETRIES` được đặt là `0`. Vì sao `if (process.env.RETRIES)` vẫn đúng?
> Vì đó là chuỗi `'0'`, một chuỗi không rỗng nên truthy. Phải đổi sang số trước.
Q: Nơi nào an toàn để lưu mật khẩu cho CI?
- File config trong Git
* Biến secret của hệ thống CI
- Comment trong code
> CI che giá trị trong log và giới hạn người xem.
@real
Một người mới lấy dự án về chỉ nên làm 3 việc: cài đặt, điền thông tin môi trường, chạy. Nếu họ phải sửa code để chạy, phần cấu hình chưa xong.
@summary
- Mặc định + ghi đè theo môi trường.
- Secret chỉ đến từ biến môi trường.
- Kiểm tra sớm, thông báo chỉ rõ cách sửa.
@more
- [Passing environment variables](https://playwright.dev/docs/test-parameterize#passing-environment-variables): dùng file .env với Playwright
- [Environment variables](https://nodejs.org/api/environment_variables.html): Node.js đọc biến môi trường và file .env thế nào

# L29 | Đăng nhập và nhiều vai trò | 5 giờ
@goal
- Đăng nhập một lần và dùng lại phiên bằng `storageState`.
- Cấu hình setup project.
- Viết test có hai người dùng cùng lúc.
@theory
Đăng nhập trước mỗi test vừa chậm vừa tạo thêm chỗ có thể fail. Sau khi đăng nhập, trình duyệt giữ **cookie** và **localStorage**. Playwright lưu chúng ra file và nạp lại cho context mới: đó là `storageState`.

```text
setup project: đăng nhập → lưu .auth/user.json
        ↓ dependencies
test project: context mới + nạp .auth/user.json → đã đăng nhập
```

**Cần biết:**
- File này tương đương một chìa khoá: đặt trong `.gitignore`.
- Phiên **hết hạn**. Cần kiểm tra và báo rõ.
- `sessionStorage` không được lưu. IndexedDB chỉ được lưu khi bạn yêu cầu: `storageState({ path, indexedDB: true })`. Một số hệ thống đăng nhập giữ token ở đó.
- Context bạn tự mở bằng `browser.newContext()` cũng nhận `storageState` từ config. Muốn có người dùng chưa đăng nhập, hãy truyền trạng thái rỗng.
- UI mode mặc định không chạy setup project. Khi phiên hết hạn, hãy bật bộ lọc `setup` và tự chạy nó.
- Vẫn phải có test riêng cho chính chức năng đăng nhập.

**Nhiều vai trò**: mỗi vai trò một file, mỗi người một context.
@code
`playwright.config.ts`

```ts
projects: [
  {
    name: 'setup',
    testMatch: /auth\.setup\.ts/,
    use: { trace: 'off', screenshot: 'off' },     // không ghi lại mật khẩu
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
  setup(`đăng nhập ${role}`, async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login({ name, password: 'secret_sauce' });
    await expect(page).toHaveURL(/inventory/);       // chắc chắn đã đăng nhập
    await page.context().storageState({ path: `.auth/${role}.json` });
  });
}
```

Nếu bỏ dòng `expect`, bạn có thể lưu một phiên **chưa đăng nhập**, rồi mọi test sau fail khó hiểu.

Hai người dùng trong một test:

```ts
test('đơn gửi đi hiện ra ở người duyệt', async ({ browser }) => {
  test.setTimeout(120_000);   // phải dài hơn lần chờ 60 giây bên dưới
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

Test cần trạng thái chưa đăng nhập:

```ts
test.use({ storageState: { cookies: [], origins: [] } });
```
@practice
[B] Chuyển dự án của bạn sang `storageState`. Đo thời gian trước và sau.
[I] Viết fixture kiểm tra phiên còn sống. Nếu hết hạn, báo: "Chạy lại: npx playwright test --project=setup".
[A] Hệ thống thật trả về mã 401, 403 hoặc 500. Mã nào nghĩa là "chưa đăng nhập", mã nào không? Viết hàm `isLoggedIn` phân biệt đúng.
?? 403 nghĩa là đã biết bạn là ai nhưng bạn không có quyền.
@quiz
Q: Toàn bộ 50 test fail ở bước đầu, đều đang ở trang đăng nhập. Kiểm tra gì trước?
- Từng locator
* Phiên trong storageState còn hạn không
- Tốc độ mạng
> Cùng một triệu chứng ở mọi test thường có một nguyên nhân chung.
Q: Vì sao tắt trace ở setup project?
> Trace lưu giá trị đã điền, gồm cả mật khẩu, ở dạng đọc được. Báo cáo HTML vẫn có thể hiện chúng trong tên bước, nên cũng phải bảo vệ báo cáo (L28).
@real
Với hệ thống đăng nhập qua SSO, trang đăng nhập nằm ở tên miền khác và có thể có nhiều kiểu giao diện. Page object đăng nhập phải nhận diện đúng kiểu đang hiện ra rồi mới thao tác.
@summary
- Đăng nhập một lần, dùng lại nhiều lần.
- Xác nhận đã đăng nhập trước khi lưu.
- Mỗi vai trò một context.
@more
- [Authentication](https://playwright.dev/docs/auth): mọi cách dùng lại phiên đăng nhập
- [Project dependencies](https://playwright.dev/docs/test-projects#dependencies): setup project chạy trước như thế nào
- [403 Forbidden](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403): khác với mã 401 ở điểm nào

# L30 | Dữ liệu test và data-driven | 4 giờ
@goal
- Sinh nhiều test từ một bảng dữ liệu.
- Viết builder và dữ liệu không trùng.
- Chọn chiến lược chuẩn bị và dọn dữ liệu.
@theory
**Data-driven**: cùng các bước, khác dữ liệu → viết một lần, chạy nhiều lần. Dữ liệu nên đọc được như bảng test case.

**Khi nào không gộp?** Khi các bước khác nhau. Một test đầy `if (data.type === ...)` khó hiểu hơn hai test rõ ràng.

| Chiến lược | Ưu | Nhược |
|---|---|---|
| Tạo mới mỗi lần | Độc lập | Chậm, sinh nhiều rác |
| Dùng dữ liệu có sẵn | Nhanh | Người khác có thể sửa mất |
| Tạo bằng API, xoá sau | Cân bằng | Cần API |

**Builder**: hàm tạo dữ liệu hợp lệ mặc định; test chỉ ghi đè phần nó quan tâm. Người đọc thấy ngay điều gì quan trọng.

**Dữ liệu không trùng**: thêm hậu tố riêng để hai lần chạy, hoặc hai người, không đụng nhau.
@code
```ts
interface LoginCase { id: string; user: string; password: string; error: RegExp }

const cases: LoginCase[] = [
  { id: 'LG-02', user: 'locked_out_user', password: 'secret_sauce', error: /locked out/ },
  { id: 'LG-03', user: 'standard_user', password: 'sai', error: /do not match/ },
  { id: 'LG-04', user: '', password: 'secret_sauce', error: /Username is required/ },
];

for (const c of cases) {
  test(`${c.id} đăng nhập thất bại: ${c.error.source}`, async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login({ name: c.user, password: c.password });
    await expect(login.error).toHaveText(c.error);
  });
}
```

- Vòng lặp nằm **ngoài** `test()`: ba test riêng, tên riêng, fail riêng. Nếu đặt vòng lặp *bên trong* một test, lỗi đầu tiên sẽ chặn các case còn lại.
- Tên test có id, nên truy ngược được về manual case.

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

`anOrder({ qty: 0 })` nói rõ: test này quan tâm tới số lượng bằng 0.

Vì sao dùng giá trị ngẫu nhiên mà không dùng bộ đếm hay thời gian? Mỗi worker là một tiến trình riêng với bộ đếm riêng, và hai worker có thể cùng xin mã trong một mili giây.

Kịch bản có nhiều bước, mô tả bằng dữ liệu:

```ts
type Op = { choose: string } | { check: 'locked' | 'open' };

const scenarios: { id: string; ops: Op[] }[] = [
  { id: 'DL-01', ops: [{ check: 'open' }, { choose: 'pickup' }, { check: 'locked' }] },
  { id: 'DL-02', ops: [{ choose: 'pickup' }, { check: 'locked' }, { choose: 'express' }, { check: 'open' }] },
];
```

Ở đây, chọn nhận tại cửa hàng (`pickup`) thì ô địa chỉ bị khoá. DL-01 có `check: 'open'` trước khi thao tác. Nhờ vậy ta chứng minh được chính thao tác đó làm trạng thái thay đổi.
@practice
[B] Chuyển các case đăng nhập thất bại thành data-driven.
[I] Viết builder cho thông tin checkout. Dùng nó cho 3 case thiếu từng trường bắt buộc.
[A] Lấy 8 manual case thật có các bước gần giống nhau. Gộp thành một bảng dữ liệu. Case nào không nên gộp, vì sao?
@quiz
Q: Vòng lặp case nên đặt ở đâu?
* Ngoài test(), mỗi case một test
- Trong một test duy nhất
> Mỗi case có kết quả, tên và bằng chứng riêng.
Q: Hai người chạy cùng suite và cùng tạo mã `TEST01`. Điều gì xảy ra, sửa thế nào?
> Người chạy sau có thể bị lỗi trùng hoặc sửa nhầm dữ liệu của người trước. Dùng giá trị duy nhất cho mỗi lần chạy.
@real
Trước khi chạy, suite nên xác minh dữ liệu nền có tồn tại: cửa hàng, khách hàng, sản phẩm. Thiếu thì BLOCKED với lý do, không phải FAIL.
@summary
- Một bảng dữ liệu, nhiều test độc lập.
- Builder làm nổi bật điều quan trọng.
- Dữ liệu duy nhất và có kế hoạch dọn.
@more
- [Parameterize tests](https://playwright.dev/docs/test-parameterize): sinh test từ bảng hoặc file CSV
- [Utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html): Partial và các kiểu tương tự cho builder
- [crypto.randomUUID](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID): tạo giá trị duy nhất

# G3 | Mini-project và Gate 3 | Cuối tuần 14 và tuần 16
@project
### Dự án 1: chuyển bộ test cửa hàng sang POM
1. Ít nhất 4 page object và 2 component.
2. Không có selector trong file spec.
3. Cùng 12 test, vẫn PASS, lịch sử commit cho thấy từng bước.

### Dự án 2: bộ test mang đi được
1. Hai cấu hình môi trường, đổi bằng `TEST_ENV`.
2. Hai người dùng, dùng `storageState`.
3. Ít nhất 6 case data-driven.
4. Fixture `app` giúp test bắt đầu ngay ở bước nghiệp vụ.
5. README 5 bước: người khác lấy về chạy được mà không hỏi bạn.
@gate
Tự làm, không dùng AI.
- Đạt từ 80/100 trong **bài kiểm tra cuối chặng** (mục cuối của danh mục bài học): có viết code, đồng hồ và chấm điểm tự động.
- Nhận ảnh một màn hình lạ, vẽ các page object và component, bảo vệ từng ranh giới.
- Thêm một vai trò và một môi trường mới mà **không sửa test nào**.
- Giải thích một fixture thật: chuẩn bị gì, giao gì, dọn gì, hỏng ở đâu.

**Đạt khi:** người khác có thể thêm test vào dự án của bạn mà không cần bạn ngồi cạnh.
