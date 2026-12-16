# L35 | Kiến trúc framework | 4 giờ
@goal
- Đánh giá một framework theo tầng và sự phụ thuộc.
- So sánh các cách chia sẻ code giữa nhiều suite.
- Viết được một quyết định thiết kế ngắn.
@theory
Kiến trúc tốt trả lời được: **khi X thay đổi, phải sửa mấy chỗ?**

```text
tests        → điều cần chứng minh
flows        → luồng nghiệp vụ
pages        → từng màn hình
components   → phần giao diện lặp lại
core / api   → kỹ thuật: chờ, UI5, HTTP
config, data → đầu vào
```

Hai thước đo:
- **Cohesion (gắn kết)**: những thứ trong một file có cùng một lý do để thay đổi không?
- **Coupling (ràng buộc)**: đổi file này có buộc phải đổi file kia không?

**Vấn đề thực tế: nhiều suite, cùng cần page object.**

| Cách | Ưu | Nhược | Hợp khi |
|---|---|---|---|
| Mỗi suite một bản copy | Độc lập, dễ chuyển giao | Sửa một lỗi phải sửa N nơi | Ít suite, ít thay đổi |
| Thư mục `shared` trong cùng repo | Sửa một nơi, đơn giản | Một thay đổi có thể làm hỏng nhiều suite | Một đội, một repo |
| Package có phiên bản | Mỗi suite nâng cấp khi sẵn sàng | Phải phát hành, quản lý phiên bản | Nhiều đội, nhiều repo |

Không có đáp án đúng cho mọi nơi. Hãy chọn cách **đơn giản nhất** giải quyết được vấn đề hiện tại.

