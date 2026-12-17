// Exam of phase 2. The format is described in README.md ("Exams").
export default {
  minutes: 90,
  questions: [
    {
      lesson: 'L13',
      text: {
        vi: 'Phí giao hàng có 24 tổ hợp vùng và khối lượng. Cách tự động hoá nào hợp lý nhất?',
        en: 'A delivery fee has 24 combinations of region and weight. What is the most sensible way to automate it?',
      },
      options: [
        { vi: '24 test UI', en: '24 UI tests' },
        {
          vi: '24 tổ hợp qua API, thêm 1–2 test UI cho phần hiển thị',
          en: '24 combinations through the API, plus 1–2 UI tests for the display',
        },
        { vi: '1 test UI với tổ hợp hay gặp nhất', en: '1 UI test with the most common combination' },
      ],
      answer: 1,
      why: {
        vi: 'Chọn tầng thấp nhất chứng minh được quy tắc. UI chỉ kiểm tra điều mà chỉ UI mới có.',
        en: 'Use the lowest level that proves the rule. The UI test checks only what the UI alone can show.',
      },
    },
    {
      lesson: 'L14',
      text: {
        vi: 'Số lượng hợp lệ từ 1 đến 10. Bộ giá trị biên kiểu 2 giá trị là gì?',
        en: 'A quantity from 1 to 10 is valid. What is the 2-value boundary set?',
      },
      options: ['1, 5, 10', '0, 1, 10, 11', '1, 2, 9, 10'],
      answer: 1,
      why: {
        vi: 'Mỗi biên đi với giá trị sát nó ở nhóm bên cạnh.',
        en: 'Each boundary goes with its closest neighbour in the next group.',
      },
    },
    {
      lesson: 'L15',
      text: {
        vi: 'Hai test trong cùng một file. Test thứ hai có còn đăng nhập từ test thứ nhất không (cấu hình mặc định)?',
        en: 'Two tests are in one file. Is the second one still logged in from the first one (default configuration)?',
      },
      options: [
        { vi: 'Có, vì chung file', en: 'Yes, because they share a file' },
        { vi: 'Không, mỗi test có một browser context mới', en: 'No, every test gets a new browser context' },
        { vi: 'Có, nếu chạy với 1 worker', en: 'Yes, if you run with 1 worker' },
      ],
      answer: 1,
      why: {
        vi: 'Context mới nghĩa là cookie và localStorage trống, kể cả khi cùng một worker.',
        en: 'A new context means empty cookies and localStorage, even in the same worker.',
      },
    },
    {
      lesson: 'L16',
      text: {
        vi: 'Locator nào nên chọn trước cho nút "Save"?',
        en: 'Which locator should you choose first for the button "Save"?',
      },
      options: [
        "`page.locator('#__button7')`",
        "`page.getByRole('button', { name: 'Save' })`",
        "`page.locator('div > div:nth-child(3) > button')`",
      ],
      answer: 1,
      why: {
        vi: 'Role và tên là thứ người dùng nhận ra, ít đổi hơn id tự sinh và cấu trúc HTML.',
        en: 'Users recognize the role and the name, and these change less than generated ids and the HTML structure.',
      },
    },
    {
      lesson: 'L16',
      text: {
        vi: 'Locator khớp 3 nút và bạn gọi `click()`. Điều gì xảy ra?',
        en: 'A locator matches 3 buttons and you call `click()`. What happens?',
      },
      options: [
        { vi: 'Bấm nút đầu tiên', en: 'The first button is clicked' },
        { vi: 'Bấm cả 3 nút', en: 'All 3 buttons are clicked' },
        { vi: 'Lỗi strict mode violation', en: 'A strict mode violation error' },
      ],
      answer: 2,
      why: {
        vi: 'Playwright không đoán thay bạn. Hãy thu hẹp locator bằng tên hoặc `filter`.',
        en: 'Playwright does not guess for you. Narrow the locator with a name or `filter`.',
      },
    },
    {
      lesson: 'L17',
      text: {
        vi: 'Trước khi `click()`, Playwright tự chờ điều gì?',
        en: 'What does Playwright wait for before a `click()`?',
      },
      options: [
        { vi: 'Mọi yêu cầu mạng kết thúc', en: 'All network requests have finished' },
        {
          vi: 'Phần tử hiện, đứng yên, nhận được sự kiện và được bật',
          en: 'The element is visible, stable, receives events and is enabled',
        },
        { vi: '30 giây', en: '30 seconds' },
      ],
      answer: 1,
      why: {
        vi: 'Đó là các điều kiện actionability. Auto-wait không biết gì về dữ liệu nghiệp vụ đã tải xong hay chưa.',
        en: 'These are the actionability checks. Auto-wait knows nothing about whether your business data has loaded.',
      },
    },
    {
      lesson: 'L18',
      text: {
        vi: 'Dòng nào tự thử lại cho đến khi đúng hoặc hết giờ?',
        en: 'Which line tries again until it is true or time runs out?',
      },
      options: [
        "`expect(await total.innerText()).toBe('$60')`",
        "`await expect(total).toHaveText('$60')`",
        '`expect(await total.isVisible()).toBe(true)`',
      ],
      answer: 1,
      why: {
        vi: 'Chỉ assertion nhận locator mới thử lại. Hai dòng kia đọc một lần rồi so sánh.',
        en: 'Only assertions on a locator retry. The other two read once and compare.',
      },
    },
    {
      lesson: 'L19',
      text: {
        vi: 'Test fail trên CI nhưng pass ở máy bạn. Bước đầu tiên nên làm là gì?',
        en: 'A test fails on CI but passes on your machine. What should you do first?',
      },
      options: [
        { vi: 'Tăng timeout lên gấp đôi', en: 'Double the timeout' },
        { vi: 'Mở trace của lần fail đó', en: 'Open the trace of that failed run' },
        { vi: 'Thêm `waitForTimeout`', en: 'Add `waitForTimeout`' },
      ],
      answer: 1,
      why: {
        vi: 'Trace cho thấy trang ở đúng thời điểm fail. Sửa khi chưa biết nguyên nhân chỉ là đoán.',
        en: 'The trace shows the page at the moment of the failure. A fix without a cause is a guess.',
      },
    },
    {
      lesson: 'L20',
      text: {
        vi: 'Tiêu đề bug report nào tốt nhất?',
        en: 'Which bug report title is the best?',
      },
      options: [
        { vi: 'Test cart-03 bị fail', en: 'Test cart-03 failed' },
        { vi: 'Giỏ hàng lỗi, sửa gấp', en: 'Cart broken, fix now' },
        {
          vi: '[Giỏ hàng] Xoá sản phẩm cuối, tổng tiền vẫn giữ giá cũ',
          en: '[Cart] After removing the last product, the total still shows the old price',
        },
      ],
      answer: 2,
      why: {
        vi: 'Đọc tiêu đề là biết sai gì, ở đâu, khi nào.',
        en: 'The title alone says what is wrong, where and when.',
      },
    },
    {
      lesson: 'L21',
      text: {
        vi: 'Bấm nút thì mở tab mới. Thứ tự nào đúng?',
        en: 'A click opens a new tab. Which order is correct?',
      },
      options: [
        {
          vi: 'Bấm xong rồi mới gọi `waitForEvent`',
          en: 'Click first, then call `waitForEvent`',
        },
        {
          vi: "Gọi `waitForEvent('popup')` trước (chưa await), bấm, rồi await",
          en: "Call `waitForEvent('popup')` first (without await), click, then await it",
        },
        { vi: 'Bấm rồi chờ 2 giây', en: 'Click, then wait 2 seconds' },
      ],
      answer: 1,
      why: {
        vi: 'Phải lắng nghe trước khi sự kiện xảy ra, nếu không có thể bỏ lỡ nó.',
        en: 'You must listen before the event happens, otherwise you can miss it.',
      },
    },
  ],
  tasks: [
    {
      id: 'cart-tests',
      type: 'code',
      points: 25,
      lesson: 'L18',
      app: 'shop',
      title: { vi: 'Viết test cho giỏ hàng', en: 'Write tests for the cart' },
      text: {
        vi: 'Viết một hoặc nhiều test chứng minh:\n• Thêm Mug và Desk lamp thì giỏ có đúng hai món đó, số trên tiêu đề giỏ là 2 và tổng là $75.\n• Xoá một món thì món đó biến mất và tổng giảm đúng.\nMáy chấm chạy test của bạn trên ứng dụng đúng (phải pass), rồi trên các bản có lỗi cài sẵn (phải fail). Trang luôn được mở mới trước mỗi test.',
        en: 'Write one or more tests that prove:\n• After adding Mug and Desk lamp, the cart has exactly these two items, the number in the cart heading is 2 and the total is $75.\n• After removing one item, that item is gone and the total goes down correctly.\nThe grader runs your tests on the correct application (they must pass) and then on copies with planted bugs (they must fail). The page is opened fresh before every test.',
      },
      starter: `import { test, expect } from '@playwright/test';

test('adds and removes products', async ({ page }) => {
  const cart = page.getByRole('region', { name: 'Cart' });
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('adds and removes products', async ({ page }) => {
  const cart = page.getByRole('region', { name: 'Cart' });
  const items = cart.getByRole('listitem');
  const add = (name: string) =>
    page
      .getByRole('list', { name: 'Products' })
      .getByRole('listitem')
      .filter({ has: page.getByRole('heading', { name, exact: true }) })
      .getByRole('button', { name: 'Add to cart' })
      .click();

  await add('Mug');
  await add('Desk lamp');
  await expect(items).toHaveCount(2);
  await expect(items.getByRole('heading')).toHaveText(['Mug', 'Desk lamp']);
  await expect(page.getByTestId('cart-count')).toHaveText('2');
  await expect(page.getByTestId('total')).toHaveText('Total: $75');

  await items.filter({ hasText: 'Desk lamp' }).getByRole('button', { name: 'Remove' }).click();
  await expect(items.getByRole('heading')).toHaveText(['Mug']);
  await expect(page.getByTestId('total')).toHaveText('Total: $15');
});
`,
      checks: [
        {
          name: { vi: 'Pass trên ứng dụng đúng', en: 'Pass on the correct application' },
          run: 'tests',
          gate: true,
        },
        {
          name: {
            vi: 'Tìm ra lỗi: tổng không tăng ở món thứ hai',
            en: 'Find the bug: the total ignores the second item',
          },
          run: 'tests',
          bug: 'total',
          mustFail: true,
        },
        {
          name: {
            vi: 'Tìm ra lỗi: số trên tiêu đề giỏ sai',
            en: 'Find the bug: wrong number in the cart heading',
          },
          run: 'tests',
          bug: 'count',
          mustFail: true,
          hidden: true,
        },
        {
          name: {
            vi: 'Tìm ra lỗi: xoá món mà tổng không giảm',
            en: 'Find the bug: the total stays after removing',
          },
          run: 'tests',
          bug: 'remove',
          mustFail: true,
          hidden: true,
        },
      ],
    },
    {
      id: 'order-tests',
      type: 'code',
      points: 25,
      lesson: 'L14',
      app: 'shop',
      title: {
        vi: 'Viết test cho mã giảm giá và đặt hàng',
        en: 'Write tests for the discount code and the order',
      },
      text: {
        vi: 'Yêu cầu của ứng dụng:\n• Mã `SAVE10` giảm 10% tổng tiền.\n• Mã khác hiện thông báo lỗi "This code is not valid".\n• Giỏ rỗng thì không bấm được "Place order".\n• Đặt hàng xong thì hiện "Thank you for your order" và giỏ rỗng.\nViết các test chứng minh cả bốn ý. Mỗi ý có ít nhất một bản ứng dụng bị lỗi đang chờ test của bạn.',
        en: 'The requirements of the application:\n• The code `SAVE10` takes 10% off the total.\n• Any other code shows the error "This code is not valid".\n• "Place order" cannot be clicked while the cart is empty.\n• After ordering, "Thank you for your order" appears and the cart is empty.\nWrite tests that prove all four points. At least one broken copy of the application is waiting for each of them.',
      },
      starter: `import { test, expect } from '@playwright/test';

test('SAVE10 takes 10% off', async ({ page }) => {
  // ...
});
`,
      solution: `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Place order' })).toBeDisabled();
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Mug' })
    .getByRole('button', { name: 'Add to cart' })
    .click();
  await expect(page.getByTestId('total')).toHaveText('Total: $15');
});

test('SAVE10 takes 10% off', async ({ page }) => {
  await page.getByLabel('Discount code').fill('SAVE10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByTestId('total')).toHaveText('Total: $13.5');
  await expect(page.getByRole('alert')).toBeHidden();
});

test('a wrong code shows an error', async ({ page }) => {
  await page.getByLabel('Discount code').fill('SAVE11');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByRole('alert')).toHaveText('This code is not valid');
  await expect(page.getByTestId('total')).toHaveText('Total: $15');
});

test('ordering empties the cart', async ({ page }) => {
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('status')).toHaveText('Thank you for your order');
  await expect(page.getByTestId('cart-count')).toHaveText('0');
});
`,
      checks: [
        {
          name: { vi: 'Pass trên ứng dụng đúng', en: 'Pass on the correct application' },
          run: 'tests',
          gate: true,
        },
        {
          name: { vi: 'Tìm ra lỗi: giảm 1% thay vì 10%', en: 'Find the bug: 1% off instead of 10%' },
          run: 'tests',
          bug: 'discount',
          mustFail: true,
        },
        {
          name: { vi: 'Tìm ra lỗi: mã sai không báo lỗi', en: 'Find the bug: no error for a wrong code' },
          run: 'tests',
          bug: 'no-alert',
          mustFail: true,
          hidden: true,
        },
        {
          name: {
            vi: 'Tìm ra lỗi: đặt được hàng khi giỏ rỗng',
            en: 'Find the bug: an empty cart can be ordered',
          },
          run: 'tests',
          bug: 'order-empty',
          mustFail: true,
          hidden: true,
        },
        {
          name: { vi: 'Tìm ra lỗi: không hiện lời cảm ơn', en: 'Find the bug: no thank-you message' },
          run: 'tests',
          bug: 'no-message',
          mustFail: true,
          hidden: true,
        },
        {
          name: { vi: 'Tìm ra lỗi: giỏ không được làm rỗng', en: 'Find the bug: the cart is not emptied' },
          run: 'tests',
          bug: 'cart-kept',
          mustFail: true,
          hidden: true,
        },
      ],
    },
    {
      id: 'fix-false-pass',
      type: 'bug',
      points: 10,
      lesson: 'L18',
      app: 'shop',
      title: { vi: 'Sửa test luôn pass', en: 'Fix the test that always passes' },
      text: {
        vi: 'Test này pass cả khi ứng dụng sai. Hãy giữ nguyên các bước, nhưng sửa phần kiểm tra để nó chứng minh được tổng tiền của hai chiếc Mug là $30.',
        en: 'This test passes even when the application is wrong. Keep the steps, but fix the checks so that it proves that the total of two Mugs is $30.',
      },
      starter: `import { test, expect } from '@playwright/test';

test('the total is correct', async ({ page }) => {
  const addMug = page
    .getByRole('listitem')
    .filter({ hasText: 'Mug' })
    .getByRole('button', { name: 'Add to cart' });
  await addMug.click();
  await addMug.click();

  const total = await page.getByTestId('total').innerText();
  expect(total).toContain('$');
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('the total is correct', async ({ page }) => {
  const addMug = page
    .getByRole('listitem')
    .filter({ hasText: 'Mug' })
    .getByRole('button', { name: 'Add to cart' });
  await addMug.click();
  await addMug.click();

  await expect(page.getByTestId('total')).toHaveText('Total: $30');
});
`,
      checks: [
        {
          name: { vi: 'Pass trên ứng dụng đúng', en: 'Pass on the correct application' },
          run: 'tests',
          gate: true,
        },
        {
          name: {
            vi: 'Tìm ra lỗi: tổng không tăng ở món thứ hai',
            en: 'Find the bug: the total ignores the second item',
          },
          run: 'tests',
          bug: 'total',
          mustFail: true,
        },
      ],
    },
    {
      id: 'fix-locator',
      type: 'bug',
      points: 10,
      lesson: 'L16',
      app: 'shop',
      title: { vi: 'Sửa locator không rõ ràng', en: 'Fix the ambiguous locator' },
      text: {
        vi: 'Test tìm chữ "desk", thấy hai sản phẩm, rồi thêm đúng "Desk" vào giỏ. Nó đang fail trên ứng dụng đúng. Sửa locator, không dùng `first()`, `last()` hay `nth()`. Test phải phát hiện được bản tìm kiếm phân biệt hoa thường.',
        en: 'The test searches for "desk", sees two products and adds exactly "Desk" to the cart. It fails on the correct application. Fix the locators without `first()`, `last()` or `nth()`. The test must detect the copy whose search is case sensitive.',
      },
      starter: `import { test, expect } from '@playwright/test';

test('finds and adds the desk', async ({ page }) => {
  const products = page.getByRole('list', { name: 'Products' });
  await page.getByLabel('Search').fill('desk');

  await products
    .getByRole('listitem')
    .filter({ hasText: 'Desk' })
    .getByRole('button', { name: 'Add to cart' })
    .click();
  await expect(page.getByTestId('total')).toHaveText('Total: $120');
});
`,
      solution: `import { test, expect } from '@playwright/test';

test('finds and adds the desk', async ({ page }) => {
  const products = page.getByRole('list', { name: 'Products' });
  await page.getByLabel('Search').fill('desk');
  await expect(products.getByRole('heading')).toHaveText(['Desk', 'Desk lamp']);

  await products
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'Desk', exact: true }) })
    .getByRole('button', { name: 'Add to cart' })
    .click();
  await expect(page.getByTestId('total')).toHaveText('Total: $120');
});
`,
      checks: [
        {
          name: { vi: 'Pass trên ứng dụng đúng', en: 'Pass on the correct application' },
          run: 'tests',
          gate: true,
        },
        {
          name: {
            vi: 'Tìm ra lỗi: tìm kiếm phân biệt hoa thường',
            en: 'Find the bug: the search is case sensitive',
          },
          run: 'tests',
          bug: 'search-case',
          mustFail: true,
          hidden: true,
        },
      ],
    },
  ],
};
