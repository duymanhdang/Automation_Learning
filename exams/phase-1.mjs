// Exam of phase 1. The format is described in README.md ("Exams").
export default {
  minutes: 90,
  questions: [
    {
      lesson: 'L02',
      text: {
        vi: 'Bạn sửa `config.ts`, chạy `git add config.ts`, rồi sửa tiếp file đó và chạy `git commit`. Commit chứa gì?',
        en: 'You change `config.ts`, run `git add config.ts`, change the file again and run `git commit`. What is in the commit?',
      },
      options: [
        { vi: 'Nội dung lúc chạy `git add`', en: 'The content at the time of `git add`' },
        { vi: 'Nội dung mới nhất trong file', en: 'The latest content of the file' },
        {
          vi: 'Không có gì, vì file đã đổi sau `git add`',
          en: 'Nothing, because the file changed after `git add`',
        },
      ],
      answer: 0,
      why: {
        vi: '`git add` chụp lại nội dung tại thời điểm đó. Phần sửa sau cần `git add` lần nữa.',
        en: '`git add` takes a snapshot at that moment. Later changes need another `git add`.',
      },
    },
    {
      lesson: 'L03',
      text: { vi: 'Biểu thức nào cho kết quả `true`?', en: 'Which expression is `true`?' },
      options: ["'5' === 5", "Number('') === 0", 'NaN === NaN', '[] === []'],
      answer: 1,
      why: {
        vi: "`Number('')` là 0, một cái bẫy khi đọc ô trống. `===` không đổi kiểu, `NaN` không bằng chính nó, và hai mảng khác nhau là hai object khác nhau.",
        en: "`Number('')` is 0, a trap when you read an empty field. `===` does not convert types, `NaN` is not equal to itself, and two arrays are two different objects.",
      },
    },
    {
      lesson: 'L03',
      text: {
        vi: '`const retries = options.retries ?? 2`. Khi `options.retries` là 0 thì `retries` bằng mấy?',
        en: '`const retries = options.retries ?? 2`. What is `retries` when `options.retries` is 0?',
      },
      options: ['2', '0', 'undefined'],
      answer: 1,
      why: {
        vi: '`??` chỉ dùng giá trị thay thế khi bên trái là null hoặc undefined. Với `||` kết quả sẽ là 2.',
        en: '`??` uses the fallback only when the left side is null or undefined. With `||` the result would be 2.',
      },
    },
    {
      lesson: 'L05',
      text: {
        vi: 'Cần biết có ít nhất một test nào bị fail hay không. Dùng hàm nào gọn và đúng ý nhất?',
        en: 'You need to know whether at least one test failed. Which method says this most directly?',
      },
      options: ['`map`', '`some`', '`every`', '`forEach`'],
      answer: 1,
      why: {
        vi: '`some` trả về true ngay khi gặp phần tử đầu tiên thoả điều kiện.',
        en: '`some` returns true as soon as one element meets the condition.',
      },
    },
    {
      lesson: 'L05',
      text: {
        vi: '`const b = a; b.push(4);` với `a` là `[1, 2, 3]`. Sau đó `a.length` bằng mấy?',
        en: '`const b = a; b.push(4);` where `a` is `[1, 2, 3]`. What is `a.length` afterwards?',
      },
      options: ['3', '4', { vi: 'Lỗi, vì `b` là const', en: 'An error, because `b` is const' }],
      answer: 1,
      why: {
        vi: '`b` và `a` trỏ tới cùng một mảng. Muốn bản sao thì viết `[...a]`.',
        en: '`b` and `a` point to the same array. Write `[...a]` for a copy.',
      },
    },
    {
      lesson: 'L07',
      text: {
        vi: 'Kiểu nào chặn được lỗi gõ nhầm `status = "faild"` ngay khi viết code?',
        en: 'Which type catches the mistake `status = "faild"` while you write the code?',
      },
      options: ['`string`', "`'passed' | 'failed'`", '`any`'],
      answer: 1,
      why: {
        vi: 'Kiểu hợp của các chuỗi cố định chỉ nhận đúng các giá trị được liệt kê.',
        en: 'A union of fixed strings accepts only the listed values.',
      },
    },
    {
      lesson: 'L08',
      text: {
        vi: 'Vì sao dữ liệu từ `JSON.parse` nên được khai báo là `unknown` chứ không phải `any`?',
        en: 'Why should data from `JSON.parse` be declared as `unknown` and not `any`?',
      },
      options: [
        { vi: '`unknown` chạy nhanh hơn', en: '`unknown` runs faster' },
        {
          vi: '`unknown` buộc bạn kiểm tra trước khi dùng',
          en: '`unknown` makes you check the value before you use it',
        },
        {
          vi: '`unknown` tự đổi dữ liệu sang đúng kiểu',
          en: '`unknown` converts the data to the right type',
        },
      ],
      answer: 1,
      why: {
        vi: 'Kiểu không tồn tại khi chạy. `unknown` chỉ nhắc bạn phải thu hẹp kiểu bằng một phép kiểm tra thật.',
        en: 'Types do not exist at run time. `unknown` only makes you narrow the type with a real check.',
      },
    },
    {
      lesson: 'L10',
      text: {
        vi: 'Hàm `load()` là async. `const data = load(); console.log(data.name)` in ra gì?',
        en: 'The function `load()` is async. What does `const data = load(); console.log(data.name)` print?',
      },
      options: [
        { vi: 'Tên trong dữ liệu', en: 'The name from the data' },
        'undefined',
        { vi: 'Không in gì, vì chương trình chờ', en: 'Nothing, because the program waits' },
      ],
      answer: 1,
      why: {
        vi: 'Thiếu `await` nên `data` là một Promise, và Promise không có thuộc tính `name`.',
        en: 'Without `await`, `data` is a Promise, and a Promise has no property `name`.',
      },
    },
    {
      lesson: 'L11',
      text: {
        vi: 'Ba yêu cầu độc lập, mỗi cái 1 giây. Cách nào chạy hết khoảng 1 giây và báo lỗi nếu có cái hỏng?',
        en: 'Three independent requests take 1 second each. Which way takes about 1 second and reports an error if one fails?',
      },
      options: [
        '`for (const r of requests) await r()`',
        '`await Promise.all(requests.map((r) => r()))`',
        '`requests.forEach(async (r) => await r())`',
      ],
      answer: 1,
      why: {
        vi: '`Promise.all` chạy song song và reject nếu một cái lỗi. `forEach` không chờ, nên lỗi bị rơi mất.',
        en: '`Promise.all` runs them in parallel and rejects if one fails. `forEach` does not wait, so errors get lost.',
      },
    },
    {
      lesson: 'L12',
      text: {
        vi: 'Dữ liệu thường có sau 1–8 giây. Cách chờ nào tốt nhất?',
        en: 'Data usually arrives after 1–8 seconds. What is the best way to wait?',
      },
      options: [
        { vi: 'Dừng cố định 8 giây', en: 'A fixed pause of 8 seconds' },
        {
          vi: 'Dừng cố định 3 giây rồi chạy lại nếu fail',
          en: 'A fixed pause of 3 seconds and a retry on failure',
        },
        {
          vi: 'Hỏi lại đều đặn, dừng ngay khi có dữ liệu, có giới hạn thời gian',
          en: 'Ask again at short intervals, stop as soon as the data is there, with a time limit',
        },
      ],
      answer: 2,
      why: {
        vi: 'Chờ theo điều kiện vừa nhanh khi hệ thống nhanh, vừa kiên nhẫn khi hệ thống chậm, và luôn có điểm dừng.',
        en: 'Waiting for a condition is fast when the system is fast, patient when it is slow, and it always ends.',
      },
    },
  ],
  tasks: [
    {
      id: 'summary',
      type: 'code',
      points: 25,
      lesson: 'L05',
      title: { vi: 'Tổng hợp kết quả test', en: 'Summarize test results' },
      text: {
        vi: 'Viết hàm `summarize(results)`. Trả về object gồm:\n• `total`: số test\n• `failed`: tên các test fail, xếp theo bảng chữ cái\n• `passRate`: tỉ lệ pass theo phần trăm, làm tròn đến số nguyên. Test `skipped` không được tính vào tỉ lệ. Không có test nào được chạy thì là 0.\nKhông làm thay đổi mảng đầu vào.',
        en: 'Write the function `summarize(results)`. It returns an object with:\n• `total`: the number of tests\n• `failed`: the names of failed tests in alphabetical order\n• `passRate`: the pass rate in percent, rounded to a whole number. `skipped` tests do not count for the rate. If no test ran, it is 0.\nDo not change the input array.',
      },
      exports: ['summarize'],
      starter: `interface TestResult {
  name: string;
  status: 'passed' | 'failed' | 'skipped';
}

interface Summary {
  total: number;
  failed: string[];
  passRate: number;
}

function summarize(results: TestResult[]): Summary {
  return { total: -1, failed: ['?'], passRate: -1 };
}
`,
      solution: `interface TestResult {
  name: string;
  status: 'passed' | 'failed' | 'skipped';
}

interface Summary {
  total: number;
  failed: string[];
  passRate: number;
}

function summarize(results: TestResult[]): Summary {
  const ran = results.filter((r) => r.status !== 'skipped');
  const failed = ran.filter((r) => r.status === 'failed').map((r) => r.name).sort();
  const passRate = ran.length ? Math.round(((ran.length - failed.length) / ran.length) * 100) : 0;
  return { total: results.length, failed, passRate };
}
`,
      checks: [
        {
          name: { vi: 'Đếm đúng `total` và `failed`', en: '`total` and `failed` are correct' },
          run({ summarize }, { expect }) {
            const result = summarize([
              { name: 'pay', status: 'failed' },
              { name: 'login', status: 'passed' },
              { name: 'cart', status: 'failed' },
            ]);
            expect(result.total, 'total').toBe(3);
            expect(result.failed, 'failed').toEqual(['cart', 'pay']);
          },
        },
        {
          name: { vi: '2 pass trên 3 test là 67%', en: '2 passed of 3 tests is 67%' },
          run({ summarize }, { expect }) {
            const statuses = ['passed', 'passed', 'failed'];
            const results = statuses.map((status, i) => ({ name: `t${i}`, status }));
            expect(summarize(results).passRate, 'passRate').toBe(67);
          },
        },
        {
          name: { vi: '`skipped` không làm giảm tỉ lệ', en: '`skipped` does not lower the rate' },
          hidden: true,
          run({ summarize }, { expect }) {
            const statuses = ['passed', 'skipped', 'skipped', 'failed'];
            const results = statuses.map((status, i) => ({ name: `t${i}`, status }));
            expect(summarize(results).passRate, 'passRate').toBe(50);
            expect(summarize(results).total, 'total').toBe(4);
          },
        },
        {
          name: {
            vi: 'Danh sách rỗng hoặc toàn `skipped` cho 0',
            en: 'An empty or fully skipped list gives 0',
          },
          hidden: true,
          run({ summarize }, { expect }) {
            expect(summarize([]), 'empty list').toEqual({ total: 0, failed: [], passRate: 0 });
            expect(summarize([{ name: 'a', status: 'skipped' }]).passRate, 'all skipped').toBe(0);
          },
        },
        {
          name: { vi: 'Không đổi mảng đầu vào', en: 'The input array stays the same' },
          hidden: true,
          run({ summarize }, { expect }) {
            const input = Object.freeze([
              Object.freeze({ name: 'b', status: 'failed' }),
              Object.freeze({ name: 'a', status: 'failed' }),
            ]);
            expect(summarize(input).failed, 'failed').toEqual(['a', 'b']);
          },
        },
      ],
    },
    {
      id: 'wait-until',
      type: 'code',
      points: 25,
      lesson: 'L12',
      title: { vi: 'Hàm chờ theo điều kiện', en: 'Wait for a condition' },
      text: {
        vi: 'Viết hàm `waitUntil(check, timeoutMs, intervalMs)`:\n• Gọi `check()` ngay lập tức, rồi gọi lại mỗi `intervalMs` cho đến khi nó trả về `true`.\n• Nếu `check()` ném lỗi thì coi như chưa đạt và thử tiếp.\n• Hết `timeoutMs` mà chưa đạt thì ném lỗi có chữ `timeout`. Nếu lần thử cuối có lỗi, thông báo phải chứa cả nội dung lỗi đó.\n• `check` có thể là hàm async.',
        en: 'Write the function `waitUntil(check, timeoutMs, intervalMs)`:\n• Call `check()` at once, then again every `intervalMs` until it returns `true`.\n• If `check()` throws, treat it as "not yet" and try again.\n• If `timeoutMs` passes without success, throw an error that contains the word `timeout`. If the last attempt threw, the message must also contain the text of that error.\n• `check` may be async.',
      },
      exports: ['waitUntil'],
      starter: `async function waitUntil(
  check: () => boolean | Promise<boolean>,
  timeoutMs: number,
  intervalMs: number,
): Promise<void> {
  throw new Error('not written yet');
}
`,
      solution: `async function waitUntil(
  check: () => boolean | Promise<boolean>,
  timeoutMs: number,
  intervalMs: number,
): Promise<void> {
  const end = Date.now() + timeoutMs;
  let lastError = '';
  while (true) {
    try {
      if (await check()) return;
      lastError = '';
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    if (Date.now() + intervalMs > end) throw new Error(\`timeout after \${timeoutMs} ms \${lastError}\`);
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}
`,
      checks: [
        {
          name: {
            vi: 'Dừng khi điều kiện đạt ở lần thứ 3',
            en: 'Stops when the condition is met on the 3rd try',
          },
          async run({ waitUntil }, { expect }) {
            let calls = 0;
            await waitUntil(() => ++calls === 3, 1000, 10);
            expect(calls, 'calls').toBe(3);
          },
        },
        {
          name: { vi: 'Ném lỗi `timeout` khi hết giờ', en: 'Throws `timeout` when time is up' },
          async run({ waitUntil }, { expect }) {
            await expect(waitUntil(() => false, 60, 10)).rejects.toThrow(/timeout/i);
          },
        },
        {
          name: { vi: 'Chờ được hàm async', en: 'Works with an async check' },
          hidden: true,
          async run({ waitUntil }, { expect, sleep }) {
            let calls = 0;
            const check = async () => {
              await sleep(5);
              return ++calls === 2;
            };
            await waitUntil(check, 1000, 10);
            expect(calls, 'calls').toBe(2);
          },
        },
        {
          name: { vi: 'Thử tiếp sau khi `check` ném lỗi', en: 'Tries again after `check` throws' },
          hidden: true,
          async run({ waitUntil }, { expect }) {
            let calls = 0;
            const check = () => {
              if (++calls < 3) throw new Error('not ready');
              return true;
            };
            await waitUntil(check, 1000, 10);
            expect(calls, 'calls').toBe(3);
          },
        },
        {
          name: {
            vi: 'Thông báo hết giờ chứa lỗi cuối cùng',
            en: 'The timeout message contains the last error',
          },
          hidden: true,
          async run({ waitUntil }, { expect }) {
            const check = () => {
              throw new Error('server 503');
            };
            let message = '';
            await waitUntil(check, 50, 10).catch((error) => (message = error.message));
            expect(message).toMatch(/timeout/i);
            expect(message).toContain('server 503');
          },
        },
      ],
    },
    {
      id: 'fix-price',
      type: 'bug',
      points: 10,
      lesson: 'L06',
      title: { vi: 'Sửa hàm đọc giá tiền', en: 'Fix the price reader' },
      text: {
        vi: '`parsePrice` đọc giá trên màn hình, ví dụ `$1,234.50`. Hàm chạy đúng với giá nhỏ nhưng sai với giá lớn, và trả về `NaN` khi không có giá. Hãy sửa để giá lớn đọc đúng, và ném lỗi có chứa đoạn văn bản gốc khi không tìm thấy số.',
        en: '`parsePrice` reads a price from the screen, for example `$1,234.50`. It works for small prices but not for large ones, and it returns `NaN` when there is no price. Make it read large prices correctly, and throw an error that contains the original text when there is no number.',
      },
      exports: ['parsePrice'],
      starter: `function parsePrice(text: string): number {
  return Number(text.replace('$', '').replace(',', ''));
}
`,
      solution: `function parsePrice(text: string): number {
  const match = /\\d[\\d,]*(\\.\\d+)?/.exec(text);
  if (!match) throw new Error(\`No price in "\${text}"\`);
  return Number(match[0].replaceAll(',', ''));
}
`,
      checks: [
        {
          name: { vi: 'Giá nhỏ vẫn đúng', en: 'Small prices still work' },
          gate: true,
          run({ parsePrice }, { expect }) {
            expect(parsePrice('$29.99')).toBe(29.99);
            expect(parsePrice('$1,234.50')).toBe(1234.5);
          },
        },
        {
          name: { vi: '`$1,234,567.80` đọc đúng', en: '`$1,234,567.80` is read correctly' },
          run({ parsePrice }, { expect }) {
            expect(parsePrice('$1,234,567.80')).toBe(1234567.8);
          },
        },
        {
          name: {
            vi: 'Không có số thì ném lỗi kèm văn bản gốc',
            en: 'No number: throws with the original text',
          },
          hidden: true,
          run({ parsePrice }, { expect }) {
            expect(() => parsePrice('Contact us')).toThrow('Contact us');
            expect(() => parsePrice('$')).toThrow('$');
          },
        },
      ],
    },
    {
      id: 'fix-save-all',
      type: 'bug',
      points: 10,
      lesson: 'L11',
      title: { vi: 'Sửa lỗi bất đồng bộ', en: 'Fix the async bug' },
      text: {
        vi: '`saveAll` phải lưu từng đơn theo đúng thứ tự, đơn trước xong mới đến đơn sau, rồi trả về số đơn đã lưu. Hiện nó luôn trả về 0, và lỗi khi lưu không đến được nơi gọi. Hãy sửa.',
        en: '`saveAll` must save the orders one by one in order, each after the previous one has finished, and return how many were saved. Now it always returns 0, and an error while saving never reaches the caller. Fix it.',
      },
      exports: ['saveAll'],
      starter: `async function saveAll(
  orders: string[],
  save: (order: string) => Promise<void>,
): Promise<number> {
  let saved = 0;
  orders.forEach(async (order) => {
    await save(order);
    saved++;
  });
  return saved;
}
`,
      solution: `async function saveAll(
  orders: string[],
  save: (order: string) => Promise<void>,
): Promise<number> {
  let saved = 0;
  for (const order of orders) {
    await save(order);
    saved++;
  }
  return saved;
}
`,
      checks: [
        {
          name: { vi: 'Trả về đúng số đơn đã lưu', en: 'Returns the number of saved orders' },
          async run({ saveAll }, { expect, sleep }) {
            expect(await saveAll(['A', 'B', 'C'], () => sleep(5))).toBe(3);
          },
        },
        {
          name: { vi: 'Lưu lần lượt, không chồng lên nhau', en: 'Saves one at a time, without overlap' },
          hidden: true,
          async run({ saveAll }, { expect, sleep }) {
            const log = [];
            const delays = { A: 30, B: 10, C: 1 };
            await saveAll(['A', 'B', 'C'], async (order) => {
              log.push(`start ${order}`);
              await sleep(delays[order]);
              log.push(`end ${order}`);
            });
            expect(log).toEqual(['start A', 'end A', 'start B', 'end B', 'start C', 'end C']);
          },
        },
        {
          name: { vi: 'Lỗi khi lưu đến được nơi gọi', en: 'An error while saving reaches the caller' },
          hidden: true,
          async run({ saveAll }, { expect }) {
            const save = async (order) => {
              if (order === 'B') throw new Error('cannot save B');
            };
            await expect(saveAll(['A', 'B'], save)).rejects.toThrow('cannot save B');
          },
        },
      ],
    },
  ],
};
