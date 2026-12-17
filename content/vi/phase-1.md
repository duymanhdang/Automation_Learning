# L01 | Công cụ và cấu trúc một dự án | 3 giờ
@goal
- Giải thích được vai trò của Node.js, npm, `package.json`, `package-lock.json`, `tsconfig.json`.
- Tự tạo một dự án Playwright và chạy test đầu tiên.
- Đọc được lỗi cài đặt cơ bản thay vì xoá đi làm lại.
@theory
Trình duyệt có sẵn bộ máy chạy JavaScript. **Node.js** đem bộ máy đó ra ngoài trình duyệt, nhờ vậy máy tính của bạn chạy được file `.js`. Playwright là một chương trình Node.js: code test chạy trong Node, rồi *ra lệnh* cho trình duyệt. Hãy nhớ ranh giới này, vì nó giải thích rất nhiều thứ ở Phase 5.

| Thành phần | Nhiệm vụ | Có commit lên Git không? |
|---|---|---|
| `package.json` | Tên dự án, lệnh tắt (`scripts`), danh sách thư viện | Có |
| `package-lock.json` | Khoá chính xác phiên bản của mọi thư viện | Có |
| `node_modules/` | Thư viện đã tải về | Không |
| `tsconfig.json` | Luật kiểm tra TypeScript | Có |
| `playwright.config.ts` | Cách chạy test: thư mục, timeout, trình duyệt | Có |

**`npm install` khác `npm ci`.** `npm install` có thể cập nhật lock file. `npm ci` xoá `node_modules` và cài đúng y lock file. Khi lấy dự án của người khác về, hoặc chạy trên CI, hãy dùng `npm ci`.

**TypeScript** là JavaScript cộng thêm kiểu dữ liệu. Playwright tự chuyển TypeScript thành JavaScript khi chạy, nhưng **không kiểm tra kiểu**. Vì vậy test vẫn có thể chạy dù code sai kiểu. Muốn kiểm tra, bạn phải gọi `npx tsc --noEmit`, và thư mục gốc phải có `tsconfig.json`.
@code
Tạo dự án mới. Hãy cài Node.js bản LTS mới nhất trước; Playwright hiện cần Node 22 trở lên.

```bash
mkdir pw-practice
cd pw-practice
npm init playwright@latest     # chọn TypeScript, thư mục tests
npm install -D typescript      # để có lệnh tsc
npx playwright test            # chạy toàn bộ test
npx playwright show-report     # mở báo cáo HTML
```

Lệnh khởi tạo để trống phần `scripts`. Hãy sửa `package.json` thành dạng tối giản như sau:

```json
{
  "name": "pw-practice",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "playwright test",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "@playwright/test": "^1.66.0",
    "@types/node": "^26.6.12",
    "typescript": "^6.0.3"
  }
}
```

- `scripts`: gõ `npm run typecheck` thay cho lệnh dài.
- `devDependencies`: thư viện chỉ cần khi phát triển và test.
- `"type": "module"`: Node hiểu `import` / `export` trong mọi file của dự án.
- `^1.66.0`: cho phép bản mới hơn trong cùng major (1.x). Ghi `1.66.0` nếu muốn cố định.
- `typescript` dùng bản 6: bản 7 đã có, nhưng công cụ kiểm tra code ở bài L41 chưa hỗ trợ.

Lệnh khởi tạo cũng **không** tạo `tsconfig.json`. Thiếu file này, `npx tsc --noEmit` chỉ in phần trợ giúp và không kiểm tra gì. Hãy tự tạo nó ở thư mục gốc:

```json
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "types": ["node"],
    "moduleDetection": "force",
    "allowImportingTsExtensions": true
  }
}
```

- `strict`: bật nhóm luật kiểm tra chặt. TypeScript 6 trở lên bật sẵn; ghi ra để ai đọc cũng thấy.
- `types`: cho TypeScript biết `process`, `node:fs` và các phần khác của Node. Từ TypeScript 6, bạn phải khai báo rõ.
- `moduleDetection`: coi mỗi file là một module riêng, nên hai file bài tập được phép dùng trùng tên biến.
- `allowImportingTsExtensions`: cho phép `import` kèm đuôi `.ts`. Bạn sẽ cần ở bài L09.

Để chạy một file luyện tập không cần trình duyệt, gọi thẳng Node (22.18 trở lên). Giống Playwright, Node chỉ bỏ phần kiểu đi chứ không kiểm tra kiểu:

```bash
node src/practice.ts
```

Test đầu tiên, `tests/first.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('trang chủ có đúng tiêu đề', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await expect(page).toHaveTitle('Swag Labs');
});
```

