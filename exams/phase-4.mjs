// Exam of phase 4. The format is described in README.md ("Exams").
const API = {
  vi: `API mẫu (tài khoản: \`customer\` / \`secret\` và \`admin\` / \`secret\`; Mug giá 15, Lamp giá 45):
• \`POST /login\` {user, password} → 200 {token}, sai thì 401
• \`GET /orders/:id\` → 200 đơn hàng, không có thì 404
• \`POST /orders\` {product, quantity} → 201 đơn hàng {id, product, quantity, total, status}. Số lượng phải từ 1. Dữ liệu sai thì 400, chưa đăng nhập thì 401
• \`DELETE /orders/:id\` → 204. Chưa đăng nhập 401, khách hàng 403, không có 404
Gửi token trong header \`Authorization: Bearer <token>\`.`,
  en: `The sample API (accounts: \`customer\` / \`secret\` and \`admin\` / \`secret\`; Mug costs 15, Lamp costs 45):
• \`POST /login\` {user, password} → 200 {token}, wrong data gives 401
• \`GET /orders/:id\` → 200 order, 404 if it does not exist
• \`POST /orders\` {product, quantity} → 201 order {id, product, quantity, total, status}. The quantity must be 1 or more. Bad data gives 400, no login gives 401
• \`DELETE /orders/:id\` → 204. No login 401, customer 403, missing order 404
Send the token in the header \`Authorization: Bearer <token>\`.`,
};