**YAGNI** (You Aren't Gonna Need It): chưa cần thì chưa xây.
@code
Một điểm hay gặp: class `App` tạo sẵn mọi page object.

```ts bad
export class App {
  readonly orders: OrderPage;
  readonly reports: ReportPage;
  readonly admin: AdminPage;     // ... thêm 10 trang nữa
  constructor(page: Page) {
    this.orders = new OrderPage(page);
    this.reports = new ReportPage(page);
    this.admin = new AdminPage(page);
  }
}
// Suite chỉ cần OrderPage vẫn phải mang theo mọi file kia
```

Cách khác: fixture riêng cho từng trang, suite chỉ import thứ nó dùng.

```ts good
export const test = base.extend<{ orders: OrderPage }>({
  orders: async ({ page }, use) => use(new OrderPage(page)),
});
```

Khi cần ghép nhiều nhóm fixture:

```ts
import { mergeTests } from '@playwright/test';
import { test as orderTest } from './orderFixtures';
import { test as adminTest } from './adminFixtures';

export const test = mergeTests(orderTest, adminTest);
```

Đánh đổi: `App` tiện khi gõ (`app.` là thấy hết), fixture riêng thì nhẹ và tách rời. Cả hai đều có thể hợp lý, miễn là bạn chọn có lý do.

Mẫu ghi quyết định thiết kế (ADR), nửa trang là đủ:

```text
Tiêu đề:     Dùng thư mục shared cho page object
Bối cảnh:    3 suite đang copy cùng 12 file; tháng trước sửa 1 lỗi ở 3 nơi
Lựa chọn:    copy / shared / package
Quyết định:  shared, vì cùng một đội và một repo
Hệ quả:      đổi file shared phải chạy smoke của cả 3 suite
Xem lại khi: có đội khác muốn dùng
```
@practice
[B] Với 5 thay đổi giả định (đổi label, thêm môi trường, đổi cách đăng nhập, thêm role, nâng UI5), đếm số file phải sửa trong dự án của bạn.
[I] Tách class `App` của bạn thành các fixture riêng. So sánh trước và sau.
[A] Viết một ADR cho vấn đề trùng page object giữa các suite ở nơi bạn làm, có ít nhất 3 lựa chọn và cách kiểm chứng.
@quiz
Q: Hai đội, hai repo, cùng cần một bộ page object, lịch phát hành khác nhau. Cách nào hợp nhất?
- Copy thủ công
- Thư mục shared
* Package có phiên bản
> Mỗi đội nâng cấp khi sẵn sàng. Thư mục shared không vượt qua được ranh giới repo một cách gọn gàng.
Q: Vì sao "xây sẵn cho tương lai" thường gây hại?
> Bạn đoán sai nhu cầu và phải bảo trì phần không ai dùng. Code đơn giản dễ mở rộng hơn code trừu tượng sai.
@real
Khi lead hỏi "vì sao làm thế này?", một ADR ngắn trả lời tốt hơn trí nhớ. Nó còn giúp người sau không lặp lại cuộc tranh luận cũ.
@summary
- Đo bằng số chỗ phải sửa khi có thay đổi.
- Chọn cách đơn giản nhất đủ dùng.
- Ghi lại quyết định và lý do.

# L36 | Chất lượng code và review | 4 giờ
@goal
- Thiết lập ESLint, Prettier và type check.
- Giảm `any` từng bước.
- Review code như một senior.
@theory
Máy nên bắt lỗi máy bắt được, để con người dành sức cho thiết kế và ý nghĩa của test.

| Công cụ | Lo việc gì |
|---|---|
| `tsc --noEmit` | Sai kiểu |
| ESLint | Lỗi logic và thói quen xấu, ví dụ thiếu `await` |
| Prettier | Định dạng, hết tranh cãi về dấu cách |

Luật quan trọng nhất cho automation: **`no-floating-promises`**, bắt mọi Promise bị bỏ quên `await`.

**Review theo thứ tự quan trọng:**
1. **Đúng**: test có chứng minh điều tên nó nói không? Có thể PASS giả không?
2. **Ổn định**: chờ theo điều kiện? Phụ thuộc dữ liệu chung?
3. **An toàn**: có secret không? Có dọn dẹp không?
4. **Bảo trì**: đúng tầng, đặt tên rõ, không trùng lặp?
5. **Phong cách**: để cho công cụ.

Nhận xét tốt = *vấn đề + hậu quả + đề xuất*.
@code
```bash
npm install -D eslint typescript-eslint eslint-plugin-playwright prettier
```

`eslint.config.mjs`

```js
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  { ignores: ['node_modules', 'playwright-report', 'test-results'] },
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.base],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  { files: ['tests/**/*.ts'], ...playwright.configs['flat/recommended'] },
);
```

- `projectService` cho ESLint biết kiểu dữ liệu; luật về Promise cần điều này.
- `any` để ở mức `warn`: dự án cũ không thể sửa hết trong một ngày.
- Plugin Playwright cảnh báo `waitForTimeout`, `force: true`, và `test.only` bị bỏ quên.

Giảm `any` ở ranh giới với trang web:

```ts bad
const value = await page.evaluate((id) => (window as any).sap.ui.getCore().byId(id).getValue(), id);
```

```ts good
interface Ui5Control { getValue(): string; getEditable(): boolean }
interface Ui5Window { sap: { ui: { getCore(): { byId(id: string): Ui5Control | undefined } } } }

const value = await page.evaluate((id) => {
  const w = window as unknown as Ui5Window;
  return w.sap.ui.getCore().byId(id)?.getValue() ?? null;
}, id);
```

Giờ `byId` có thể trả về `undefined`, và TypeScript buộc bạn xử lý điều đó.

Ví dụ nhận xét review:

```text
Kém:  "Chỗ này không ổn."
Tốt:  "confirm() bỏ qua khi không có nút OK. Nếu dialog đổi thành 'Yes',
       test sẽ chạy tiếp và fail ở bước lưu, rất khó tìm.
       Đề xuất: bỏ if, để click tự báo lỗi."
```
@practice
[B] Cài ESLint, cố tình bỏ một `await`, xác nhận bị báo lỗi. Thêm script `npm run lint`.
[I] Review một file của đồng nghiệp hoặc của AI theo 5 mức trên. Viết ít nhất 5 nhận xét đúng mẫu.
[A] Chọn một file nhiều `any`. Giảm một nửa mà không đổi hành vi. Bạn có phát hiện bug ẩn nào không?
@quiz
Q: Bạn chỉ có 10 phút review một test mới. Xem gì trước?
- Cách đặt tên biến
* Test có thể PASS khi sản phẩm sai không
- Định dạng code
> Một PASS giả gây hại hơn code xấu. Cách thử nhanh: đảo kỳ vọng hoặc tắt tính năng, xem test có fail không.
Q: Vì sao AI viết code vẫn cần bạn review?
> AI không biết nghiệp vụ và môi trường của bạn. Code có thể gọn gàng và chạy được, nhưng kiểm tra sai điều cần kiểm tra.
@real
Kỹ thuật **mutation bằng tay**: cố tình làm sai sản phẩm hoặc kỳ vọng rồi chạy lại. Nếu test vẫn xanh, nó không bảo vệ bạn.
@summary
- Máy lo kiểu, `await`, định dạng.
- Người lo ý nghĩa và PASS giả.
- Nhận xét: vấn đề, hậu quả, đề xuất.

# L37 | Làm việc nhóm với Git | 3 giờ
@goal
- Làm trọn quy trình nhánh → merge request → review → merge.
- Giải quyết conflict một cách hiểu biết.
- Chọn đúng nhánh đích.
@theory
```text
develop ──●────────────●──────►
           \          /
            ●──●──●──●   test/cart-negative   (nhánh của bạn)
```

1. Tạo nhánh từ nhánh đích **mới nhất**.
2. Commit nhỏ, push.
3. Mở merge request (MR) vào đúng nhánh đích của dự án. Nhiều đội dùng `develop`, và chỉ lead mới đưa từ `develop` sang `main`.
4. Sửa theo review, push tiếp vào cùng nhánh.
5. Merge, xoá nhánh.

**Conflict** xảy ra khi hai người sửa cùng một chỗ. Git không biết ai đúng, nên hỏi bạn. Giải quyết conflict là **hiểu ý định của cả hai bên**, không phải chọn đại một bên.

**merge hay rebase?** `merge` giữ nguyên lịch sử, an toàn. `rebase` viết lại commit cho thẳng hàng. Chỉ rebase nhánh của riêng bạn; không rebase nhánh người khác đang dùng.

**MR tốt thì nhỏ**: một mục đích, đọc được trong 15 phút.
@code
```bash
git fetch origin
git switch -c test/cart-negative origin/develop   # nhánh mới từ develop mới nhất
# ...sửa, commit...
git push -u origin test/cart-negative             # rồi mở MR vào develop
```

Cập nhật nhánh và xử lý conflict:

```bash
git fetch origin
git merge origin/develop
# CONFLICT in pages/CartPage.ts
```

```text
<<<<<<< HEAD
  await this.page.getByRole('button', { name: 'Remove' }).click();
=======
  await this.item(name).getByRole('button').click();
>>>>>>> origin/develop
```

- Phần trên (`HEAD`): của bạn, đúng tên nút.
- Phần dưới: của đồng nghiệp, đúng sản phẩm.
- Kết quả đúng lấy **cả hai ý**:

```ts
await this.item(name).getByRole('button', { name: 'Remove' }).click();
```

```bash
npx tsc --noEmit && npx playwright test tests/cart.spec.ts   # kiểm tra lại
git add pages/CartPage.ts
git commit
git push
```

Đang rối thì quay lại an toàn: `git merge --abort`.

Mẫu mô tả MR:

```text
Mục đích:     Thêm 4 case phủ định cho giỏ hàng
Thay đổi:     CartPage.remove() nhận tên sản phẩm
Đã kiểm tra:  12/12 PASS trên dev, lặp 5 lần
Lưu ý:        CT-07 FAIL do bug đã biết (có link)
```
@practice
[B] Tạo nhánh, 2 commit, push, mở MR trong repo luyện tập của bạn và tự review.
[I] Tự tạo conflict bằng hai nhánh cùng sửa một phương thức, rồi giải quyết như ví dụ trên.
[A] Tự làm trọn một MR thật vào nhánh đúng của đội, không nhờ AI chạy lệnh Git.
@quiz
Q: Trước khi mở MR, làm sao biết nhánh đích đúng?
- Luôn là main
* Xem quy ước của dự án và các MR gần đây
- Chọn nhánh mới nhất
> Merge nhầm vào `main` có thể đưa code chưa duyệt ra ngoài.
Q: Sau khi giải quyết conflict, bước nào hay bị quên nhất?
> Chạy lại type check và test. Git hết conflict không có nghĩa là code còn đúng.
@real
Người review không thấy những gì bạn đã thử. Mô tả MR rõ ràng giúp lead duyệt nhanh, và giúp chính bạn khi nhìn lại sau ba tháng.
@summary
- Nhánh từ đích mới nhất, MR nhỏ, đúng đích.
- Conflict: hiểu cả hai bên rồi mới gộp.
- Luôn chạy lại test sau khi gộp.

# L38 | CI với GitLab | 4 giờ
@goal
- Đọc và viết `.gitlab-ci.yml`.
- Dùng biến bí mật và artifact.
- Debug một pipeline fail.
@theory
**CI** tự chạy các kiểm tra mỗi khi có thay đổi, trên một máy sạch. Nó trả lời: "code này có chạy được ngoài máy của bạn không?"

| Khái niệm | Nghĩa |
|---|---|
| Pipeline | Toàn bộ quá trình |
| Stage | Giai đoạn; giai đoạn sau chờ giai đoạn trước |
| Job | Một việc, chạy trong một container |
| Runner | Máy thực hiện job |
| Artifact | File giữ lại sau job (báo cáo, trace) |
| Variable | Giá trị cấu hình và secret |

**Thứ tự hợp lý**: kiểm tra nhanh trước (type, lint: khoảng 1 phút), test chậm sau.

**Secret**: đặt ở Settings → CI/CD → Variables, bật *Masked* (che trong log) và *Protected* (chỉ nhánh được bảo vệ mới dùng được). Lưu ý: biến Protected sẽ **trống** trên nhánh thường.

**Câu hỏi quan trọng**: runner có truy cập được môi trường test không? Nếu hệ thống nằm trong mạng nội bộ, cần runner nội bộ. Hãy hỏi DevOps trước khi thiết kế.
@code
```yaml
stages: [check, test]

default:
  image: mcr.microsoft.com/playwright:v1.49.1-noble   # trùng phiên bản Playwright
  cache:
    key: { files: [package-lock.json] }
    paths: [.npm/]
  before_script:
    - npm ci --cache .npm --prefer-offline

typecheck-lint:
  stage: check
  script:
    - npx tsc --noEmit
    - npx eslint .

smoke:
  stage: test
  script:
    - npx playwright test --grep @smoke
  artifacts:
    when: always            # giữ cả khi fail: lúc đó mới cần nhất
    paths: [playwright-report/, test-results/]
    reports: { junit: results.xml }
    expire_in: 7 days

regression:
  stage: test
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"           # chỉ chạy theo lịch
  script:
    - npx playwright test
  artifacts:
    when: always
    paths: [playwright-report/, test-results/]
    expire_in: 14 days
```

- Image có sẵn trình duyệt. Nếu lệch phiên bản với `package.json`, bạn gặp lỗi *"Executable doesn't exist"*.
- `npm ci`: đúng lock file (L01).
- `when: always`: thiếu dòng này, báo cáo mất đúng lúc test fail.

Reporter JUnit để GitLab hiện kết quả ngay trong MR:

```ts
reporter: process.env.CI
  ? [['line'], ['html', { open: 'never' }], ['junit', { outputFile: 'results.xml' }]]
  : [['list'], ['html']],
```

Debug pipeline:

| Triệu chứng | Nghi ngờ |
|---|---|
| Máy tôi chạy được, CI thì không | File chưa commit, phân biệt hoa thường trong đường dẫn (Linux), múi giờ |
| Biến rỗng | Biến *Protected* trên nhánh thường |
| Chỉ chậm trên CI | Ít CPU hơn: giảm worker, không tăng timeout bừa |
| Fail ở `goto` | Runner không vào được môi trường |
@practice
[B] Viết pipeline chỉ có `typecheck-lint` cho repo luyện tập, làm nó xanh.
[I] Thêm job `smoke`. Cố tình cho một test fail, tải artifact về và debug chỉ bằng trace.
[A] Viết đề xuất CI cho suite thật: chạy khi nào, trên runner nào, secret ở đâu, ai nhận báo cáo, điều gì **không** nên chạy tự động.
?? Suite có sửa cấu hình dùng chung thì chạy tự động giữa giờ làm việc có an toàn không?
@quiz
Q: Vì sao cần `when: always` cho artifact?
* Mặc định chỉ giữ khi job thành công
- Để chạy nhanh hơn
- Để che secret
> Bạn cần báo cáo nhất chính là lúc job fail.
Q: `import './loginPage'` chạy trên Windows nhưng CI báo không thấy file `LoginPage.ts`. Vì sao?
> Linux phân biệt chữ hoa, chữ thường; Windows thì không.
@real
Bắt đầu nhỏ: type check và lint cho mọi MR mang lại giá trị ngay, không cần truy cập môi trường test. Regression theo lịch ban đêm là bước tiếp theo.
@summary
- Nhanh trước, chậm sau.
- Giữ báo cáo kể cả khi fail.
- Biết runner truy cập được gì.

# L39 | Mở rộng và bảo trì lâu dài | 3 giờ
@goal
- Quyết định mức song song an toàn.
- Tổ chức smoke và regression bằng tag.
- Có kế hoạch bảo trì và nâng cấp.
@theory
**Song song có giới hạn.** Playwright chạy nhanh hơn với nhiều worker, nhưng chỉ khi test không tranh nhau dữ liệu. Nếu hai test cùng bật/tắt một khuyến mãi trên cùng cửa hàng, kết quả sẽ sai.

| Tình huống | Cách làm |
|---|---|
| Test chỉ đọc | Nhiều worker |
| Mỗi worker có dữ liệu riêng | Nhiều worker, chia theo `parallelIndex` |
| Cùng sửa cấu hình chung | Một worker |

**Sharding**: chia bộ test ra nhiều máy: `--shard=1/3`, `2/3`, `3/3`.

**Tag** giúp chọn bộ chạy:
- `@smoke`: 5-10 phút, luồng sống còn, chạy thường xuyên.
- `@regression`: đầy đủ, chạy theo lịch hoặc trước khi release.

**Bảo trì là một phần của công việc.** Mỗi tháng: xem danh sách flaky, xoá test không còn giá trị, nâng thư viện, đọc release notes. Một test không ai tin hoặc không ai hiểu thì nên sửa hoặc xoá.

**Đo điều có ích**: tỷ lệ flaky, thời gian chạy, số bug thật tìm được, thời gian từ lúc fail tới lúc biết nguyên nhân. Số lượng test không nói lên chất lượng.
@code
```ts
test('đặt hàng thành công', { tag: ['@smoke', '@checkout'] }, async ({ page }) => { /* ... */ });
```

```bash
npx playwright test --grep @smoke
npx playwright test --grep-invert @slow
npx playwright test --shard=1/3
```

Chia project theo mức an toàn:

```ts
export default defineConfig({
  workers: 4,
  projects: [
    { name: 'readonly', testDir: 'tests/readonly', fullyParallel: true },
    { name: 'config-changing', testDir: 'tests/settings', dependencies: ['readonly'] },
  ],
});
```

`dependencies` bảo đảm nhóm sửa cấu hình chạy **sau** nhóm chỉ đọc. Nhưng các file trong nhóm đó vẫn có thể chạy song song với nhau. Muốn chắc chắn tuần tự, hãy chạy riêng:

```bash
npx playwright test --project=readonly --workers=4
npx playwright test --project=config-changing --no-deps --workers=1
```

Dữ liệu riêng cho từng worker:

```ts
export const test = base.extend<{}, { customer: string }>({
  customer: [
    async ({}, use, workerInfo) => use(`CUST_${workerInfo.parallelIndex + 1}`),
    { scope: 'worker' },
  ],
});
```

`parallelIndex` nằm trong khoảng 0 tới số worker − 1 và được dùng lại khi worker được tạo lại. `workerIndex` thì luôn tăng, nên không hợp để chọn từ một danh sách tài khoản cố định.

Nâng cấp an toàn:

```bash
git switch -c chore/playwright-upgrade
npm install -D @playwright/test@latest
npx playwright install
npx tsc --noEmit && npx playwright test --grep @smoke
# đổi luôn phiên bản image trong .gitlab-ci.yml
```
@practice
[B] Gắn `@smoke` cho 5 test quan trọng nhất và giải thích lựa chọn.
[I] Chạy bộ test với 1, 2, 4 worker. Ghi thời gian và số lỗi. Giải thích điểm bắt đầu có lỗi.
[A] Viết kế hoạch bảo trì 3 tháng cho một suite thật: việc định kỳ, người chịu trách nhiệm, tiêu chí xoá test.
@quiz
Q: Suite sửa cấu hình chung chạy 1 worker mất 2 giờ. Cách tăng tốc an toàn nhất?
- Tăng lên 8 worker
* Cho mỗi worker một cửa hàng test riêng, rồi mới tăng
- Xoá bước chờ
> Loại bỏ phần dùng chung trước, song song sau.
Q: Đội khoe có 2.000 test tự động. Bạn hỏi thêm gì?
> Bao nhiêu test ổn định? Chạy mất bao lâu? Quý vừa rồi tìm được bao nhiêu bug thật? Ai xử lý khi fail?
@real
Framework là một sản phẩm: có người dùng (đội QA), có bug, có phiên bản, và cần người chủ. Mục tiêu của lộ trình này là để bạn trở thành người chủ đó.
@summary
- Chỉ song song khi dữ liệu tách rời.
- Smoke nhanh, regression đủ.
- Bảo trì đều đặn, đo điều có ích.

# G6 | Mini-project và Gate 6 | Cuối tuần 22
@project
### Dự án: pipeline hoàn chỉnh
1. Job type check và lint chạy cho mọi MR.
2. Job smoke chạy trên trang demo, có báo cáo JUnit trong MR.
3. Lịch chạy regression ban đêm.
4. Artifact báo cáo giữ được cả khi fail.
5. Không có secret nào trong repo hay log.

Kèm một ADR về cách chia sẻ code giữa các suite.
@gate
Tự làm, không dùng AI.
- Đưa một thay đổi từ nhánh tới pipeline xanh và MR được review.
- Giải quyết một conflict có sẵn và giải thích lựa chọn.
- Debug một pipeline fail chỉ bằng log và artifact.
- Review một file 100 dòng, tìm ra lỗi quan trọng nhất.

**Đạt khi:** bạn có thể làm chủ một suite trong đội. Bạn đã sẵn sàng cho capstone.