1. `import` lấy hai công cụ `test` và `expect` từ thư viện.
2. `test(tên, hàm)` đăng ký một test. Playwright sẽ gọi hàm đó sau.
3. `{ page }` là một tab trình duyệt mới, Playwright chuẩn bị sẵn cho bạn.
4. `await` nghĩa là chờ bước này xong rồi mới sang bước sau.
@practice
[B] Tạo dự án `pw-practice`, chạy test mẫu, mở báo cáo HTML và chỉ ra thời gian chạy của từng test.
[I] Cố tình xoá một dấu phẩy trong `package.json` rồi chạy `npm test`. Đọc lỗi, ghi lại: lỗi ở file nào, dòng nào, vì sao. Sau đó sửa lại.
?? Tìm chữ `JSON` và `position` hoặc `line` trong thông báo. Lỗi thật thường nằm ngay *trước* vị trí được báo.
[A] Mở một framework thật mà bạn có. Với mỗi file ở thư mục gốc, viết một câu: file này để làm gì, và xoá đi thì hỏng điều gì.
@quiz
Q: Đồng nghiệp gửi bạn một dự án có sẵn lock file. Lệnh nào an toàn nhất để cài?
- npm install
* npm ci
- npm update
> `npm ci` cài đúng phiên bản trong lock file, nên bạn và đồng nghiệp chạy cùng một bộ thư viện.
Q: Test chạy PASS nghĩa là code không có lỗi kiểu TypeScript?
- Đúng
* Sai
> Playwright chỉ chuyển đổi TypeScript, không kiểm tra kiểu. Cần chạy `tsc --noEmit` riêng.
@real
Trong framework thật, `scripts` là "cửa vào" cho người mới: `npm run login`, `npm test`, `npm run report`. Đồng nghiệp không cần nhớ lệnh dài, và CI gọi đúng các lệnh đó.
@summary
- Node chạy code test, trình duyệt chạy trang web. Đó là hai nơi khác nhau.
- Lock file phải được commit. `node_modules` thì không.
- Chạy test và kiểm tra kiểu là hai việc riêng.
@more
- [Playwright: Installation](https://playwright.dev/docs/intro): yêu cầu hệ thống, các file được tạo và lệnh chạy đầu tiên
- [Playwright: TypeScript](https://playwright.dev/docs/test-typescript): vì sao Playwright không kiểm tra kiểu, và nó đọc phần nào của `tsconfig.json`
- [npm ci](https://docs.npmjs.com/cli/commands/npm-ci): danh sách đầy đủ điểm khác với `npm install`
- [Node.js: Running TypeScript Natively](https://nodejs.org/learn/typescript/run-natively): cách Node chạy file `.ts` và giới hạn của nó

# L02 | Git cơ bản | 3 giờ
@goal
- Hiểu ba vùng của Git và biết file đang ở vùng nào.
- Tạo commit nhỏ, rõ nghĩa; xem lại lịch sử; hoàn tác an toàn.
- Không bao giờ đưa mật khẩu lên Git.
@theory
Git lưu các "ảnh chụp" của dự án. Một thay đổi đi qua ba vùng:

```text
Working directory  --git add-->  Staging area  --git commit-->  Repository
(đang sửa)                       (chọn để lưu)                  (đã lưu)
```

**Vì sao có staging?** Bạn có thể sửa 5 file nhưng chỉ lưu 2 file liên quan đến cùng một việc. Commit nhỏ và một ý giúp tìm lỗi và hoàn tác dễ hơn.

**Remote** (GitHub, GitLab) là bản sao trên server. `commit` chỉ lưu ở máy bạn. `push` mới đưa lên server.

**`.gitignore`** liệt kê file Git bỏ qua. Nó chỉ có tác dụng với file **chưa** được theo dõi. Nếu `.env` đã từng commit, thêm vào `.gitignore` là chưa đủ: mật khẩu vẫn nằm trong lịch sử, và bạn phải đổi mật khẩu đó.
@code
Chu trình hằng ngày:

```bash
git status                         # đang có thay đổi gì?
git diff                           # đã sửa gì mà chưa add?
git add tests/login.spec.ts        # chọn đúng file
git commit -m "Add negative login test"
git log --oneline -5               # 5 commit gần nhất
git push                           # đưa lên remote
```

Lần đầu push một nhánh mới, dùng `git push -u origin <branch>` để nối nhánh đó với remote. `git diff` không hiện file mới tạo; xem chúng bằng `git status`.

Hoàn tác:

| Tình huống | Lệnh | Rủi ro |
|---|---|---|
| Bỏ chọn file đã `add` | `git restore --staged <file>` | Không mất code |
| Bỏ thay đổi chưa `add` | `git restore <file>` | **Mất** thay đổi đó |
| Đảo ngược một commit đã push | `git revert <hash>` | An toàn, tạo commit mới |

**Cất tạm bằng `git stash`.** Bạn đang sửa dở thì phải chuyển sang việc gấp, và code chưa đủ tốt để commit. `git stash` cất các thay đổi đi và đưa thư mục về đúng commit gần nhất:

```bash
git stash push -u -m "half-done cart test"   # -u: cất cả file mới tạo
git stash list                               # đang cất những gì?
git stash pop                                # lấy lại bản cất gần nhất
```

Stash chỉ nằm ở máy bạn và rất dễ bị quên. Chỉ dùng cho khoảng ngắn; việc kéo dài thì hãy commit lên một nhánh riêng.

`.gitignore` cho dự án Playwright:

```text
node_modules/
test-results/
playwright-report/
.auth/
.env
```

```text bad
update code
fix
final final 2
```

```text good
Add locked-out user test
Fix cart badge locator after UI change
Move login steps into LoginPage
```
@practice
[B] Khởi tạo Git cho `pw-practice` bằng `git init`, bổ sung các dòng còn thiếu vào `.gitignore` mà Playwright đã tạo sẵn, rồi tạo 3 commit nhỏ, mỗi commit một ý.
[I] Sửa hai file cho hai việc khác nhau, nhưng tách thành hai commit riêng. Dùng `git diff --staged` để kiểm tra trước khi commit.
[A] Tạo file `.env` giả, cố tình commit (dùng `git add -f` nếu Git đang bỏ qua nó), rồi trả lời: xoá file ở commit sau có đủ an toàn không? Chứng minh bằng một lệnh Git.
?? Thử `git log --all -- .env`, rồi `git show <hash>:.env`.
@quiz
Q: Bạn đã commit nhưng đồng nghiệp chưa thấy code. Thiếu bước nào?
- git add
* git push
- git status
> Commit chỉ nằm ở máy bạn cho tới khi push.
Q: Mật khẩu đã bị push lên remote. Việc đầu tiên phải làm là gì?
- Thêm file vào .gitignore
- Xoá file rồi commit lại
* Đổi mật khẩu đó
> Hãy coi mật khẩu đã lộ. Dọn lịch sử là việc làm sau.
@real
Một commit tốt giúp trả lời câu hỏi "test này bắt đầu fail từ lúc nào?". Bạn so sánh commit trước và sau, thay vì đọc lại toàn bộ dự án.
@summary
- Working → staging → repository → remote.
- Luôn xem `git diff` trước khi commit.
- Mật khẩu đã vào Git là mật khẩu đã lộ.
@more
- [Pro Git: What is Git?](https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F): hình vẽ ba trạng thái và ý tưởng "ảnh chụp"
- [Pro Git: Undoing Things](https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things): các cách hoàn tác, và cách nào làm mất code
- [git stash](https://git-scm.com/docs/git-stash): các tuỳ chọn và tình huống dùng mẫu
- [gitignore](https://git-scm.com/docs/gitignore): cú pháp mẫu và cách ngừng theo dõi một file

# L03 | Giá trị, biến và phép so sánh | 4 giờ
@goal
- Phân biệt các kiểu `string`, `number`, `boolean`, `null`, `undefined`.
- Dự đoán đúng kết quả của `===`, truthy/falsy, `?.` và `??`.
- Nhận ra những so sánh có thể tạo ra PASS giả.
@theory
**Biến** là tên gắn với một giá trị. Dùng `const` theo mặc định. Chỉ dùng `let` khi cần gán lại. Không dùng `var`.

| Kiểu | Ví dụ | Ghi nhớ |
|---|---|---|
| `string` | `'0001'` | Chữ, giữ nguyên số 0 ở đầu |
| `number` | `1` | Số, không có số 0 ở đầu |
| `boolean` | `true` | Đúng / sai |
| `undefined` | | Chưa có giá trị |
| `null` | `null` | Cố ý để trống |

Mọi đoạn chữ đọc từ màn hình đều là **string**. Giá tiền `'29.99'` phải được đổi sang số trước khi so sánh lớn nhỏ.

**`===` so sánh cả kiểu lẫn giá trị.** `==` tự đổi kiểu nên dễ gây bất ngờ. Luôn dùng `===`.

**Truthy / falsy.** Trong `if`, các giá trị sau bị coi là sai: `false`, `0`, `''`, `null`, `undefined`, `NaN` (và vài giá trị hiếm gặp như `-0`, `0n`). Hầu như mọi giá trị khác đều là đúng, kể cả `'0'` và `[]`. Cạm bẫy: số lượng `0` là dữ liệu hợp lệ nhưng lại falsy.

**Hai toán tử rất hay gặp:**
- `a?.b`: nếu `a` là `null` hoặc `undefined` thì trả về `undefined`, không báo lỗi.
- `a ?? b`: dùng `b` chỉ khi `a` là `null` hoặc `undefined`. Khác với `||`, vốn thay cả `0` và `''`.
@code
```ts run
const fromScreen = '29.99';
console.log(typeof fromScreen);            // => string
console.log(Number(fromScreen) + 1);       // => 30.99
console.log(fromScreen + 1);               // => 29.991

const expectedCode: string = '0001';
const actualCode: string = '1';
console.log(expectedCode === actualCode);                  // => false
console.log(Number(expectedCode) === Number(actualCode));  // => true
```

Hai dòng cuối rất quan trọng với QA. Nếu mã sản phẩm là `0001`, đổi sang số trước khi so sánh sẽ **che mất bug** thiếu số 0.

```ts run
const stock = 0;
console.log(stock || 10);   // => 10
console.log(stock ?? 10);   // => 0

const user: { address?: { city: string } } = {};
console.log(user.address?.city);              // => undefined
console.log(user.address?.city ?? 'Không có'); // => Không có
```

Template string ghép chữ và giá trị:

```ts
const name = 'Backpack';
const price = 29.99;
const message = `${name} có giá $${price}`;
```

So sánh hai cách viết:

```ts bad
if (actualQty) {
  // số lượng 0 sẽ không bao giờ vào đây
  checkQuantity(actualQty);
}
```

```ts good
if (actualQty !== undefined) {
  checkQuantity(actualQty);
}
```
@practice
[B] Khai báo giá `'$29.99'` dạng chuỗi. Chuyển thành số `29.99` rồi cộng thêm thuế 8%.
?? Dùng `.replace('$', '')` trước khi gọi `Number(...)`.
[I] Viết bảng 8 dòng dự đoán kết quả `===` và truthy cho: `0`, `'0'`, `''`, `' '`, `null`, `undefined`, `NaN`, `'false'`. Sau đó chạy để kiểm chứng.
[A] Một hàm so sánh trong framework coi `'0001'` và `'1'` là bằng nhau. Nêu 2 trường dữ liệu mà điều này đúng, và 2 trường mà điều này tạo PASS giả.
?? Nghĩ đến giá tiền, số lượng, mã hàng, mã bưu điện.
@quiz
Q: Giá trị của `'' ?? 'mặc định'` là gì?
* Chuỗi rỗng
- 'mặc định'
- undefined
> `??` chỉ thay `null` và `undefined`. Chuỗi rỗng là một giá trị có thật.
Q: Vì sao `expect(priceText > 100)` là một kiểm tra nguy hiểm?
> Có hai lỗi. Thứ nhất, sau `expect(...)` không có matcher nào, nên nó không kiểm tra gì và không bao giờ FAIL. Thứ hai, `priceText` là string nên JavaScript ngầm đổi kiểu: `'$120' > 100` cho ra `false`, vì `'$120'` đổi sang số là `NaN`. `tsc` có báo lỗi so sánh string với number, nhưng Playwright vẫn chạy. Hãy làm sạch, đổi sang số, rồi viết `expect(price).toBeGreaterThan(100)`.
@real
Framework thường có một hàm chuẩn hoá giá trị trước khi so sánh, ví dụ coi `''`, `null` và `undefined` là cùng một "trống". Rất tiện, nhưng mỗi luật chuẩn hoá là một chỗ có thể che bug. Người viết test phải biết nó đang bỏ qua điều gì.
@summary
- Chữ đọc từ màn hình luôn là string.
- Dùng `===` và `??`; cẩn thận với `0` và `''`.
- Chuẩn hoá quá tay có thể tạo PASS giả.
@more
- [MDN: Data types and data structures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Data_structures): các kiểu dữ liệu và cách JavaScript tự đổi kiểu
- [MDN: Equality comparisons and sameness](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness): bảng so sánh `==` và `===` với từng kiểu
- [MDN: Falsy](https://developer.mozilla.org/en-US/docs/Glossary/Falsy): danh sách đầy đủ các giá trị falsy
- [MDN: Nullish coalescing (??)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing): khác biệt giữa `??` và `||`

# L04 | Điều kiện, vòng lặp và hàm | 5 giờ
@goal
- Viết `if`, `for...of` và hàm có tham số, giá trị trả về.
- Đọc hiểu arrow function và callback.
- Hiểu scope: biến sống ở đâu.
@theory
**Hàm** gom một việc lại dưới một cái tên. Hàm tốt nhận đầu vào qua tham số, trả kết quả bằng `return`, và chỉ làm một việc.

**Hàm thuần (pure function)** không đụng tới bên ngoài: cùng đầu vào luôn cho cùng đầu ra. Hàm thuần rất dễ kiểm tra, vì không cần trình duyệt. Hãy tách phần tính toán ra khỏi phần bấm màn hình.

**Arrow function** là cách viết ngắn. Ba cách sau làm cùng một việc:

```ts
function double1(n: number): number { return n * 2; }
const double2 = (n: number): number => { return n * 2; };
const double3 = (n: number) => n * 2;   // không có {} thì tự return
```

**Callback** là hàm được đưa vào hàm khác để gọi sau. `test('tên', async () => {...})` chính là callback: bạn đưa hàm, Playwright quyết định khi nào gọi.

**Scope.** Biến khai báo trong `{ }` chỉ sống trong đó. Hàm bên trong nhìn thấy biến bên ngoài; điều này gọi là **closure**.
@code
```ts run
type Status = 'PASS' | 'FAIL' | 'BLOCKED';

function verdict(expected: string, actual: string | undefined): Status {
  if (actual === undefined) return 'BLOCKED';   // thoát sớm
  return expected === actual ? 'PASS' : 'FAIL';
}

console.log(verdict('29.99', '29.99'));    // => PASS
console.log(verdict('29.99', '30.00'));    // => FAIL
console.log(verdict('29.99', undefined));  // => BLOCKED
```

- `: Status` sau dấu ngoặc là kiểu trả về. TypeScript báo lỗi nếu bạn trả về giá trị khác.
- "Thoát sớm" giúp tránh `if` lồng nhiều tầng.
- `điều kiện ? a : b` là cách viết ngắn của `if/else`.

Vòng lặp và callback:

```ts run
const prices = [9.99, 29.99, 15.99];

let total = 0;
for (const p of prices) total += p;
console.log(total.toFixed(2));   // => 55.97

function repeat(times: number, action: (i: number) => void) {
  for (let i = 1; i <= times; i++) action(i);
}
repeat(2, (i) => console.log(`lần ${i}`));
// => lần 1
// => lần 2
```

`action: (i: number) => void` đọc là: `action` là một hàm, nhận một số, không trả về gì.

```ts bad
function check(a: any, b: any, c: any) {
  if (a) { if (b) { if (c) { return true; } } }
  return false;
}
```

```ts good
function canSubmit(hasName: boolean, hasPrice: boolean, isLocked: boolean): boolean {
  return hasName && hasPrice && !isLocked;
}
```

**Xem code chạy từng bước bằng breakpoint.** Thay vì rải `console.log` khắp nơi, hãy cho chương trình dừng lại và nhìn vào bên trong. Trong VS Code:

1. Bấm vào lề trái cạnh số dòng (hoặc nhấn `F9`) để đặt breakpoint, một chấm đỏ. Ví dụ, đặt ở dòng `return` cuối cùng của `verdict`.
2. Mở Command Palette (`Ctrl+Shift+P`), chọn **Debug: Create JavaScript Debug Terminal**. Mọi chương trình Node chạy trong terminal này đều tự gắn với debugger.
3. Chạy file như bình thường trong terminal đó:

```bash
node src/verdict.ts
```

Chương trình dừng *trước khi* chạy dòng có chấm đỏ. Xem giá trị của `expected`, `actual` trong mục **Variables**, và xem ai đã gọi hàm trong **Call Stack**. `F10` chạy dòng hiện tại, `F11` đi vào trong hàm, `F5` chạy tiếp tới breakpoint sau.
@practice
[B] Viết `discount(price, percent)` trả về giá sau giảm. Kiểm tra với 0%, 10%, 100%.
[I] Viết `countByStatus(list, status)` đếm số kết quả có trạng thái cho trước, chỉ dùng `for...of`.
[A] Viết hàm `worst(statuses)` trả về trạng thái xấu nhất theo thứ tự FAIL > BLOCKED > PASS. Danh sách **rỗng** nên trả về gì? Bảo vệ lựa chọn của bạn.
?? Nếu không có kết quả nào mà trả về PASS, báo cáo đang nói điều gì không đúng sự thật?
@quiz
Q: Arrow function này trả về gì: `const f = (n: number) => { n * 2; }`?
- n * 2
* undefined
- Báo lỗi
> Khi có `{ }`, bạn phải viết `return`. Đây là lỗi rất phổ biến trong `map` và `filter`.
Q: Vì sao nên tách phần tính tổng tiền khỏi phần bấm màn hình?
> Hàm thuần kiểm tra được trong vài mili giây, không cần trình duyệt, và khi fail thì biết ngay lỗi tính toán hay lỗi giao diện.
@real
Các hàm chờ trong framework đều nhận callback, ví dụ `until(đọcGiáTrị, điềuKiệnĐúng)`. Hàm chờ không biết bạn đang chờ cái gì; nó chỉ gọi lại hàm bạn đưa vào.
@summary
- Một hàm, một việc, tên rõ nghĩa.
- Có `{ }` thì phải có `return`.
- Callback là hàm được đưa cho người khác gọi.
@more
- [MDN: Functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions): tham số, scope và arrow function
- [MDN: Closures](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures): ví dụ từng bước về closure
- [VS Code: Debug code](https://code.visualstudio.com/docs/debugtest/debugging): breakpoint, chạy từng bước và xem biến
- [VS Code: Node.js debugging](https://code.visualstudio.com/docs/nodejs/nodejs-debugging): JavaScript Debug Terminal và auto attach

# L05 | Array, object và collection | 6 giờ
@goal
- Dùng thành thạo `map`, `filter`, `find`, `some`, `every`.
- Đọc được destructuring và spread.
- Chọn đúng giữa array, object, `Map`, `Set`.
@theory
**Array** giữ danh sách có thứ tự. **Object** giữ các cặp tên - giá trị. Phần lớn dữ liệu test là *array các object*: mỗi object là một dòng.

| Phương thức | Câu hỏi nó trả lời | Trả về |
|---|---|---|
| `map` | Biến đổi từng phần tử thành gì? | Array mới, cùng độ dài |
| `filter` | Giữ lại phần tử nào? | Array mới, có thể ngắn hơn |
| `find` | Phần tử đầu tiên thoả điều kiện? | Phần tử hoặc `undefined` |
| `some` | Có ít nhất một? | `boolean` |
| `every` | Tất cả đều? | `boolean` |

**Cạm bẫy:** `[].every(...)` luôn trả về `true`. Nếu locator không tìm thấy dòng nào, kiểm tra "mọi dòng đều đúng" vẫn PASS. Luôn kiểm tra số lượng trước.

**`Set`** giữ giá trị không trùng. **`Map`** giữ cặp khoá - giá trị khi khoá là dữ liệu động.

**Object được gán theo tham chiếu.** `const b = a` không tạo bản sao; sửa `b` là sửa luôn `a`. Đây là lý do test này làm hỏng dữ liệu của test kia.
@code
```ts run
const results = [
  { id: 'TC-01', status: 'PASS', ms: 1200 },
  { id: 'TC-02', status: 'FAIL', ms: 5400 },
  { id: 'TC-03', status: 'PASS', ms: 900 },
];

const failedIds = results.filter((r) => r.status === 'FAIL').map((r) => r.id);
console.log(failedIds.join(','));                         // => TC-02
console.log(results.find((r) => r.id === 'TC-03')?.ms);   // => 900
console.log(results.some((r) => r.ms > 5000));            // => true
console.log([].every((x) => x === 'PASS'));               // => true
```

Dòng `failedIds` đọc từ trái sang phải: giữ các dòng FAIL, rồi lấy `id` của từng dòng.

Destructuring và spread:

```ts run
const base = { url: 'https://dev.example.com', timeout: 30, user: 'qa' };
const override = { timeout: 60 };

const config = { ...base, ...override };   // cái sau ghi đè cái trước
console.log(config.timeout);               // => 60
console.log(base.timeout);                 // => 30

const { user, timeout } = config;          // lấy ra thành biến
console.log(`${user} ${timeout}`);         // => qa 60
```

Đây chính là cách nhiều framework gộp cấu hình mặc định với cấu hình của từng môi trường.

Đếm bằng object và loại trùng bằng `Set`:

```ts run
const statuses = ['PASS', 'FAIL', 'PASS'];
const count: Record<string, number> = {};
for (const s of statuses) count[s] = (count[s] ?? 0) + 1;
console.log(JSON.stringify(count));          // => {"PASS":2,"FAIL":1}
console.log([...new Set(statuses)].length);  // => 2
```

```ts bad
const allOk = rows.every((r) => r.price > 0);   // rows rỗng => true
```

```ts good
const allOk = rows.length > 0 && rows.every((r) => r.price > 0);
```
@practice
[B] Từ danh sách 5 sản phẩm `{ name, price }`, lấy tên các sản phẩm dưới 20 đô, xếp theo giá tăng dần.
?? `sort((a, b) => a.price - b.price)`. Nhớ rằng `sort` thay đổi array gốc.
[I] Viết `summary(results)` trả về tổng số, số PASS, số FAIL và danh sách id bị FAIL.
[A] Viết `mergeConfig(defaults, override)`: gộp hai object, nhưng khoá nào có giá trị `null` trong `override` thì bị **xoá** khỏi kết quả.
?? `Object.entries` và `Object.fromEntries` kết hợp với `filter`.
@quiz
Q: Trang lỗi nên bảng không có dòng nào. `rows.every(isValid)` trả về gì?
* true
- false
- Báo lỗi
> Không có phần tử nào vi phạm, nên `every` trả về `true`. Đây là một PASS giả kinh điển.
Q: Sau `const b = a; b.name = 'X';` thì `a.name` là gì (a là object)?
* 'X'
- Giá trị cũ
> `a` và `b` trỏ tới cùng một object. Dùng `{ ...a }` để tạo bản sao nông.
@real
Đọc một bảng trên giao diện = `map` từng dòng thành object, rồi `find` dòng cần kiểm tra theo khoá nghiệp vụ, thay vì dùng "dòng số 3".
@summary
- `filter` để chọn, `map` để biến đổi, `find` để lấy một.
- `every` trên array rỗng là `true`: hãy kiểm tra số lượng.
- Spread tạo bản sao nông; cái viết sau ghi đè.
@more
- [MDN: Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array): tra cứu mọi phương thức, và phương thức nào thay đổi array gốc
- [MDN: Array.prototype.every()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every): vì sao array rỗng cho kết quả `true`
- [MDN: Spread syntax](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax): gộp object và giới hạn của bản sao nông
- [MDN: Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map): bảng so sánh `Map` với object

# L06 | String và regex | 4 giờ
@goal
- Làm sạch và tách chuỗi lấy từ giao diện.
- Đọc và viết regex đơn giản.
- Biết khi nào regex quá lỏng.
@theory
Text trên giao diện thường có khoảng trắng thừa, xuống dòng, ký hiệu tiền tệ. Ta cần làm sạch trước khi so sánh.

**Regex** là mẫu để tìm chữ. Các mảnh ghép hay dùng:

| Ký hiệu | Nghĩa | Ví dụ |
|---|---|---|
| `\d` | Một chữ số | `\d{10}`: 10 chữ số liền nhau |
| `\s` | Khoảng trắng, xuống dòng | `\s+`: một hoặc nhiều |
| `.` | Bất kỳ ký tự nào, trừ xuống dòng | `.*`: bao nhiêu cũng được |
| `^` `$` | Đầu và cuối chuỗi | `^OK$`: đúng chữ OK |
| `( )` | Nhóm cần lấy ra | `Order (\d+)` |
| `a\|b` | a hoặc b | `^(OK\|Yes)$` |
| `i` (cờ) | Không phân biệt hoa thường | `/error/i` |

Regex tìm **một phần** của chuỗi. `\d{10}` vẫn khớp bên trong một dãy 12 chữ số. Muốn giới hạn, hãy thêm `^`, `$` hoặc phần chữ xung quanh.

**Ký tự đặc biệt** như `.`, `(`, `$` phải thêm `\` nếu muốn hiểu theo nghĩa đen. Khi ghép dữ liệu vào regex, hãy escape dữ liệu đó trước.
@code
```ts run
const raw = '  Total:\n  $1,234.50 ';
const clean = raw.replace(/\s+/g, ' ').trim();
console.log(clean);                                // => Total: $1,234.50

const amount = Number(clean.replace(/[^\d.]/g, ''));
console.log(amount);                               // => 1234.5
```

- `/\s+/g`: mọi cụm khoảng trắng. `g` nghĩa là thay tất cả, không chỉ cụm đầu.
- `[^\d.]`: ký tự **không phải** chữ số hoặc dấu chấm.

Lấy mã đơn hàng ra khỏi thông báo:

```ts run
const toast = 'Order OD0000012345 was created';
const match = toast.match(/OD(\d{10})/);
console.log(match?.[0]);   // => OD0000012345
console.log(match?.[1]);   // => 0000012345
```

`match` trả về `null` khi không tìm thấy, vì vậy cần `?.`.

Escape dữ liệu trước khi ghép vào regex:

```ts run
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const label = 'Price (USD)';
console.log(new RegExp(`^${label}$`).test(label));            // => false
console.log(new RegExp(`^${escapeRe(label)}$`).test(label));  // => true
```

Từ Node 24, JavaScript có sẵn `RegExp.escape(label)` cho đúng việc này, và nó xử lý được nhiều trường hợp hơn. Trên Node 22, hãy dùng hàm nhỏ ở trên.

```ts bad
await page.locator('button', { hasText: /OK/ }).click();   // khớp cả "BOOK NOW"
```

```ts good
await page.getByRole('button', { name: 'OK', exact: true }).click();
```
@practice
[B] Viết `parsePrice(text)` chạy đúng với `'$29.99'`, `'USD 1,200'` và `' 15 '`.
[I] Từ `'Showing 1-20 of 358 items'`, lấy ra ba số 1, 20, 358 thành một object.
?? Dùng ba nhóm `(\d+)`.
[A] Viết `getOrderId(text)`: trả về mã đơn, và `throw` lỗi có kèm nội dung text khi không tìm thấy. Vì sao tốt hơn trả về `undefined`?
@quiz
Q: Regex nào chỉ khớp đúng chữ "Save", không khớp "Save as"?
- /Save/
* /^Save$/
- /Save*/
> `^` và `$` buộc toàn bộ chuỗi phải khớp.
Q: Một test báo FAIL mỗi khi `/error/i.test(message)` là `true`. Nó báo FAIL với câu "Saved with no errors". Vấn đề nằm ở đâu?
> Regex quá lỏng: nó khớp chữ "error" bên trong "errors". Hãy kiểm tra đúng câu thông báo mong đợi, hoặc kiểm tra loại hộp thoại lỗi.
@real
Sau khi submit, số chứng từ mới thường chỉ xuất hiện trong thông báo. Framework phải lấy đúng mã **mới**, không nhầm với mã cũ đang có sẵn trên màn hình. Cách làm: ghi lại các mã trước khi bấm, rồi tìm mã chưa có trong danh sách đó.
@summary
- Làm sạch text trước, so sánh sau.
- `^...$` khi cần khớp chính xác.
- Không tìm thấy thì báo lỗi rõ ràng.
@more
- [MDN: Regular expressions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions): hướng dẫn viết regex từ đầu
- [MDN: Regex cheat sheet](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions/Cheatsheet): bảng tra nhanh các ký hiệu
- [MDN: String.prototype.match()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/match): kết quả khác nhau khi có và không có cờ `g`
- [MDN: RegExp.escape()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape): cách escape có sẵn và phiên bản nào hỗ trợ

# L07 | Mô tả dữ liệu bằng TypeScript | 5 giờ
@goal
- Viết `interface` và `type` cho dữ liệu test.
- Dùng union type thay cho chuỗi tự do.
- Đọc được `Record`, `keyof`, `as const`.
@theory
Kiểu dữ liệu là **bản hợp đồng**. Bạn viết ra hình dạng dữ liệu, editor sẽ gợi ý và báo lỗi trước khi chạy.

- **`interface`**: mô tả một object.
- **`type`**: đặt tên cho bất kỳ kiểu nào, gồm cả union.
- **Union** `A | B`: giá trị là A hoặc B. `'PASS' | 'FAIL'` tốt hơn `string`, vì gõ nhầm `'PAS'` sẽ bị báo ngay.
- **`?`**: thuộc tính không bắt buộc. Người dùng phải xử lý trường hợp thiếu.
- **`Record<K, V>`**: object có khoá kiểu K, giá trị kiểu V. Nếu K là union, bạn phải khai đủ mọi khoá.
- **`keyof T`**: union gồm tên mọi thuộc tính của T. Với `{ name: string; price: number }`, đó là `'name' | 'price'`.
- **`as const`**: giữ giá trị ở dạng cụ thể nhất và chỉ cho đọc, để tạo union từ array.

Kiểu chỉ tồn tại lúc viết code. Khi chạy, chúng biến mất. Vì vậy TypeScript **không** kiểm tra giúp bạn dữ liệu từ API hay file JSON được đọc lúc chạy.
@code
```ts
interface Product {
  name: string;
  price: number;
  tags?: string[];          // có thể không có
}

type Role = 'customer' | 'manager' | 'admin';

interface TestCase {
  id: string;
  title: string;
  role: Role;
  input: Product;
  expected: 'accepted' | 'rejected';
}
```

Tạo union từ một array để không phải viết hai lần:

```ts run
const ORDER_STATUSES = ['New', 'Paid', 'Shipped'] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];   // 'New' | 'Paid' | 'Shipped'

const codes: Record<OrderStatus, string> = {
  New: 'N',
  Paid: 'P',
  Shipped: 'S',
};
for (const r of ORDER_STATUSES) console.log(`${r}=${codes[r]}`);
// => New=N
// => Paid=P
// => Shipped=S
```

Đọc dòng thứ hai từng bước: `typeof ORDER_STATUSES` lấy kiểu của array; `[number]` nghĩa là "kiểu của một phần tử bất kỳ".

Lợi ích của `Record`: thêm `'Cancelled'` vào array mà quên thêm vào `codes`, TypeScript báo lỗi ngay.

```ts bad
function login(role: string) { /* ... */ }
login('manger');         // gõ sai, chỉ phát hiện khi chạy
```

```ts good
function login(role: Role) { /* ... */ }
login('manager');        // gõ sai sẽ bị gạch đỏ ngay trong editor
```
@practice
[B] Viết `interface` cho thông tin thanh toán: họ, tên, mã bưu điện, ghi chú (không bắt buộc).
?? Mã bưu điện nên là `string` hay `number`? Nhớ lại bài L03.
[I] Lấy 5 manual test case thật của bạn và mô tả thành array `TestCase[]`. Không dùng `any`.
[A] Tạo `Record<Role, Account>`, sau đó thêm một role mới. Ghi lại TypeScript báo lỗi ở những chỗ nào và vì sao điều đó hữu ích.
@quiz
Q: `interface Config { url: string }` và file JSON thiếu `url`. TypeScript có báo lỗi khi chạy không?
- Có
* Không
> Kiểu bị xoá khi chạy. Dữ liệu từ ngoài phải được kiểm tra bằng code thật.
Q: Vì sao `Record<Role, string>` an toàn hơn `Record<string, string>`?
> Nó buộc bạn khai đủ mọi role và không cho gõ sai tên role.
@real
File cấu hình của mỗi môi trường nên có interface riêng. Người mới nhìn vào interface là biết phải điền gì, trường nào bắt buộc, trường nào không.
@summary
- Union thay cho chuỗi tự do.
- `Record` bắt buộc khai đủ.
- Kiểu không bảo vệ bạn khỏi dữ liệu sai lúc chạy.
@more
- [TypeScript: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html): `interface`, `type`, union và kiểu literal
- [TypeScript: Keyof Type Operator](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html): thêm ví dụ về `keyof`
- [TypeScript: Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html): `Record` và các kiểu tiện ích khác như `Partial`, `Pick`

# L08 | unknown, narrowing và generics | 4 giờ
@goal
- Giải thích vì sao `any` nguy hiểm và thay bằng `unknown`.
- Thu hẹp kiểu bằng `typeof`, `in` và trường phân loại.
- Đọc và viết generic cơ bản.
@theory
**`any` tắt kiểm tra kiểu.** Nó còn lây lan: kết quả lấy từ `any` cũng là `any`. **`unknown`** cũng nhận mọi giá trị, nhưng buộc bạn kiểm tra trước khi dùng.

**Narrowing** là thu hẹp kiểu bằng điều kiện. Sau `if (typeof x === 'string')`, TypeScript biết `x` là string trong khối đó. Với object, `'total' in x` kiểm tra xem `x` có thuộc tính `total` không.

**Discriminated union**: mỗi dạng có một trường phân loại chung. Rất hợp để mô tả các bước của một kịch bản.

**Generic** là tham số cho kiểu. `first<T>(list: T[]): T` đọc là: "đưa vào danh sách kiểu gì thì nhận lại đúng kiểu đó". `Promise<string>` và `Array<number>` là generic bạn đã dùng.
@code
```ts run
function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value);
    if (!Number.isNaN(n)) return n;
  }
  throw new Error(`Không đổi được sang số: ${JSON.stringify(value)}`);
}

console.log(toNumber('42'));   // => 42
try { toNumber('abc'); } catch (e) { console.log((e as Error).message); }
// => Không đổi được sang số: "abc"
```

Mô tả bước test bằng discriminated union:

```ts run
type Step =
  | { kind: 'fill'; label: string; value: string }
  | { kind: 'click'; button: string }
  | { kind: 'check'; text: string };

function describe(step: Step): string {
  switch (step.kind) {
    case 'fill':  return `Nhập "${step.value}" vào ${step.label}`;
    case 'click': return `Bấm ${step.button}`;
    case 'check': return `Kiểm tra thấy "${step.text}"`;
  }
}
console.log(describe({ kind: 'click', button: 'Login' }));   // => Bấm Login
```

Trong `case 'fill'`, TypeScript biết chắc có `label` và `value`. Trong `case 'click'` thì không.

Generic:

```ts run
function firstOrThrow<T>(list: T[], what: string): T {
  if (list.length === 0) throw new Error(`Không có ${what} nào`);
  return list[0];
}
const n = firstOrThrow([10, 20], 'giá');       // n: number
const s = firstOrThrow(['a', 'b'], 'tên');     // s: string
console.log(n.toFixed(1), s.toUpperCase());    // => 10.0 A
```

```ts bad
const data: any = await response.json();
expect(data.totl).toBeUndefined();   // gõ sai tên vẫn PASS
```

```ts good
const data = (await response.json()) as { total: number };
expect(data.total).toBe(3);          // gõ sai sẽ bị báo lỗi
```
@practice
[B] Viết `isFilled(value: unknown): boolean`, trả về `false` cho `null`, `undefined` và chuỗi chỉ có khoảng trắng.
[I] Thêm bước `{ kind: 'select'; label: string; option: string }` vào `Step`. TypeScript chỉ cho bạn những chỗ nào cần sửa?
[A] Viết `groupBy<T>(list: T[], key: (item: T) => string): Record<string, T[]>` và dùng nó để nhóm kết quả test theo trạng thái.
?? Bắt đầu với object rỗng; với mỗi phần tử, tạo array nếu chưa có rồi `push`.
@quiz
Q: Khi nhận dữ liệu chưa biết rõ từ bên ngoài, nên dùng kiểu nào?
- any
* unknown
- string
> `unknown` buộc bạn kiểm tra trước khi dùng.
Q: `as` trong `data as Product` có kiểm tra dữ liệu lúc chạy không?
- Có
* Không
> `as` chỉ là lời hứa của bạn với TypeScript. Hứa sai thì lỗi xuất hiện ở chỗ khác, khó tìm hơn.
@real
Một hàm chờ dùng chung thường là generic: `until<T>(read: () => Promise<T>, ok: (v: T) => boolean): Promise<T>`. Nhờ vậy cùng một hàm chờ được chuỗi, số, hoặc cả một object.
@summary
- `any` tắt bảo vệ; `unknown` bắt bạn kiểm tra.
- Trường `kind` giúp TypeScript hiểu từng nhánh.
- Generic giữ lại thông tin kiểu.
@more
- [TypeScript: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html): các cách thu hẹp kiểu, gồm discriminated union
- [TypeScript: Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html): generic từ dễ đến khó
- [TypeScript: More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html): `unknown`, `void` và cách viết hàm generic tốt

# L09 | Module, file và xử lý lỗi | 4 giờ
@goal
- Tách code thành module bằng `import` / `export`.
- Đọc, ghi file JSON bằng `fs` và `path`.
- Ném và bắt lỗi đúng chỗ, giữ được nguyên nhân gốc.
@theory
**Module** là một file. Chỉ những gì có `export` mới dùng được ở file khác. Nhờ đó mỗi file có một trách nhiệm, và phần bên trong được giấu đi.

**Lỗi (Error)** dừng chương trình và mang theo *stack trace*: danh sách các hàm đã được gọi. Đọc stack trace từ trên xuống, tìm dòng đầu tiên thuộc code **của bạn**.

Khi nào dùng `try/catch`?
1. Bạn **xử lý được** lỗi, ví dụ dùng giá trị khác hợp lý.
2. Bạn muốn **thêm thông tin** rồi ném tiếp.
3. Không làm được hai điều trên thì **đừng bắt**. Để lỗi nổi lên là cách báo cáo tốt nhất.

**`finally`** chạy dù phần `try` thành công hay lỗi. Nó chỉ bị bỏ qua khi chương trình bị tắt ngang (ví dụ `process.exit()`) hoặc khi `try` treo mãi không xong. Dùng để dọn dẹp: đóng phiên, khôi phục cấu hình.
@code
`src/readJson.ts`:

```ts
import fs from 'node:fs';
import path from 'node:path';

export function readJson<T>(file: string): T {
  const full = path.resolve(file);
  if (!fs.existsSync(full)) throw new Error(`Không thấy file: ${full}`);
  const text = fs.readFileSync(full, 'utf8');
  try {
    return JSON.parse(text) as T;
  } catch (e) {
    throw new Error(`File JSON sai cú pháp: ${full}`, { cause: e });
  }
}
```

- `path.resolve` tạo đường dẫn đầy đủ, tính từ thư mục nơi bạn gõ lệnh, chạy được cả trên Windows lẫn Linux.
- Trong `try` chỉ có `JSON.parse`. Nếu đọc file bị lỗi (ví dụ không có quyền), thông báo "sai cú pháp" sẽ không xuất hiện nhầm.
- `cause` giữ lại lỗi gốc, nên bạn vừa có ngữ cảnh vừa có chi tiết.

Dùng ở file khác:

```ts
import { readJson } from './readJson.ts';
const users = readJson<{ name: string }[]>('data/users.json');
```

Khi chạy bằng `node`, đường dẫn phải có đuôi `.ts`. Trong code do Playwright chạy, bạn được phép bỏ đuôi: `'./readJson'`. Vì vậy bạn sẽ gặp cả hai kiểu viết.

Lớp lỗi riêng giúp phân biệt nguyên nhân:

```ts run
class SetupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SetupError';
  }
}

function run(hasTestData: boolean) {
  if (!hasTestData) throw new SetupError('Thiếu dữ liệu test');
  return 'đã chạy';
}

try {
  run(false);
} catch (e) {
  if (e instanceof SetupError) console.log(`BLOCKED: ${e.message}`);
  else throw e;              // lỗi lạ: không nuốt
} finally {
  console.log('dọn dẹp');
}
// => BLOCKED: Thiếu dữ liệu test
// => dọn dẹp
```

```ts bad
try { await saveDraft(); } catch { /* bỏ qua */ }
// test chạy tiếp và fail ở một nơi không liên quan
```

```ts good
try {
  await saveDraft();
} catch (e) {
  throw new Error('Không lưu được bản nháp trước khi kiểm tra', { cause: e });
}
```
@practice
[B] Tách hàm `parsePrice` ở L06 ra file riêng, `export` và dùng lại ở file khác.
[I] Đọc file JSON chứa danh sách kết quả, in tổng kết, rồi ghi danh sách FAIL ra `failed.json`.
?? `fs.writeFileSync(file, JSON.stringify(data, null, 2))`.
[A] Tìm trong một dự án thật 3 chỗ `.catch(() => undefined)`. Với mỗi chỗ, kết luận: hợp lý hay đang che lỗi? Nêu lý do.
@quiz
Q: Khối nào chạy dù phần `try` có ném lỗi hay không?
- try
- catch
* finally
> Vì vậy code dọn dẹp phải nằm trong `finally` (hoặc phần teardown của fixture).
Q: Vì sao bắt lỗi rồi bỏ qua lại nguy hiểm hơn không bắt?
> Nguyên nhân gốc biến mất. Test fail muộn hơn, ở chỗ khác, và bạn mất thời gian điều tra sai nơi.
@real
Framework tốt phân biệt "sản phẩm sai" (FAIL), "thiếu điều kiện" (BLOCKED) và "script lỗi" (ERROR). Nền tảng của việc đó chính là các loại lỗi khác nhau.
@summary
- Một file, một trách nhiệm, chỉ export thứ cần dùng.
- Chỉ bắt lỗi khi xử lý được hoặc thêm được thông tin.
- Dọn dẹp luôn nằm trong `finally`.
@more
- [MDN: JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules): các kiểu `import` và `export`
- [MDN: try...catch](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch): thứ tự chạy của `try`, `catch` và `finally`
- [MDN: Error cause](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause): cách giữ lỗi gốc khi ném lại
- [Node.js: File system](https://nodejs.org/docs/latest/api/fs.html): các hàm đọc và ghi file

# L10 | Promise và async/await | 5 giờ
@goal
- Giải thích Promise là gì và có những trạng thái nào.
- Dự đoán thứ tự chạy của code bất đồng bộ.
- Viết hàm `async` và dùng `await` đúng chỗ.
@theory
Mở trang web mất 2 giây. Node không đứng yên chờ; nó nhận về một **Promise**: "phiếu hẹn" cho kết quả trong tương lai.

Ba trạng thái: **pending** (đang chờ) → **fulfilled** (xong, có giá trị) hoặc **rejected** (lỗi).

**`await`** tạm dừng *hàm hiện tại* cho tới khi Promise xong, rồi lấy giá trị ra. Nếu Promise bị rejected, `await` ném lỗi, nên `try/catch` hoạt động bình thường.

**`async`** đặt trước hàm khiến hàm đó **luôn** trả về Promise, kể cả khi bạn `return 5`.

**Event loop** quyết định thứ tự:
1. Chạy hết code đồng bộ.
2. Chạy các việc chờ của Promise (microtask).
3. Chạy `setTimeout` và các sự kiện khác.

Gần như mọi lệnh Playwright chạm tới trình duyệt đều trả về Promise, vì vậy đều cần `await`. Ngoại lệ: tạo locator (`page.getByRole(...)`) chỉ là mô tả, và `page.url()` trả về giá trị ngay, nên không cần `await`.
@code
```ts run
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
// => A
// => D
// => C
// => B
```

Dù chờ 0 ms, `B` vẫn chạy cuối: code đồng bộ trước, Promise tiếp theo, timer sau cùng.

```ts run
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function loadPrice(): Promise<number> {
  await sleep(20);          // giả lập gọi mạng
  return 29.99;
}

const wrong = loadPrice();           // thiếu await
console.log(wrong instanceof Promise);   // => true

const price = await loadPrice();
console.log(price);                  // => 29.99
```

(Hàm `sleep` ở đây chỉ để giả lập độ trễ khi học. Trong test thật, không chờ bằng thời gian cố định.)

Trong Playwright:

```ts
test('đăng nhập', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Login' }); // không await: chỉ là mô tả
  await button.click();                                       // await: hành động thật
  const text = await page.getByTestId('title').textContent(); // await: đọc giá trị thật
});
```

```ts bad
if (page.getByText('Error').isVisible()) {   // Promise luôn truthy!
  throw new Error('Có lỗi');
}
```

```ts good
if (await page.getByText('Error').isVisible()) {
  throw new Error('Có lỗi');
}
```

`tsc` ở chế độ `strict` báo được lỗi trong khối thứ nhất, vì một Promise nằm trong `if`. Nhưng nó **không** báo khi bạn quên `await` trước một hành động như `button.click()`. Cũng cần nhớ: `isVisible()` trả lời ngay theo trạng thái *lúc này* và không chờ. Để kiểm tra kết quả, hãy dùng `await expect(locator).toBeVisible()`; bạn sẽ học ở Phase 2.
@practice
[B] Dự đoán trên giấy thứ tự in ra của 6 đoạn code có `setTimeout`, `.then` và `await`, sau đó chạy để kiểm chứng.
[I] Viết `withTimeout(promise, ms)`: trả về kết quả nếu kịp, ném lỗi nếu quá hạn.
?? `Promise.race` giữa promise gốc và một promise bị reject sau `ms`. Nhớ xoá timer bằng `clearTimeout`.
[A] Mở một page object thật. Đánh dấu dòng nào cần `await`, dòng nào không, và giải thích từng dòng.
@quiz
Q: Hàm `async function f() { return 5; }` trả về gì khi gọi `f()`?
- 5
* Một Promise chứa 5
- undefined
> Hàm `async` luôn trả về Promise. Cần `await f()` để có 5.
Q: Vì sao `if (locator.isVisible())` luôn đi vào nhánh đúng?
> Thiếu `await`, nên điều kiện là một Promise. Promise là object, và object luôn truthy.
@real
Thiếu `await` trước `expect(locator)` là lỗi nguy hiểm: test có thể kết thúc trước khi kiểm tra xong và báo PASS. Ở Phase 6 bạn sẽ bật luật ESLint `no-floating-promises` để máy tự bắt lỗi này.
@summary
- Promise là kết quả trong tương lai; `await` lấy kết quả đó ra.
- `async` luôn trả về Promise.
- Locator không cần `await`; hành động và kiểm tra thì cần.
@more
- [MDN: Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises): hướng dẫn về Promise và các lỗi hay gặp
- [MDN: await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await): `await` dừng ở đâu và ảnh hưởng tới thứ tự chạy thế nào
- [Node.js: The Event Loop](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick): các giai đoạn của event loop, cho người muốn hiểu sâu

# L11 | Thứ tự, chạy song song và race condition | 6 giờ
@goal
- Chọn đúng giữa chạy tuần tự và `Promise.all`.
- Phát hiện thiếu `await` và `forEach` với hàm async.
- Giải thích race condition và cách tránh.
@theory
**Tuần tự**: việc sau cần kết quả việc trước. **Song song**: các việc độc lập, có thể bắt đầu cùng lúc.

| Công cụ | Dùng khi |
|---|---|
| `await` từng dòng, `for...of` | Các bước trên cùng một màn hình |
| `Promise.all([...])` | Nhiều việc độc lập, cần tất cả thành công |
| `Promise.allSettled([...])` | Muốn biết kết quả từng việc, kể cả việc lỗi (ví dụ: dọn dẹp) |

`Promise.all` báo lỗi ngay khi có việc đầu tiên bị lỗi, nhưng **không huỷ** các việc còn lại: chúng vẫn chạy tiếp ở phía sau.

**Không** chạy song song nhiều hành động trên cùng một trang. Chỉ có một con trỏ chuột và một ô đang focus.

**Race condition**: kết quả phụ thuộc việc nào xong trước. Đây là gốc của nhiều test lúc PASS lúc FAIL.

Mẫu đặc biệt: **lắng nghe trước, hành động sau**. Nếu bấm nút trước rồi mới chờ sự kiện, sự kiện có thể đã xảy ra mất rồi.
@code
```ts run
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const start = Date.now();
await sleep(60); await sleep(60);
console.log(Date.now() - start >= 110);      // => true

const start2 = Date.now();
await Promise.all([sleep(60), sleep(60)]);
console.log(Date.now() - start2 < 110);      // => true
```

`forEach` không chờ hàm async:

```ts run
const sleep2 = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const done: string[] = [];

['a', 'b'].forEach(async (x) => { await sleep2(10); done.push(x); });
console.log(done.length);          // => 0

for (const x of ['c', 'd']) { await sleep2(20); done.push(x); }
console.log(done.join(''));        // => abcd
```

Mẫu "lắng nghe trước":

```ts bad
await page.getByRole('button', { name: 'Export' }).click();
const download = await page.waitForEvent('download');   // có thể đã lỡ mất
```

```ts good
const downloadPromise = page.waitForEvent('download');  // đăng ký trước, chưa await
await page.getByRole('button', { name: 'Export' }).click();
const download = await downloadPromise;
```

Race condition với bộ nhớ đệm:

```ts
const cache = new Map<string, boolean>();

async function exists(id: string): Promise<boolean> {
  if (!cache.has(id)) {
    cache.set(id, await callApi(id));   // trong lúc chờ, lần gọi thứ hai cũng thấy "chưa có"
  }
  return cache.get(id)!;
}
// Gọi song song 10 lần cùng id khi cache trống => gọi API 10 lần
```

Cách sửa: lưu **Promise** vào cache ngay lập tức, trước khi chờ. Hãy tự viết thử ở phần bài tập.
@practice
[B] Viết hàm tải 3 "trang giả" (mỗi trang chờ 100 ms) theo hai cách, đo và so sánh thời gian.
[I] Sửa một đoạn dùng `forEach(async ...)` thành đúng, theo hai phiên bản: tuần tự và song song.
[A] Sửa hàm `exists` để 10 lần gọi song song chỉ tạo đúng 1 lần gọi API. Viết kiểm tra chứng minh.
?? Đổi kiểu cache thành `Map<string, Promise<boolean>>`. Nghĩ thêm: nếu lần gọi đó bị lỗi thì cache giữ lại cái gì?
@quiz
Q: Cần đóng 3 phiên trình duyệt. Bạn muốn chờ cả ba xử lý xong và biết kết quả từng phiên, kể cả khi có phiên bị lỗi. Dùng gì?
- Promise.all
* Promise.allSettled
- forEach với async
> `allSettled` chờ tất cả và cho biết từng kết quả. `Promise.all` ngừng chờ ở lỗi đầu tiên và chỉ cho bạn thấy lỗi đó. Sau đó hãy kiểm tra và báo các lỗi đã gặp.
Q: Có nên điền 5 ô input bằng `Promise.all` cho nhanh?
- Có
* Không
> Các hành động tranh nhau focus trên cùng một trang. Kết quả không ổn định.
@real
Trong framework nhiều role, fixture mở thêm phiên cho quản lý, admin. Nếu khi dọn dẹp, phiên đầu bị lỗi mà code dừng lại, các phiên sau sẽ không được đóng.
@summary
- Phụ thuộc nhau thì tuần tự; độc lập thì có thể song song.
- Không dùng `forEach` với hàm async.
- Đăng ký chờ sự kiện trước khi hành động.
@more
- [MDN: Promise.all()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all): điều gì xảy ra khi một việc bị lỗi
- [MDN: Promise.allSettled()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled): hình dạng của từng kết quả trả về
- [MDN: Array.prototype.forEach()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach): vì sao nó không chờ hàm async
- [Playwright: Events](https://playwright.dev/docs/events): mẫu "lắng nghe trước, hành động sau"

# L12 | Polling, timeout và chờ theo điều kiện | 5 giờ
@goal
- Tự viết một hàm chờ theo điều kiện.
- Giải thích vì sao `sleep` cố định vừa chậm vừa không ổn định.
- Quyết định khi nào timeout phải ném lỗi.
@theory
`sleep(5000)` sai theo cả hai hướng: hệ thống nhanh thì phí 5 giây; hệ thống chậm 6 giây thì vẫn fail.

**Polling**: đọc giá trị → kiểm tra → chưa đạt thì nghỉ ngắn → đọc lại, cho tới khi đạt hoặc hết hạn. Khoảng nghỉ *giữa hai lần đọc* là hợp lệ, vì vòng lặp dừng ngay khi điều kiện đúng.

**Back-off**: nghỉ ngắn lúc đầu (100 ms), dài dần về sau (1 giây). Phản hồi nhanh mà không làm quá tải hệ thống.

**Ba câu hỏi khi thiết kế hàm chờ:**
1. Chờ *điều kiện* nào? Phải là thứ quan sát được.
2. Hết hạn thì sao? Mặc định là **ném lỗi**, kèm giá trị cuối cùng đọc được.
3. Điều kiện có thể đúng **quá sớm** không? Ví dụ: "không thấy biểu tượng loading" cũng đúng *trước khi* nó kịp xuất hiện.

**Chờ ổn định (settle)**: khi không có tín hiệu nào, chờ giá trị không đổi trong một khoảng ngắn.
@code
```ts run
interface WaitOptions { timeout?: number; intervals?: number[]; what?: string }

async function waitUntil<T>(
  read: () => Promise<T> | T,
  ok: (value: T) => boolean,
  { timeout = 5000, intervals = [50, 100, 250, 500], what = 'điều kiện' }: WaitOptions = {},
): Promise<T> {
  const end = Date.now() + timeout;
  let last: T;
  for (let i = 0; ; i++) {
    last = await read();
    if (ok(last)) return last;                       // đạt: trả về ngay
    if (Date.now() >= end) {
      throw new Error(`Hết ${timeout}ms chờ ${what}. Giá trị cuối: ${JSON.stringify(last)}`);
    }
    const pause = intervals[Math.min(i, intervals.length - 1)];
    await new Promise((r) => setTimeout(r, pause));
  }
}

let calls = 0;
const status = await waitUntil(() => (++calls < 3 ? 'PENDING' : 'DONE'), (s) => s === 'DONE');
console.log(status, calls);    // => DONE 3

try {
  await waitUntil(() => 'PENDING', (s) => s === 'DONE', { timeout: 120, what: 'trạng thái DONE' });
} catch (e) { console.log((e as Error).message); }
// => Hết 120ms chờ trạng thái DONE. Giá trị cuối: "PENDING"
```

- `read` và `ok` là callback (L04), `T` là generic (L08): mọi thứ đã học ghép lại ở đây.
- Thông báo lỗi có *chờ gì, bao lâu, thấy gì*. Người đọc hiểu ngay mà không cần chạy lại.
- Giới hạn cần biết: hàm chỉ xem đồng hồ *giữa* hai lần đọc. Nếu chính `read` bị treo, timeout không bao giờ xảy ra. `withTimeout` ở bài L10 giải quyết phần đó.

Playwright có sẵn công cụ tương đương. Mặc định, `expect.poll` chờ tối đa 5 giây và nghỉ 100, 250, 500, rồi 1000 ms giữa các lần đọc:

```ts
await expect
  .poll(async () => (await api.getOrder(id)).status, { timeout: 30_000 })
  .toBe('COMPLETED');
```

```ts bad
await page.waitForTimeout(5000);
expect(await page.getByTestId('status').textContent()).toBe('Done');
```

```ts good
await expect(page.getByTestId('status')).toHaveText('Done', { timeout: 30_000 });
```
@practice
[B] Gõ lại `waitUntil` mà không nhìn bài, rồi chạy lại hai ví dụ trên.
[I] Viết `settle(read, stableMs, timeout)`: trả về giá trị khi nó không đổi trong `stableMs`.
?? Lưu giá trị trước đó dạng `JSON.stringify` và thời điểm nó thay đổi lần cuối.
[A] Một hàm thu thập toast luôn chờ đủ 3 giây. Thiết kế lại để trả về ngay khi thấy thông báo mong đợi, nhưng vẫn dùng được cho trường hợp "chắc chắn không có lỗi nào". Hai trường hợp này khác nhau ở điểm nào?
?? Chứng minh "có" thì dừng sớm được. Chứng minh "không có" thì phải quan sát hết một khoảng thời gian, hoặc chờ một tín hiệu kết thúc khác.
@quiz
Q: Hàm chờ bị hết hạn nhưng không báo lỗi, chỉ chạy tiếp. Hậu quả là gì?
> Test fail ở bước sau với thông báo không liên quan, hoặc tệ hơn, kiểm tra trên dữ liệu chưa sẵn sàng. Hàm chờ nên ném lỗi, hoặc trả về kết quả rõ ràng để bên gọi quyết định.
Q: Điều kiện nào tốt nhất để biết bảng đã tải xong sau khi lọc?
- Chờ 2 giây
- Không còn biểu tượng loading
* Dòng đầu tiên chứa giá trị đã lọc
> Chờ kết quả nghiệp vụ mà người dùng thấy. Biểu tượng loading có thể chưa kịp xuất hiện.
@real
Ứng dụng doanh nghiệp thường tính toán lại sau khi bạn rời khỏi ô nhập và không có tín hiệu nào báo đã xong. Framework phải kết hợp: chờ giao diện rảnh, chờ trạng thái mong đợi, rồi chờ giá trị ổn định.
@summary
- Chờ điều kiện, không chờ thời gian.
- Hết hạn phải nói rõ: chờ gì, bao lâu, thấy gì.
- Cảnh giác với điều kiện đúng quá sớm.
@more
- [Playwright: Assertions](https://playwright.dev/docs/test-assertions): assertion tự thử lại, `expect.poll` và `expect.toPass`
- [Playwright: Auto-waiting](https://playwright.dev/docs/actionability): Playwright đã tự chờ những gì trước mỗi hành động
- [Playwright: page.waitForTimeout](https://playwright.dev/docs/api/class-page#page-wait-for-timeout): lý do chính thức không nên chờ bằng thời gian cố định

# G1 | Mini-project và Gate 1 | Cuối tuần 4 và tuần 6
@project
### Dự án 1: Result Analyzer
Chương trình dòng lệnh đọc file kết quả test và in tổng kết.

**Đầu vào** `results.jsonl`, mỗi dòng là một JSON:

```json
{"id":"TC-01","status":"PASS","ms":1200}
```

**Yêu cầu**
1. Nhận đường dẫn file từ dòng lệnh (`process.argv[2]`).
2. In tổng số theo từng trạng thái, và danh sách id không PASS.
3. Dòng JSON hỏng: báo số dòng, không làm dừng chương trình.
4. File rỗng: báo "Không có kết quả nào". **Không** được in PASS.
5. Không dùng `any`. `npx tsc --noEmit` không có lỗi.

### Dự án 2: Thư viện polling
Đóng gói `waitUntil` và `settle` thành một module, kèm ít nhất 5 kiểm tra: đạt ngay, đạt sau vài lần, hết hạn, hàm đọc bị lỗi, giá trị dao động rồi ổn định.
@gate
Tự làm, **không dùng AI**, có thể tra tài liệu chính thức.
- Đạt từ 80/100 trong **bài kiểm tra cuối chặng** (mục cuối của danh mục bài học): có viết code, đồng hồ và chấm điểm tự động.
- Viết một chương trình 40-60 dòng có kiểu đầy đủ, theo đề chưa từng thấy.
- Đọc to và giải thích từng dòng của một file helper thật.
- Tìm 5 lỗi async được cài sẵn trong một đoạn code.
- Viết lại hàm chờ theo điều kiện trong 30 phút.

**Đạt khi:** làm được một mình cả bốn việc. Nếu chưa, quay lại đúng bài còn yếu, không học lại từ đầu.
