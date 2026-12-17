// Exam of phase 5. The format is described in README.md ("Exams").
export default {
  minutes: 90,
  questions: [
    {
      lesson: 'L36',
      text: {
        vi: 'Hàm truyền vào `page.evaluate` chạy ở đâu?',
        en: 'Where does the function that you pass to `page.evaluate` run?',
      },
      options: [
        { vi: 'Trong Node, cùng với test', en: 'In Node, together with the test' },
        {
          vi: 'Trong trình duyệt, không thấy biến của test',
          en: 'In the browser, without access to the variables of the test',
        },
        { vi: 'Trên server của ứng dụng', en: 'On the server of the application' },
      ],
      answer: 1,
      why: {
        vi: 'Giá trị cần dùng phải truyền qua tham số thứ hai.',
        en: 'A value that it needs must be passed as the second argument.',
      },
    },
    {
      lesson: 'L36',
      text: {
        vi: 'Id `__input12` trong ứng dụng UI5 có nên dùng làm locator không?',
        en: 'Should you use the id `__input12` of a UI5 application as a locator?',
      },
      options: [
        { vi: 'Nên, vì id luôn duy nhất', en: 'Yes, because an id is always unique' },
        { vi: 'Không, vì id tự sinh đổi giữa các lần chạy', en: 'No, generated ids change between runs' },
        { vi: 'Chỉ nên dùng trên CI', en: 'Only on CI' },
      ],
      answer: 1,
      why: {
        vi: 'Dùng nhãn, loại control hoặc phần đuôi id do lập trình viên đặt.',
        en: 'Use the label, the control type or the id suffix set by the developer.',
      },
    },
    {
      lesson: 'L36',
      text: {
        vi: 'Test bấm nút bằng `firePress()` và pass, nhưng người dùng không bấm được. Vì sao?',
        en: 'A test presses a button with `firePress()` and passes, but users cannot click it. Why?',
      },
      options: [
        {
          vi: 'Bắn sự kiện không kiểm tra nút có bị che hay không',
          en: 'Firing an event does not check whether the button is covered',
        },
        { vi: 'Người dùng dùng trình duyệt cũ', en: 'The users have an old browser' },
        { vi: 'Test thiếu `await`', en: 'An `await` is missing in the test' },
      ],
      answer: 0,
      why: {
        vi: 'Hành vi đang được kiểm tra thì nên bấm thật. Bắn sự kiện chỉ hợp cho bước chuẩn bị.',
        en: 'Use a real click for the behaviour you are testing. Firing events is fine only for setup.',
      },
    },
    {
      lesson: 'L37',
      text: {
        vi: 'Bạn nhận một framework lạ. Cách đọc nào hiệu quả nhất?',
        en: 'You receive an unknown framework. What is the most effective way to read it?',
      },
      options: [
        { vi: 'Đọc lần lượt từng file theo bảng chữ cái', en: 'Read every file in alphabetical order' },
        {
          vi: 'Chọn một test và lần theo nó từ đầu đến cuối',
          en: 'Pick one test and follow it from start to finish',
        },
        { vi: 'Viết lại những phần khó hiểu', en: 'Rewrite the parts that are hard to understand' },
      ],
      answer: 1,
      why: {
        vi: 'Một luồng thật đi qua mọi tầng, và bạn chỉ đọc phần đang được dùng.',
        en: 'One real flow goes through every layer, and you read only the parts that are used.',
      },
    },
    {
      lesson: 'L38',
      text: {
        vi: '40 test fail cùng lúc với cùng một thông báo. Nên làm gì trước?',
        en: '40 tests fail at the same time with the same message. What comes first?',
      },
      options: [
        { vi: 'Tạo 40 bug', en: 'Create 40 bugs' },
        {
          vi: 'Tìm nguyên nhân chung: phiên đăng nhập, server, dữ liệu',
          en: 'Look for a common cause: session, server, data',
        },
        { vi: 'Chạy lại cho đến khi pass', en: 'Run them again until they pass' },
      ],
      answer: 1,
      why: {
        vi: 'Nhiều test fail giống nhau thường có một gốc chung.',
        en: 'Many tests that fail in the same way usually have one root cause.',
      },
    },
    {
      lesson: 'L38',
      text: {
        vi: 'Test chỉ fail khi chạy 4 worker, chạy 1 worker luôn pass. Nghi ngờ gì trước?',
        en: 'A test fails only with 4 workers and always passes with 1. What do you suspect first?',
      },
      options: [
        { vi: 'Các test dùng chung dữ liệu', en: 'Tests share data' },
        { vi: 'Locator sai', en: 'A wrong locator' },
        { vi: 'Kỳ vọng sai', en: 'A wrong expectation' },
      ],
      answer: 0,
      why: {
        vi: 'Locator hoặc kỳ vọng sai sẽ fail cả khi chạy một worker.',
        en: 'A wrong locator or expectation would fail with one worker too.',
      },
    },
    {
      lesson: 'L38',
      text: {
        vi: 'Sản phẩm có bug đã biết làm test fail. Cách xử lý nào trung thực?',
        en: 'A known product bug makes a test fail. Which way is honest?',
      },
      options: [
        { vi: 'Đổi kỳ vọng theo kết quả hiện tại', en: 'Change the expectation to the current result' },
        { vi: 'Xoá test', en: 'Delete the test' },
        {
          vi: 'Giữ kỳ vọng đúng, gắn mã bug và `test.fail()`',
          en: 'Keep the correct expectation, link the bug and use `test.fail()`',
        },
      ],
      answer: 2,
      why: {
        vi: 'Khi bug được sửa, `test.fail()` sẽ nhắc bạn bỏ dấu đó đi.',
        en: 'When the bug is fixed, `test.fail()` reminds you to remove the mark.',
      },
    },
    {
      lesson: 'L39',
      text: {
        vi: 'Danh sách kết quả rỗng thì verdict chung phải là gì?',
        en: 'The list of results is empty. What must the overall verdict be?',
      },
      options: ['PASS', 'ERROR'],
      answer: 1,
      why: {
        vi: 'Không có bằng chứng thì không được PASS. Chú ý: `[].every(...)` trả về true.',
        en: 'No evidence, no PASS. Note that `[].every(...)` returns true.',
      },
    },
    {
      lesson: 'L39',
      text: {
        vi: 'Ô đã khoá sẵn từ trước khi áp dụng quy tắc, và sau đó vẫn khoá. Kết luận gì về quy tắc?',
        en: 'A field was already locked before the rule was applied, and it is still locked after. What do you conclude about the rule?',
      },
      options: ['PASS', 'FAIL', 'INCONCLUSIVE'],
      answer: 2,
      why: {
        vi: 'Không thấy thay đổi nào nên không chứng minh được quy tắc có tác dụng.',
        en: 'Nothing changed, so there is no proof that the rule did anything.',
      },
    },
    {
      lesson: 'L39',
      text: {
        vi: 'Tài khoản test bị khoá nên không chạy được case. Verdict nào đúng?',
        en: 'The test account is locked, so the case cannot run. Which verdict is right?',
      },
      options: ['FAIL', 'BLOCKED', 'PASS'],
      answer: 1,
      why: {
        vi: 'FAIL nói rằng sản phẩm sai, điều đó chưa được chứng minh. BLOCKED nói rõ thiếu điều kiện để chạy.',
        en: 'FAIL says that the product is wrong, which nobody has proved. BLOCKED says that a precondition is missing.',
      },
    },
  ],
  tasks: [
    {
      id: 'classify',
      type: 'code',
      points: 25,
      lesson: 'L38',
      exports: ['classify'],
      title: { vi: 'Phân loại lỗi', en: 'Classify failures' },
      text: {
        vi: 'Viết `classify(failure)` theo các quy tắc sau, quy tắc đứng trước được ưu tiên:\n1. Thông báo có mã 502, 503 hoặc 504 đứng riêng (không phải một phần của số khác), hoặc có chữ `ECONNREFUSED`, hoặc `session expired` (không phân biệt hoa thường) → `environment`\n2. `passedOnRetry` là true → `flaky`\n3. Làm bằng tay cũng sai (`failsByHand` là true) → `product`\n4. Làm bằng tay thì đúng (`failsByHand` là false) → `test`\n5. Chưa ai thử bằng tay (`failsByHand` là undefined) → `unknown`',
        en: 'Write `classify(failure)` with these rules; an earlier rule wins:\n1. The message contains the code 502, 503 or 504 on its own (not as part of another number), or `ECONNREFUSED`, or `session expired` (in any letter case) → `environment`\n2. `passedOnRetry` is true → `flaky`\n3. It is also wrong by hand (`failsByHand` is true) → `product`\n4. It is correct by hand (`failsByHand` is false) → `test`\n5. Nobody has tried it by hand (`failsByHand` is undefined) → `unknown`',
      },
      starter: `type Cause = 'environment' | 'flaky' | 'product' | 'test' | 'unknown';

interface Failure {
  message: string;
  passedOnRetry: boolean;
  failsByHand?: boolean;
}

function classify(failure: Failure): Cause {
  throw new Error('not written yet');
}
`,
      solution: `type Cause = 'environment' | 'flaky' | 'product' | 'test' | 'unknown';

interface Failure {
  message: string;
  passedOnRetry: boolean;
  failsByHand?: boolean;
}

function classify({ message, passedOnRetry, failsByHand }: Failure): Cause {
  if (/\\b50[234]\\b|ECONNREFUSED|session expired/i.test(message)) return 'environment';
  if (passedOnRetry) return 'flaky';
  if (failsByHand === undefined) return 'unknown';
  return failsByHand ? 'product' : 'test';
}
`,
      checks: [
        {
          name: { vi: 'Phân biệt `product` và `test`', en: 'Tells `product` from `test`' },
          run({ classify }, { expect }) {
            const message = 'expected 30, received 15';
            expect(classify({ message, passedOnRetry: false, failsByHand: true })).toBe('product');
            expect(classify({ message, passedOnRetry: false, failsByHand: false })).toBe('test');
          },
        },
        {
          name: { vi: 'Nhận ra lỗi môi trường', en: 'Recognizes environment errors' },
          run({ classify }, { expect }) {
            for (const message of [
              'Request failed: 503',
              'connect ECONNREFUSED 10.0.0.1',
              'Session Expired',
            ]) {
              expect(classify({ message, passedOnRetry: false, failsByHand: true }), message).toBe(
                'environment',
              );
            }
          },
        },
        {
          name: { vi: 'Chưa thử bằng tay thì `unknown`', en: '`unknown` when nobody tried it by hand' },
          hidden: true,
          run({ classify }, { expect }) {
            expect(classify({ message: 'timeout', passedOnRetry: false })).toBe('unknown');
          },
        },
        {
          name: { vi: 'Số 15030 không phải mã 503', en: 'The number 15030 is not the code 503' },
          hidden: true,
          run({ classify }, { expect }) {
            const message = 'expected 15030, received 0';
            expect(classify({ message, passedOnRetry: false, failsByHand: true })).toBe('product');
          },
        },
        {
          name: { vi: 'Đúng thứ tự ưu tiên', en: 'The order of the rules is right' },
          hidden: true,
          run({ classify }, { expect }) {
            expect(classify({ message: '502', passedOnRetry: true })).toBe('environment');
            expect(classify({ message: 'timeout', passedOnRetry: true, failsByHand: false })).toBe('flaky');
          },
        },
      ],
    },
    {
      id: 'read-control',
      type: 'code',
      points: 25,
      lesson: 'L36',
      exports: ['readControl'],
      title: { vi: 'Đọc trạng thái control UI5', en: 'Read the state of a UI5 control' },
      text: {
        vi: 'Viết `readControl(page, id)` bằng `page.evaluate`. Trong trình duyệt, lấy control bằng:\n`sap.ui.require("sap/ui/core/Element").getElementById(id)`\nHàm trả về `{ value, editable }` từ `getValue()` và `getEditable()`. Nếu không có control (kết quả là undefined), ném lỗi có chứa id. Hàm trong `evaluate` chạy ở thế giới khác: nó không thấy biến bên ngoài và chỉ trả về được dữ liệu thuần.',
        en: 'Write `readControl(page, id)` with `page.evaluate`. In the browser, get the control with:\n`sap.ui.require("sap/ui/core/Element").getElementById(id)`\nThe function returns `{ value, editable }` from `getValue()` and `getEditable()`. If there is no control (the result is undefined), throw an error that contains the id. The function inside `evaluate` runs in another world: it does not see outside variables and can return only plain data.',
      },
      starter: `import type { Page } from '@playwright/test';

interface ControlState {
  value: string;
  editable: boolean;
}

async function readControl(page: Page, id: string): Promise<ControlState> {
  throw new Error('not written yet');
}
`,
      solution: `import type { Page } from '@playwright/test';

interface ControlState {
  value: string;
  editable: boolean;
}

async function readControl(page: Page, id: string): Promise<ControlState> {
  const state = await page.evaluate((controlId) => {
    const Element = (window as any).sap.ui.require('sap/ui/core/Element');
    const control = Element.getElementById(controlId);
    return control ? { value: control.getValue(), editable: control.getEditable() } : null;
  }, id);
  if (!state) throw new Error(\`UI5 control "\${id}" was not found\`);
  return state;
}
`,
      checks: [
        {
          name: { vi: 'Đọc được giá trị và trạng thái', en: 'Reads the value and the state' },
          async run({ readControl }, { expect }) {
            const control = { getValue: () => '5', getEditable: () => true };
            const Element = { getElementById: (id) => (id === 'qty' ? control : undefined) };
            const sap = { ui: { require: () => Element } };
            // like Playwright: the function travels as text, the data as a plain copy
            const page = {
              evaluate: async (fn, arg) =>
                structuredClone(
                  await new Function('sap', 'window', `return (${fn})`)(sap, { sap })(structuredClone(arg)),
                ),
            };
            expect(await readControl(page, 'qty')).toEqual({ value: '5', editable: true });
          },
        },
        {
          name: { vi: 'Ô bị khoá và ô trống vẫn đọc đúng', en: 'Locked and empty fields are read correctly' },
          hidden: true,
          async run({ readControl }, { expect }) {
            const control = { getValue: () => '', getEditable: () => false };
            const sap = { ui: { require: () => ({ getElementById: () => control }) } };
            const page = {
              evaluate: async (fn, arg) =>
                structuredClone(
                  await new Function('sap', 'window', `return (${fn})`)(sap, { sap })(structuredClone(arg)),
                ),
            };
            expect(await readControl(page, 'note')).toEqual({ value: '', editable: false });
          },
        },
        {
          name: {
            vi: 'Không có control thì lỗi chứa id',
            en: 'A missing control gives an error with the id',
          },
          hidden: true,
          async run({ readControl }, { expect }) {
            const sap = { ui: { require: () => ({ getElementById: () => undefined }) } };
            const page = {
              evaluate: async (fn, arg) =>
                structuredClone(
                  await new Function('sap', 'window', `return (${fn})`)(sap, { sap })(structuredClone(arg)),
                ),
            };
            await expect(readControl(page, 'orderNote')).rejects.toThrow('orderNote');
          },
        },
      ],
    },
    {
      id: 'fix-verdict',
      type: 'bug',
      points: 10,
      lesson: 'L39',
      exports: ['overall'],
      title: { vi: 'Sửa verdict quá lạc quan', en: 'Fix the verdict that is too optimistic' },
      text: {
        vi: '`overall` gộp kết quả của nhiều case. Thứ tự xấu nhất trước: ERROR, FAIL, BLOCKED, INCONCLUSIVE, PASS. Hiện nó trả về PASS khi không có case nào chạy, và gộp BLOCKED vào FAIL. Hãy sửa: danh sách rỗng là ERROR, còn lại lấy trạng thái xấu nhất.',
        en: '`overall` combines the results of many cases. From worst to best: ERROR, FAIL, BLOCKED, INCONCLUSIVE, PASS. Now it returns PASS when no case ran, and it turns BLOCKED into FAIL. Fix it: an empty list is ERROR, otherwise return the worst status.',
      },
      starter: `type Verdict = 'ERROR' | 'FAIL' | 'BLOCKED' | 'INCONCLUSIVE' | 'PASS';

function overall(list: Verdict[]): Verdict {
  return list.every((v) => v === 'PASS') ? 'PASS' : 'FAIL';
}
`,
      solution: `type Verdict = 'ERROR' | 'FAIL' | 'BLOCKED' | 'INCONCLUSIVE' | 'PASS';
const WORST_FIRST: Verdict[] = ['ERROR', 'FAIL', 'BLOCKED', 'INCONCLUSIVE', 'PASS'];

function overall(list: Verdict[]): Verdict {
  return WORST_FIRST.find((v) => list.includes(v)) ?? 'ERROR';
}
`,
      checks: [
        {
          name: { vi: 'Toàn PASS là PASS, có FAIL là FAIL', en: 'All PASS is PASS, with a FAIL it is FAIL' },
          gate: true,
          run({ overall }, { expect }) {
            expect(overall(['PASS', 'PASS'])).toBe('PASS');
            expect(overall(['PASS', 'FAIL', 'BLOCKED'])).toBe('FAIL');
          },
        },
        {
          name: { vi: 'Danh sách rỗng là ERROR', en: 'An empty list is ERROR' },
          run({ overall }, { expect }) {
            expect(overall([])).toBe('ERROR');
          },
        },
        {
          name: { vi: 'Lấy đúng trạng thái xấu nhất', en: 'Returns the worst status' },
          hidden: true,
          run({ overall }, { expect }) {
            expect(overall(['PASS', 'BLOCKED', 'INCONCLUSIVE'])).toBe('BLOCKED');
            expect(overall(['INCONCLUSIVE', 'PASS'])).toBe('INCONCLUSIVE');
            expect(overall(['FAIL', 'ERROR'])).toBe('ERROR');
          },
        },
      ],
    },
    {
      id: 'fix-silent-select',
      type: 'bug',
      points: 10,
      lesson: 'L36',
      exports: ['selectKeys'],
      title: { vi: 'Sửa helper bỏ qua giá trị thiếu', en: 'Fix the helper that skips missing values' },
      text: {
        vi: '`selectKeys` chọn nhiều giá trị trong một danh sách. Khi một mã không tồn tại, nó lặng lẽ bỏ qua, và test pass dù chọn thiếu. Hãy sửa: có mã nào thiếu thì ném lỗi nêu tất cả các mã thiếu, và không chọn gì cả.',
        en: '`selectKeys` selects several values in a list. When a key does not exist, it skips it silently, and the test passes although a value is missing. Fix it: if any key is missing, throw an error that names all missing keys, and select nothing.',
      },
      starter: `interface ListBox {
  available: string[];
  selected: string[];
}

function selectKeys(list: ListBox, keys: string[]): void {
  list.selected = list.available.filter((key) => keys.includes(key));
}
`,
      solution: `interface ListBox {
  available: string[];
  selected: string[];
}

function selectKeys(list: ListBox, keys: string[]): void {
  const missing = keys.filter((key) => !list.available.includes(key));
  if (missing.length) throw new Error(\`Missing keys: \${missing.join(', ')}\`);
  list.selected = [...keys];
}
`,
      checks: [
        {
          name: { vi: 'Chọn được các mã có thật', en: 'Selects keys that exist' },
          gate: true,
          run({ selectKeys }, { expect }) {
            const list = { available: ['A', 'B', 'C'], selected: [] };
            selectKeys(list, ['A', 'C']);
            expect([...list.selected].sort()).toEqual(['A', 'C']);
          },
        },
        {
          name: { vi: 'Nêu tất cả các mã thiếu', en: 'Names all missing keys' },
          run({ selectKeys }, { expect }) {
            const list = { available: ['A'], selected: [] };
            let message = 'no error was thrown';
            try {
              selectKeys(list, ['A', 'X9', 'Y8']);
            } catch (error) {
              message = error.message;
            }
            expect(message).toContain('X9');
            expect(message).toContain('Y8');
          },
        },
        {
          name: {
            vi: 'Khi lỗi thì lựa chọn cũ giữ nguyên',
            en: 'After an error the old selection is unchanged',
          },
          hidden: true,
          run({ selectKeys }, { expect }) {
            const list = { available: ['A', 'B'], selected: ['B'] };
            expect(() => selectKeys(list, ['A', 'X9'])).toThrow();
            expect(list.selected).toEqual(['B']);
          },
        },
      ],
    },
  ],
};
