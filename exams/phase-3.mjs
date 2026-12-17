// Exam of phase 3. The format is described in README.md ("Exams").
export default {
  minutes: 100,
  questions: [
    {
      lesson: 'L22',
      text: {
        vi: '`const { total } = cart; total();` báo lỗi `this` là undefined. Vì sao?',
        en: '`const { total } = cart; total();` fails because `this` is undefined. Why?',
      },
      options: [
        {
          vi: 'Phương thức bị tách khỏi object nên mất `this`',
          en: 'The method is detached from its object and loses `this`',
        },
        { vi: 'Class chưa có constructor', en: 'The class has no constructor' },
        { vi: 'Thiếu `await`', en: 'An `await` is missing' },
      ],
      answer: 0,
      why: {
        vi: '`this` được quyết định lúc gọi. Gọi `cart.total()` hoặc dùng arrow function.',
        en: '`this` is decided at the time of the call. Call `cart.total()` or use an arrow function.',
      },
    },
    {
      lesson: 'L23',
      text: { vi: 'Điều gì không nên nằm trong page object?', en: 'What should not be in a page object?' },
      options: [
        { vi: 'Locator của màn hình', en: 'The locators of the screen' },
        { vi: 'Hành động như `addToCart(name)`', en: 'Actions such as `addToCart(name)`' },
        {
          vi: 'Kỳ vọng nghiệp vụ riêng của một test case',
          en: 'A business expectation that belongs to one test case',
        },
      ],
      answer: 2,
      why: {
        vi: 'Page object trả lời "làm thế nào", test trả lời "đúng là gì". Trộn lại thì page không dùng lại được.',
        en: 'The page object answers "how", the test answers "what is right". If you mix them, the page cannot be reused.',
      },
    },
    {
      lesson: 'L24',
      text: {
        vi: 'Bảng dòng hàng xuất hiện trên 4 màn hình. Nên làm gì?',
        en: 'The order line table appears on 4 screens. What should you do?',
      },
      options: [
        { vi: 'Copy locator vào 4 page object', en: 'Copy the locators into 4 page objects' },
        {
          vi: 'Viết một component nhận locator gốc, bốn page dùng chung',
          en: 'Write one component that takes a root locator and use it in all four pages',
        },
        { vi: 'Cho 4 page kế thừa từ một page thứ năm', en: 'Let the 4 pages inherit from a fifth page' },
      ],
      answer: 1,
      why: {
        vi: 'Ghép component linh hoạt hơn kế thừa, và sửa một chỗ là đủ.',
        en: 'Composition is more flexible than inheritance, and one change in one place is enough.',
      },
    },
    {
      lesson: 'L25',
      text: {
        vi: 'Refactor đúng nghĩa là gì?',
        en: 'What does refactoring mean?',
      },
      options: [
        {
          vi: 'Đổi cấu trúc code, giữ nguyên hành vi',
          en: 'Change the structure of the code and keep its behaviour',
        },
        { vi: 'Thêm tính năng và dọn code cùng lúc', en: 'Add features and clean up at the same time' },
        { vi: 'Viết lại từ đầu', en: 'Write it again from the start' },
      ],
      answer: 0,
      why: {
        vi: 'Test phải xanh trước và sau. Trộn với tính năng mới thì không biết thay đổi nào gây lỗi.',
        en: 'The tests must be green before and after. Mixed with new features, you cannot tell which change broke something.',
      },
    },
    {
      lesson: 'L26',
      text: {
        vi: 'Test B chỉ pass khi test A chạy trước. Cách sửa đúng?',
        en: 'Test B passes only when test A runs first. What is the right fix?',
      },
      options: [
        { vi: 'Đặt tên file để A luôn chạy trước', en: 'Name the files so that A always runs first' },
        { vi: 'Để B tự chuẩn bị dữ liệu nó cần', en: 'Let B prepare the data it needs' },
        { vi: 'Chạy với 1 worker', en: 'Run with 1 worker' },
      ],
      answer: 1,
      why: {
        vi: 'Test độc lập chạy được một mình, theo mọi thứ tự và song song.',
        en: 'An independent test runs alone, in any order and in parallel.',
      },
    },
    {
      lesson: 'L27',
      text: {
        vi: 'Test fail ở giữa chừng. Phần code sau `await use(value)` trong fixture có chạy không?',
        en: 'A test fails halfway. Does the code after `await use(value)` in a fixture still run?',
      },
      options: [
        { vi: 'Có', en: 'Yes' },
        { vi: 'Không', en: 'No' },
        { vi: 'Chỉ khi bật retries', en: 'Only when retries are on' },
      ],
      answer: 0,
      why: {
        vi: 'Đó là lý do nên dọn dữ liệu trong fixture thay vì ở cuối test.',
        en: 'That is why clean-up belongs in a fixture and not at the end of the test.',
      },
    },
    {
      lesson: 'L28',
      text: {
        vi: 'Mật khẩu môi trường test nên để ở đâu?',
        en: 'Where should the password of the test environment be?',
      },
      options: [
        { vi: 'Trong `playwright.config.ts`', en: 'In `playwright.config.ts`' },
        {
          vi: 'Trong biến môi trường, file `.env` nằm trong `.gitignore`',
          en: 'In an environment variable, with `.env` listed in `.gitignore`',
        },
        { vi: 'Trong README để cả nhóm dùng', en: 'In the README for the whole team' },
      ],
      answer: 1,
      why: {
        vi: 'Đã commit thì mật khẩu nằm trong lịch sử Git mãi. Khi lỡ commit, việc đầu tiên là đổi mật khẩu.',
        en: 'Once committed, the password stays in the Git history. If it happens, the first step is to change the password.',
      },
    },
    {
      lesson: 'L29',
      text: {
        vi: '`storageState` giúp gì?',
        en: 'What does `storageState` do for you?',
      },
      options: [
        { vi: 'Lưu kết quả test', en: 'It saves the test results' },
        {
          vi: 'Lưu cookie và localStorage để test sau không phải đăng nhập lại',
          en: 'It saves cookies and localStorage so later tests need no new login',
        },
        { vi: 'Giữ một trang mở cho mọi test', en: 'It keeps one page open for all tests' },
      ],
      answer: 1,
      why: {
        vi: 'Mỗi test vẫn có context riêng, chỉ là bắt đầu với phiên đã đăng nhập. File này chứa phiên thật nên không được commit.',
        en: 'Every test still has its own context, it only starts logged in. The file holds a real session, so never commit it.',
      },
    },
    {
      lesson: 'L30',
      text: {
        vi: 'Test data-driven: đặt vòng lặp `for` ở đâu?',
        en: 'In a data-driven test, where does the `for` loop go?',
      },
      options: [
        { vi: 'Bên trong một `test()`', en: 'Inside one `test()`' },
        {
          vi: 'Bên ngoài, mỗi dòng dữ liệu tạo một `test()`',
          en: 'Outside: every data row creates one `test()`',
        },
        { vi: 'Trong `beforeEach`', en: 'In `beforeEach`' },
      ],
      answer: 1,
      why: {
        vi: 'Mỗi case có tên riêng và fail riêng. Lặp bên trong thì lỗi đầu tiên chặn các case còn lại.',
        en: 'Each case has its own name and fails on its own. With the loop inside, the first error blocks the other cases.',
      },
    },
    {
      lesson: 'L30',
      text: {
        vi: 'Hai người chạy test cùng lúc và đơn hàng bị trùng mã. Cách sửa tốt nhất?',
        en: 'Two people run the tests at the same time and the order references collide. What is the best fix?',
      },
      options: [
        { vi: 'Hẹn giờ chạy khác nhau', en: 'Agree on different times' },
        {
          vi: 'Sinh mã duy nhất cho mỗi lần tạo dữ liệu',
          en: 'Generate a unique reference each time data is created',
        },
        { vi: 'Bật retries', en: 'Turn on retries' },
      ],
      answer: 1,
      why: {
        vi: 'Dữ liệu riêng loại bỏ nguyên nhân. Retry chỉ che nó đi.',
        en: 'Separate data removes the cause. A retry only hides it.',
      },
    },
  ],
  tasks: [
    {
      id: 'shop-page',
      type: 'code',
      points: 25,
      lesson: 'L23',
      app: 'shop',
      exports: ['ShopPage'],
      title: { vi: 'Viết page object ShopPage', en: 'Write the page object ShopPage' },
      text: {
        vi: 'Hoàn thành class `ShopPage` cho ứng dụng bên dưới:\n• `addToCart(name)`: thêm đúng sản phẩm có tên đó ("Desk" khác "Desk lamp").\n• `removeFromCart(name)`: xoá món đó khỏi giỏ.\n• `cartItems`: locator tới các dòng trong giỏ, để test viết `await expect(shop.cartItems).toHaveCount(2)`.\n• `total()`: trả về tổng tiền dạng số, ví dụ 75.\nPage object không được chứa `expect`.',
        en: 'Complete the class `ShopPage` for the application below:\n• `addToCart(name)`: adds exactly the product with that name ("Desk" is not "Desk lamp").\n• `removeFromCart(name)`: removes that item from the cart.\n• `cartItems`: a locator for the rows in the cart, so that a test can write `await expect(shop.cartItems).toHaveCount(2)`.\n• `total()`: returns the total as a number, for example 75.\nThe page object must not contain `expect`.',
      },
      starter: `import type { Locator, Page } from '@playwright/test';

class ShopPage {
  readonly cartItems: Locator;

  constructor(private readonly page: Page) {
    this.cartItems = page.locator('todo');
  }

  async addToCart(name: string): Promise<void> {}

  async removeFromCart(name: string): Promise<void> {}

  async total(): Promise<number> {
    return -1;
  }
}
`,
      solution: `import type { Locator, Page } from '@playwright/test';

class ShopPage {
  readonly cartItems: Locator;
  private readonly products: Locator;

  constructor(private readonly page: Page) {
    this.cartItems = page.getByRole('list', { name: 'Cart items' }).getByRole('listitem');
    this.products = page.getByRole('list', { name: 'Products' }).getByRole('listitem');
  }

  private row(rows: Locator, name: string): Locator {
    return rows.filter({ has: this.page.getByRole('heading', { name, exact: true }) });
  }

  async addToCart(name: string): Promise<void> {
    await this.row(this.products, name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(name: string): Promise<void> {
    await this.row(this.cartItems, name).getByRole('button', { name: 'Remove' }).click();
  }

  async total(): Promise<number> {
    const text = await this.page.getByTestId('total').innerText();
    return Number(text.replace(/[^\\d.]/g, ''));
  }
}
`,
      checks: [
        {
          name: { vi: '`addToCart` và `cartItems`', en: '`addToCart` and `cartItems`' },
          async run({ ShopPage }, { page, expect }) {
            const shop = new ShopPage(page);
            await shop.addToCart('Mug');
            await expect(shop.cartItems).toHaveCount(1);
            await expect(shop.cartItems).toContainText('Mug');
          },
        },
        {
          name: { vi: 'Phân biệt "Desk" và "Desk lamp"', en: 'Tells "Desk" from "Desk lamp"' },
          async run({ ShopPage }, { page, expect }) {
            const shop = new ShopPage(page);
            await shop.addToCart('Desk');
            await expect(page.getByTestId('total')).toHaveText('Total: $120');
          },
        },
        {
          name: { vi: '`total()` trả về số', en: '`total()` returns a number' },
          async run({ ShopPage }, { page, expect }) {
            const shop = new ShopPage(page);
            await shop.addToCart('Mug');
            await shop.addToCart('Desk lamp');
            await expect.poll(() => shop.total()).toBe(75);
          },
        },
        {
          name: { vi: '`removeFromCart` xoá đúng món', en: '`removeFromCart` removes the right item' },
          hidden: true,
          async run({ ShopPage }, { page, expect }) {
            const shop = new ShopPage(page);
            await shop.addToCart('Desk lamp');
            await expect(page.getByTestId('cart-count')).toHaveText('1');
            await shop.addToCart('Desk');
            await expect(page.getByTestId('cart-count')).toHaveText('2');
            await shop.removeFromCart('Desk');
            await expect(page.getByTestId('cart-count')).toHaveText('1');
            await expect(shop.cartItems).toContainText('Desk lamp');
          },
        },
        {
          name: { vi: 'Tổng đúng cả khi có phần lẻ', en: 'The total is right with decimals' },
          hidden: true,
          async run({ ShopPage }, { page, expect }) {
            const shop = new ShopPage(page);
            await shop.addToCart('Mug');
            await page.getByLabel('Discount code').fill('SAVE10');
            await page.getByRole('button', { name: 'Apply' }).click();
            await expect.poll(() => shop.total()).toBe(13.5);
          },
        },
      ],
    },
    {
      id: 'customer-fixture',
      type: 'code',
      points: 25,
      lesson: 'L27',
      exports: ['test', 'store'],
      title: { vi: 'Viết fixture tự dọn dữ liệu', en: 'Write a fixture that cleans up' },
      text: {
        vi: 'Viết fixture `customer`:\n• Tạo khách hàng bằng `store.create(name)` rồi đưa cho test.\n• Sau test, xoá khách hàng đó bằng `store.remove(id)`, kể cả khi test fail.\n• Tên phải khác nhau ở mỗi test và bắt đầu bằng `qa-`.\n• Khách hàng chỉ được tạo khi test có yêu cầu fixture này.',
        en: 'Write the fixture `customer`:\n• Create a customer with `store.create(name)` and hand it to the test.\n• After the test, remove that customer with `store.remove(id)`, also when the test fails.\n• The name must be different in every test and start with `qa-`.\n• The customer is created only when a test asks for this fixture.',
      },
      starter: `import { test as base } from '@playwright/test';

interface Customer {
  id: number;
  name: string;
}

// A stand-in for the real system. Do not change it.
const store = {
  nextId: 1,
  customers: [] as Customer[],
  async create(name: string): Promise<Customer> {
    const customer = { id: this.nextId++, name };
    this.customers.push(customer);
    return customer;
  },
  async remove(id: number): Promise<void> {
    this.customers = this.customers.filter((c) => c.id !== id);
  },
};

const test = base.extend<{ customer: Customer }>({
  customer: async ({}, use) => {
    await use({ id: 0, name: 'todo' });
  },
});
`,
      solution: `import { test as base } from '@playwright/test';

interface Customer {
  id: number;
  name: string;
}

// A stand-in for the real system. Do not change it.
const store = {
  nextId: 1,
  customers: [] as Customer[],
  async create(name: string): Promise<Customer> {
    const customer = { id: this.nextId++, name };
    this.customers.push(customer);
    return customer;
  },
  async remove(id: number): Promise<void> {
    this.customers = this.customers.filter((c) => c.id !== id);
  },
};

let count = 0;
const test = base.extend<{ customer: Customer }>({
  customer: async ({}, use) => {
    const customer = await store.create(\`qa-\${Date.now()}-\${++count}\`);
    await use(customer);
    await store.remove(customer.id);
  },
});
`,
      checks: [
        {
          name: { vi: 'Test nhận được khách hàng có thật', en: 'The test receives a real customer' },
          async run({ test, store }, { expect, runWith }) {
            await runWith(test, async ({ customer }) => {
              expect(store.customers, 'store').toContainEqual(customer);
              expect(customer.name).toMatch(/^qa-/);
            });
          },
        },
        {
          name: { vi: 'Dọn sạch sau khi test pass', en: 'Cleans up after a passed test' },
          async run({ test, store }, { expect, runWith }) {
            let created = 0;
            await runWith(
              test,
              async ({ customer }) => void (created = store.customers.length + customer.id * 0),
            );
            expect(created, 'customers during the test').toBe(1);
            expect(store.customers, 'customers after the test').toHaveLength(0);
          },
        },
        {
          name: {
            vi: 'Dọn sạch cả khi test fail, chỉ xoá đúng khách đó',
            en: 'Cleans up after a failed test and removes only that customer',
          },
          hidden: true,
          async run({ test, store }, { expect, runWith }) {
            await store.create('someone else');
            let created = 0;
            const failing = runWith(test, async ({ customer }) => {
              created = store.customers.length + customer.id * 0;
              throw new Error('the test failed');
            });
            await expect(failing).rejects.toThrow('the test failed');
            expect(created, 'customers during the test').toBe(2);
            expect(store.customers.map((c) => c.name)).toEqual(['someone else']);
          },
        },
        {
          name: { vi: 'Hai test có hai tên khác nhau', en: 'Two tests get two different names' },
          hidden: true,
          async run({ test }, { expect, runWith }) {
            const names = [];
            await runWith(test, async ({ customer }) => void names.push(customer.name));
            await runWith(test, async ({ customer }) => void names.push(customer.name));
            expect(new Set(names).size, 'different names').toBe(2);
          },
        },
      ],
    },
    {
      id: 'fix-builder',
      type: 'bug',
      points: 10,
      lesson: 'L30',
      exports: ['anOrder'],
      title: {
        vi: 'Sửa builder làm test ảnh hưởng nhau',
        en: 'Fix the builder that makes tests affect each other',
      },
      text: {
        vi: 'Chạy riêng thì test nào cũng pass, chạy cả bộ thì fail ngẫu nhiên. Thủ phạm là builder này: đơn hàng của test trước làm hỏng đơn của test sau. Hãy sửa `anOrder`, giữ nguyên cách gọi.',
        en: 'Each test passes alone, but the whole suite fails at random. The cause is this builder: the order of one test damages the order of the next one. Fix `anOrder` and keep the way it is called.',
      },
      starter: `interface Order {
  customer: string;
  qty: number;
  tags: string[];
}

const DEFAULT_ORDER: Order = { customer: 'C001', qty: 1, tags: ['new'] };

function anOrder(over: Partial<Order> = {}): Order {
  return Object.assign(DEFAULT_ORDER, over);
}
`,
      solution: `interface Order {
  customer: string;
  qty: number;
  tags: string[];
}

function anOrder(over: Partial<Order> = {}): Order {
  return { customer: 'C001', qty: 1, tags: ['new'], ...over };
}
`,
      checks: [
        {
          name: { vi: 'Giá trị mặc định và giá trị ghi đè', en: 'Default values and overrides' },
          gate: true,
          run({ anOrder }, { expect }) {
            expect(anOrder()).toEqual({ customer: 'C001', qty: 1, tags: ['new'] });
            expect(anOrder({ qty: 5 }).qty).toBe(5);
          },
        },
        {
          name: {
            vi: 'Đơn sau không nhận giá trị của đơn trước',
            en: 'The next order does not keep earlier values',
          },
          run({ anOrder }, { expect }) {
            anOrder({ qty: 99 });
            expect(anOrder().qty, 'qty of the next order').toBe(1);
          },
        },
        {
          name: {
            vi: 'Sửa `tags` của một đơn không ảnh hưởng đơn khác',
            en: 'Changing `tags` of one order does not affect another',
          },
          hidden: true,
          run({ anOrder }, { expect }) {
            anOrder().tags.push('urgent');
            expect(anOrder().tags, 'tags of the next order').toEqual(['new']);
          },
        },
      ],
    },
    {
      id: 'fix-pom',
      type: 'bug',
      points: 10,
      lesson: 'L25',
      app: 'shop',
      exports: ['ProductList'],
      title: {
        vi: 'Sửa page object chọn nhầm sản phẩm',
        en: 'Fix the page object that picks the wrong product',
      },
      text: {
        vi: '`add(name)` dựa vào vị trí cố định của sản phẩm. Khi người dùng tìm kiếm, danh sách ngắn lại và nó thêm nhầm món. Hãy sửa để chọn theo tên, và ném lỗi có chứa tên sản phẩm khi sản phẩm không có trong danh sách. Giữ nguyên cách gọi.',
        en: '`add(name)` relies on a fixed position of each product. When the user searches, the list gets shorter and the wrong product is added. Make it choose by name, and throw an error that contains the product name when the product is not in the list. Keep the way it is called.',
      },
      starter: `import type { Page } from '@playwright/test';

const POSITION: Record<string, number> = { Mug: 0, Lamp: 1, Desk: 2, 'Desk lamp': 3 };

class ProductList {
  constructor(private readonly page: Page) {}

  async add(name: string): Promise<void> {
    const buttons = this.page.getByRole('button', { name: 'Add to cart' });
    await buttons.nth(POSITION[name]).click();
  }
}
`,
      solution: `import type { Page } from '@playwright/test';

class ProductList {
  constructor(private readonly page: Page) {}

  async add(name: string): Promise<void> {
    const product = this.page
      .getByRole('list', { name: 'Products' })
      .getByRole('listitem')
      .filter({ has: this.page.getByRole('heading', { name, exact: true }) });
    if ((await product.count()) === 0) throw new Error(\`Product "\${name}" is not in the list\`);
    await product.getByRole('button', { name: 'Add to cart' }).click();
  }
}
`,
      checks: [
        {
          name: { vi: 'Danh sách đầy đủ vẫn đúng', en: 'The full list still works' },
          gate: true,
          async run({ ProductList }, { page, expect }) {
            await new ProductList(page).add('Desk');
            await expect(page.getByTestId('total')).toHaveText('Total: $120');
          },
        },
        {
          name: { vi: 'Chọn đúng sau khi tìm kiếm', en: 'Chooses correctly after a search' },
          async run({ ProductList }, { page, expect }) {
            await page.getByLabel('Search').fill('lamp');
            await expect(page.getByRole('list', { name: 'Products' }).getByRole('listitem')).toHaveCount(2);
            await new ProductList(page).add('Lamp');
            await expect(page.getByTestId('total')).toHaveText('Total: $45');
          },
        },
        {
          name: { vi: 'Báo lỗi rõ khi không có sản phẩm', en: 'A clear error when the product is missing' },
          hidden: true,
          async run({ ProductList }, { page, expect }) {
            await expect(new ProductList(page).add('Sofa')).rejects.toThrow('Sofa');
          },
        },
      ],
    },
  ],
};