export default {
  minutes: 90,
  questions: [
    {
      lesson: 'L31',
      text: {
        vi: 'API trả về 200 nhưng trong body có `"total": -5`. Test chỉ kiểm tra status thì sao?',
        en: 'An API returns 200 but the body contains `"total": -5`. What happens to a test that checks only the status?',
      },
      options: [
        { vi: 'Fail, vì dữ liệu sai', en: 'It fails, because the data is wrong' },
        { vi: 'Pass, và lỗi lọt qua', en: 'It passes, and the bug escapes' },
        { vi: 'Playwright tự cảnh báo', en: 'Playwright warns you by itself' },
      ],
      answer: 1,
      why: {
        vi: 'Status chỉ nói yêu cầu được xử lý. Phải kiểm tra cả cấu trúc và giá trị.',
        en: 'The status only says that the request was handled. Check the structure and the values too.',
      },
    },
    {
      lesson: 'L31',
      text: {
        vi: 'Gọi lại cùng một yêu cầu nhiều lần. Phương thức nào theo chuẩn HTTP KHÔNG phải idempotent?',
        en: 'You send the same request several times. Which method is NOT idempotent by the HTTP standard?',
      },
      options: ['PUT', 'DELETE', 'POST'],
      answer: 2,
      why: {
        vi: 'Gửi POST hai lần có thể tạo hai đơn hàng. Vì vậy phải cẩn thận khi thử lại một yêu cầu tạo mới.',
        en: 'Sending POST twice can create two orders. So be careful when you retry a request that creates something.',
      },
    },
    {
      lesson: 'L32',
      text: {
        vi: 'Lợi ích chính của một API client có kiểu là gì?',
        en: 'What is the main benefit of a typed API client?',
      },
      options: [
        { vi: 'API chạy nhanh hơn', en: 'The API runs faster' },
        {
          vi: 'URL, header và cách báo lỗi nằm một chỗ; test chỉ còn nghiệp vụ',
          en: 'URLs, headers and error handling are in one place; tests contain only business steps',
        },
        { vi: 'Không cần kiểm tra response nữa', en: 'You no longer need to check the response' },
      ],
      answer: 1,
      why: {
        vi: 'Giống page object nhưng cho API. Kiểu TypeScript không thay cho việc kiểm tra dữ liệu thật.',
        en: 'It is a page object for an API. TypeScript types do not replace a check of the real data.',
      },
    },
    {
      lesson: 'L33',
      text: {
        vi: 'Khách hàng đã đăng nhập gọi API chỉ dành cho admin. Mã nào đúng?',
        en: 'A logged-in customer calls an API that is only for admins. Which status is correct?',
      },
      options: ['401', '403', '500'],
      answer: 1,
      why: {
        vi: '401 là chưa biết bạn là ai. 403 là biết nhưng không cho phép.',
        en: '401 means "we do not know who you are". 403 means "we know, but you may not".',
      },
    },
    {
      lesson: 'L33',
      text: {
        vi: '`const order = (await res.json()) as Order` bảo đảm điều gì khi chạy?',
        en: 'What does `const order = (await res.json()) as Order` guarantee at run time?',
      },
      options: [
        { vi: 'Dữ liệu đúng kiểu Order', en: 'The data has the type Order' },
        { vi: 'Không bảo đảm gì', en: 'Nothing' },
        { vi: 'Ném lỗi nếu thiếu trường', en: 'It throws if a field is missing' },
      ],
      answer: 1,
      why: {
        vi: '`as` biến mất khi biên dịch. Cần kiểm tra schema bằng code thật, ví dụ Zod.',
        en: '`as` disappears when the code is compiled. You need a real schema check, for example with Zod.',
      },
    },
    {
      lesson: 'L34',
      text: {
        vi: 'Tìm email xuất hiện nhiều hơn một lần. Điều kiện đếm đặt ở đâu?',
        en: 'You look for emails that appear more than once. Where does the count condition go?',
      },
      options: ['`WHERE COUNT(*) > 1`', '`HAVING COUNT(*) > 1`', '`ORDER BY COUNT(*)`'],
      answer: 1,
      why: {
        vi: '`WHERE` lọc dòng trước khi gom nhóm, `HAVING` lọc nhóm.',
        en: '`WHERE` filters rows before grouping, `HAVING` filters groups.',
      },
    },
    {
      lesson: 'L34',
      text: {
        vi: 'Tìm khách hàng chưa có đơn nào. Câu nào đúng?',
        en: 'You look for customers without any order. Which statement is right?',
      },
      options: [
        '`SELECT c.* FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL`',
        '`SELECT c.* FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL`',
        '`SELECT c.* FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id = NULL`',
      ],
      answer: 1,
      why: {
        vi: '`LEFT JOIN` giữ khách không có đơn. So sánh với NULL phải dùng `IS NULL`.',
        en: '`LEFT JOIN` keeps customers without an order. A comparison with NULL needs `IS NULL`.',
      },
    },
    {
      lesson: 'L35',
      text: {
        vi: 'Test UI "sửa đơn hàng" cần có sẵn một đơn. Cách chuẩn bị tốt nhất?',
        en: 'The UI test "edit an order" needs an existing order. What is the best way to prepare it?',
      },
      options: [
        { vi: 'Tạo qua màn hình trong cùng test', en: 'Create it on the screen in the same test' },
        {
          vi: 'Tạo qua API trước, UI chỉ kiểm tra việc sửa',
          en: 'Create it through the API first, and use the UI only for the edit',
        },
        {
          vi: 'Dùng một đơn có sẵn mà mọi người cùng dùng',
          en: 'Use an existing order that everyone shares',
        },
      ],
      answer: 1,
      why: {
        vi: 'Nhanh hơn, và lỗi ở màn hình tạo đơn không làm fail test sửa đơn.',
        en: 'It is faster, and a bug in the create screen does not fail the edit test.',
      },
    },
    {
      lesson: 'L35',
      text: {
        vi: 'Vì sao một số API của SAP đòi `X-CSRF-Token` khi ghi dữ liệu?',
        en: 'Why do some SAP APIs require an `X-CSRF-Token` for writing data?',
      },
      options: [
        { vi: 'Để nén dữ liệu', en: 'To compress the data' },
        {
          vi: 'Để trang web khác không mượn phiên đăng nhập của bạn mà gửi yêu cầu ghi',
          en: 'So that another website cannot use your session to send a write request',
        },
        { vi: 'Để thay cho mật khẩu', en: 'To replace the password' },
      ],
      answer: 1,
      why: {
        vi: 'Lấy token bằng một yêu cầu đọc với header `X-CSRF-Token: Fetch`, rồi gửi lại nó trong cùng phiên.',
        en: 'Get the token with a read request that has the header `X-CSRF-Token: Fetch`, then send it back in the same session.',
      },
    },
    {
      lesson: 'L35',
      text: {
        vi: 'Màn hình báo "Saved". Bằng chứng nào mạnh nhất là dữ liệu đã được lưu?',
        en: 'The screen says "Saved". What is the strongest proof that the data was saved?',
      },
      options: [
        { vi: 'Thông báo "Saved"', en: 'The message "Saved"' },
        {
          vi: 'Đọc lại bản ghi qua API và so sánh từng giá trị',
          en: 'Reading the record again through the API and comparing the values',
        },
        { vi: 'Ảnh chụp màn hình', en: 'A screenshot' },
      ],
      answer: 1,
      why: {
        vi: 'Thông báo chỉ nói giao diện nghĩ rằng đã lưu. Đọc lại mới thấy dữ liệu thật.',
        en: 'The message only says that the UI thinks it was saved. Reading it again shows the real data.',
      },
    },
  ],
  tasks: [
    {
      id: 'api-tests',
      type: 'code',
      points: 25,
      lesson: 'L31',
      title: { vi: 'Viết test cho API tạo đơn', en: 'Write tests for creating orders' },
      text: {
        vi: `Viết các test cho \`POST /orders\`: tạo đúng, đọc lại đúng, số lượng 0 bị từ chối, chưa đăng nhập bị từ chối. Test chạy trên API đúng (phải pass), rồi trên các bản có lỗi (phải fail). Mỗi test có một API mới.\n${API.vi}`,
        en: `Write tests for \`POST /orders\`: it creates correctly, the order can be read again, quantity 0 is rejected, and a request without login is rejected. The tests run on the correct API (must pass) and then on copies with bugs (must fail). Every test gets a fresh API.\n${API.en}`,
      },
      starter: `import { test, expect } from '@playwright/test';

test('creates an order', async ({ request }) => {
  const login = await request.post('/login', { data: { user: 'customer', password: 'secret' } });
  const { token } = await login.json();
  const headers = { Authorization: \`Bearer \${token}\` };
});
`,
      solution: `import { test, expect, type APIRequestContext } from '@playwright/test';

async function logIn(request: APIRequestContext) {
  const login = await request.post('/login', { data: { user: 'customer', password: 'secret' } });
  const { token } = await login.json();
  return { Authorization: \`Bearer \${token}\` };
}

test('creates an order', async ({ request }) => {
  const headers = await logIn(request);
  const created = await request.post('/orders', { headers, data: { product: 'Mug', quantity: 3 } });
  expect(created.status()).toBe(201);
  const order = await created.json();
  expect(order).toMatchObject({ product: 'Mug', quantity: 3, total: 45, status: 'new' });

  const saved = await request.get(\`/orders/\${order.id}\`);
  expect(saved.status()).toBe(200);
  expect(await saved.json()).toEqual(order);
});

test('rejects quantity 0', async ({ request }) => {
  const headers = await logIn(request);
  const response = await request.post('/orders', { headers, data: { product: 'Mug', quantity: 0 } });
  expect(response.status()).toBe(400);
});

test('rejects an order without login', async ({ request }) => {
  const response = await request.post('/orders', { data: { product: 'Mug', quantity: 1 } });
  expect(response.status()).toBe(401);
});
`,
      checks: [
        { name: { vi: 'Pass trên API đúng', en: 'Pass on the correct API' }, run: 'tests', gate: true },
        {
          name: {
            vi: 'Tìm ra lỗi: tổng tiền không nhân số lượng',
            en: 'Find the bug: the total ignores the quantity',
          },
          run: 'tests',
          bug: 'total',
          mustFail: true,
        },
        {
          name: {
            vi: 'Tìm ra lỗi: trả về 201 nhưng không lưu',
            en: 'Find the bug: 201 but nothing is saved',
          },
          run: 'tests',
          bug: 'not-saved',
          mustFail: true,
          hidden: true,
        },
        {
          name: { vi: 'Tìm ra lỗi: nhận số lượng 0', en: 'Find the bug: quantity 0 is accepted' },
          run: 'tests',
          bug: 'zero',
          mustFail: true,
          hidden: true,
        },
        {
          name: { vi: 'Tìm ra lỗi: không cần đăng nhập', en: 'Find the bug: no login needed' },
          run: 'tests',
          bug: 'no-auth',
          mustFail: true,
          hidden: true,
        },
      ],
    },
    {
      id: 'order-client',
      type: 'code',
      points: 25,
      lesson: 'L32',
      exports: ['OrderClient'],
      title: { vi: 'Viết API client có kiểu', en: 'Write a typed API client' },
      text: {
        vi: `Hoàn thành class \`OrderClient\`:\n• \`login(user, password)\` lấy token và dùng nó cho các lời gọi sau.\n• \`create(product, quantity)\` trả về đơn hàng.\n• \`get(id)\` trả về đơn hàng, hoặc \`null\` khi API trả về 404.\n• Với mọi mã lỗi khác, ném lỗi chứa phương thức, đường dẫn, status và nội dung response. Không được để lộ token hay mật khẩu trong thông báo.\n${API.vi}`,
        en: `Complete the class \`OrderClient\`:\n• \`login(user, password)\` gets a token and uses it for later calls.\n• \`create(product, quantity)\` returns the order.\n• \`get(id)\` returns the order, or \`null\` when the API answers 404.\n• For every other error status, throw an error that contains the method, the path, the status and the response text. Never show the token or the password in the message.\n${API.en}`,
      },
      starter: `import type { APIRequestContext } from '@playwright/test';

interface Order {
  id: number;
  product: string;
  quantity: number;
  total: number;
  status: 'new' | 'paid';
}

class OrderClient {
  constructor(private readonly request: APIRequestContext) {}

  async login(user: string, password: string): Promise<void> {}

  async create(product: string, quantity: number): Promise<Order> {
    throw new Error('not written yet');
  }

  async get(id: number): Promise<Order | null> {
    throw new Error('not written yet');
  }
}
`,
      solution: `import type { APIRequestContext, APIResponse } from '@playwright/test';

interface Order {
  id: number;
  product: string;
  quantity: number;
  total: number;
  status: 'new' | 'paid';
}

class OrderClient {
  private headers: Record<string, string> = {};

  constructor(private readonly request: APIRequestContext) {}

  private async assertOk(response: APIResponse, call: string): Promise<void> {
    if (!response.ok()) throw new Error(\`\${call} returned \${response.status()}: \${await response.text()}\`);
  }

  async login(user: string, password: string): Promise<void> {
    const response = await this.request.post('/login', { data: { user, password } });
    await this.assertOk(response, 'POST /login');
    const { token } = await response.json();
    this.headers = { Authorization: \`Bearer \${token}\` };
  }

  async create(product: string, quantity: number): Promise<Order> {
    const response = await this.request.post('/orders', {
      headers: this.headers,
      data: { product, quantity },
    });
    await this.assertOk(response, 'POST /orders');
    return response.json();
  }

  async get(id: number): Promise<Order | null> {
    const response = await this.request.get(\`/orders/\${id}\`, { headers: this.headers });
    if (response.status() === 404) return null;
    await this.assertOk(response, \`GET /orders/\${id}\`);
    return response.json();
  }
}
`,
      checks: [
        {
          name: { vi: 'Đăng nhập, tạo đơn và đọc lại', en: 'Log in, create an order and read it' },
          async run({ OrderClient }, { createApi, expect }) {
            const client = new OrderClient(createApi().request);
            await client.login('customer', 'secret');
            const order = await client.create('Mug', 2);
            expect(order).toMatchObject({ product: 'Mug', quantity: 2, total: 30 });
            expect(await client.get(order.id)).toEqual(order);
          },
        },
        {
          name: { vi: 'Đơn không tồn tại cho `null`', en: 'A missing order gives `null`' },
          async run({ OrderClient }, { createApi, expect }) {
            expect(await new OrderClient(createApi().request).get(999)).toBeNull();
          },
        },
        {
          name: {
            vi: 'Lỗi có phương thức, đường dẫn, status, nội dung',
            en: 'Errors show method, path, status and text',
          },
          hidden: true,
          async run({ OrderClient }, { createApi, expect }) {
            const client = new OrderClient(createApi().request);
            await client.login('customer', 'secret');
            const message = await client.create('Mug', 0).then(
              () => 'no error was thrown',
              (error) => error.message,
            );
            for (const part of ['POST', '/orders', '400', 'Invalid order']) expect(message).toContain(part);
            expect(message, 'the token must not be shown').not.toContain('token-customer');
          },
        },
        {
          name: {
            vi: 'Đăng nhập sai thì báo lỗi ngay, không lộ mật khẩu',
            en: 'A wrong login fails at once, without showing the password',
          },
          hidden: true,
          async run({ OrderClient }, { createApi, expect }) {
            const client = new OrderClient(createApi().request);
            const message = await client.login('customer', 'my-wrong-pass').then(
              () => 'no error was thrown',
              (error) => error.message,
            );
            expect(message).toContain('401');
            expect(message, 'the password must not be shown').not.toContain('my-wrong-pass');
          },
        },
      ],
    },
    {
      id: 'fix-schema',
      type: 'bug',
      points: 10,
      lesson: 'L33',
      exports: ['toOrder'],
      title: { vi: 'Sửa lời hứa không có bằng chứng', en: 'Fix the promise without proof' },
      text: {
        vi: '`toOrder` phải kiểm tra dữ liệu từ server: `id` là số, `status` là `new` hoặc `paid`. Dữ liệu sai thì ném lỗi có tên trường bị sai. Hiện nó nhận mọi thứ.',
        en: '`toOrder` must check data from the server: `id` is a number, `status` is `new` or `paid`. For bad data it must throw an error that names the wrong field. Now it accepts everything.',
      },
      starter: `interface Order {
  id: number;
  status: 'new' | 'paid';
}

function toOrder(value: unknown): Order {
  return value as Order;
}
`,
      solution: `interface Order {
  id: number;
  status: 'new' | 'paid';
}

function toOrder(value: unknown): Order {
  if (typeof value !== 'object' || value === null) throw new Error('The order is not an object');
  const { id, status } = value as Record<string, unknown>;
  if (typeof id !== 'number') throw new Error(\`id: expected a number, got \${typeof id}\`);
  if (status !== 'new' && status !== 'paid') throw new Error(\`status: unknown value \${String(status)}\`);
  return { id, status };
}
`,
      checks: [
        {
          name: { vi: 'Nhận dữ liệu đúng', en: 'Accepts correct data' },
          gate: true,
          run({ toOrder }, { expect }) {
            expect(toOrder({ id: 7, status: 'paid' })).toMatchObject({ id: 7, status: 'paid' });
          },
        },
        {
          name: { vi: '`id` là chuỗi thì báo lỗi `id`', en: 'A string `id` gives an error about `id`' },
          run({ toOrder }, { expect }) {
            expect(() => toOrder({ id: '7', status: 'new' })).toThrow('id');
          },
        },
        {
          name: {
            vi: '`status` lạ hoặc thiếu thì báo lỗi `status`',
            en: 'An unknown or missing `status` gives an error about `status`',
          },
          hidden: true,
          run({ toOrder }, { expect }) {
            expect(() => toOrder({ id: 7, status: 'done' })).toThrow('status');
            expect(() => toOrder({ id: 7 })).toThrow('status');
          },
        },
        {
          name: { vi: '`null` được báo lỗi rõ ràng', en: '`null` gives a clear error' },
          hidden: true,
          run({ toOrder }, { expect }) {
            let message = '';
            try {
              toOrder(null);
            } catch (error) {
              message = error.message;
            }
            expect(message, 'a message of your own').toBeTruthy();
            expect(message).not.toContain('Cannot');
          },
        },
      ],
    },
    {
      id: 'fix-permission-test',
      type: 'bug',
      points: 10,
      lesson: 'L33',
      title: { vi: 'Sửa test phân quyền quá lỏng', en: 'Fix the permission tests that are too weak' },
      text: {
        vi: `Hai test xoá đơn này pass cả khi API sai. Sửa phần kiểm tra để chứng minh: khách hàng bị từ chối đúng mã và đơn vẫn còn; admin xoá được và đơn không còn nữa.\n${API.vi}`,
        en: `These two delete tests pass even when the API is wrong. Fix the checks so they prove: a customer is rejected with the right status and the order is still there; an admin can delete and the order is gone.\n${API.en}`,
      },
      starter: `import { test, expect, type APIRequestContext } from '@playwright/test';

async function headersFor(request: APIRequestContext, user: string) {
  const login = await request.post('/login', { data: { user, password: 'secret' } });
  return { Authorization: \`Bearer \${(await login.json()).token}\` };
}

test('a customer cannot delete an order', async ({ request }) => {
  const response = await request.delete('/orders/1', { headers: await headersFor(request, 'customer') });
  expect(response.status()).toBeTruthy();
});

test('an admin can delete an order', async ({ request }) => {
  const response = await request.delete('/orders/1', { headers: await headersFor(request, 'admin') });
  expect(response.status()).toBeLessThan(500);
});
`,
      solution: `import { test, expect, type APIRequestContext } from '@playwright/test';

async function headersFor(request: APIRequestContext, user: string) {
  const login = await request.post('/login', { data: { user, password: 'secret' } });
  return { Authorization: \`Bearer \${(await login.json()).token}\` };
}

test('a customer cannot delete an order', async ({ request }) => {
  const response = await request.delete('/orders/1', { headers: await headersFor(request, 'customer') });
  expect(response.status()).toBe(403);
  expect((await request.get('/orders/1')).status()).toBe(200);
});

test('an admin can delete an order', async ({ request }) => {
  const response = await request.delete('/orders/1', { headers: await headersFor(request, 'admin') });
  expect(response.status()).toBe(204);
  expect((await request.get('/orders/1')).status()).toBe(404);
});
`,
      checks: [
        { name: { vi: 'Pass trên API đúng', en: 'Pass on the correct API' }, run: 'tests', gate: true },
        {
          name: { vi: 'Tìm ra lỗi: khách hàng xoá được đơn', en: 'Find the bug: a customer can delete' },
          run: 'tests',
          bug: 'no-role',
          mustFail: true,
        },
        {
          name: {
            vi: 'Tìm ra lỗi: trả về 204 nhưng đơn vẫn còn',
            en: 'Find the bug: 204 but the order is still there',
          },
          run: 'tests',
          bug: 'not-deleted',
          mustFail: true,
          hidden: true,
        },
      ],
    },
  ],
};
