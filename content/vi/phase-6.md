# L40 | Kiến trúc framework | 3 giờ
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
@more
- [Playwright: Fixtures](https://playwright.dev/docs/test-fixtures#combine-custom-fixtures-from-multiple-modules): ghép fixture từ nhiều file.
- [Playwright: Page object models](https://playwright.dev/docs/pom): cách nhìn chính thức về mẫu này, để so với cách của bạn.
- [npm: About semantic versioning](https://docs.npmjs.com/about-semantic-versioning/): ý nghĩa từng con số nếu bạn phát hành code dùng chung thành package.

# L41 | Chất lượng code và review | 3 giờ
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
npm install -D typescript@6 eslint typescript-eslint eslint-plugin-playwright prettier
```

Vì sao là `typescript@6`? `typescript-eslint` đọc kiểu dữ liệu qua giao diện lập trình của TypeScript, mà TypeScript 7.0 chưa có phần đó. Nếu dự án đang dùng bản 7, việc cài các công cụ này sẽ dừng lại với lỗi `ERESOLVE`. Trước khi lên bản 7, hãy xem các phiên bản được hỗ trợ trên trang của `typescript-eslint`.

`eslint.config.mjs`

```js
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default defineConfig(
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
  { files: ['tests/**/*.ts'], extends: [playwright.configs['flat/recommended']] },
);
```

- `defineConfig` là của chính ESLint. Dự án cũ dùng `tseslint.config(...)`, nay đã lỗi thời.
- `projectService` cho ESLint biết kiểu dữ liệu; luật về Promise cần điều này.
- `any` để ở mức `warn`: dự án cũ không thể sửa hết trong một ngày.
- Plugin Playwright báo `waitForTimeout` và `force: true` ở mức cảnh báo, còn `networkidle` và `test.only` bị bỏ quên ở mức lỗi.

Giảm `any` ở ranh giới với trang web:

```ts bad
const value = await page.evaluate((id) => {
  const Element = (window as any).sap.ui.require('sap/ui/core/Element');
  return Element.getElementById(id).getValue();
}, id);
```

```ts good
interface Ui5Control { getValue(): string; getEditable(): boolean }
interface Ui5Element { getElementById(id: string): Ui5Control | undefined }
interface Ui5Window { sap: { ui: { require(name: 'sap/ui/core/Element'): Ui5Element } } }

const value = await page.evaluate((id) => {
  const w = window as unknown as Ui5Window;
  const Element = w.sap.ui.require('sap/ui/core/Element');
  return Element.getElementById(id)?.getValue() ?? null;
}, id);
```

Giờ `getElementById` có thể trả về `undefined`, và TypeScript buộc bạn xử lý điều đó.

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
@more
- [typescript-eslint: Linting with type information](https://typescript-eslint.io/getting-started/typed-linting/): `projectService` hoạt động ra sao, và luật cần kiểu dữ liệu tốn thêm bao nhiêu thời gian chạy.
- [typescript-eslint: no-floating-promises](https://typescript-eslint.io/rules/no-floating-promises/): thêm ví dụ về promise bị bỏ quên.
- [typescript-eslint: Dependency versions](https://typescript-eslint.io/users/dependency-versions/): hiện nay phiên bản TypeScript và ESLint nào đi được với nhau.
- [Playwright: Best practices](https://playwright.dev/docs/best-practices): danh sách để đối chiếu với nhận xét review của bạn.

# L42 | Làm việc nhóm với Git | 3 giờ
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
- Thứ tự này đúng với `merge`. Khi `rebase`, hai bên đổi chỗ cho nhau, nên hãy đọc code, đừng chỉ nhìn nhãn.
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
@more
- [Pro Git: Basic branching and merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging): hình minh hoạ merge làm gì, gồm cả conflict.
- [Pro Git: Rebasing](https://git-scm.com/book/en/v2/Git-Branching-Rebasing): khi nào rebase có ích, khi nào gây hại cho đội.
- [GitLab: Merge requests](https://docs.gitlab.com/user/project/merge_requests/): tạo, review và cập nhật MR.

# L43 | CI với GitLab | 3 giờ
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
| Job | Một việc, thường chạy trong một container |
| Runner | Máy thực hiện job |
| Artifact | File giữ lại sau job (báo cáo, trace) |
| Variable | Giá trị cấu hình và secret |

**Thứ tự hợp lý**: kiểm tra nhanh trước (type, lint: khoảng 1 phút), test chậm sau.

**Secret**: đặt ở Settings → CI/CD → Variables, chọn *Masked* (che trong log) và bật *Protect variable* (chỉ nhánh và tag được bảo vệ mới dùng được). Lưu ý: biến Protected sẽ **trống** trên nhánh thường. Masked là lưới an toàn, không phải ổ khoá: nếu script in giá trị ra ở dạng đã biến đổi, GitLab không che được.

**Câu hỏi quan trọng**: runner có truy cập được môi trường test không? Nếu hệ thống nằm trong mạng nội bộ, cần runner nội bộ. Hãy hỏi DevOps trước khi thiết kế.
@code
```yaml
stages: [check, test]

default:
  image: mcr.microsoft.com/playwright:v1.66.0-noble   # trùng phiên bản Playwright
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
- `when: always`: thiếu dòng này, báo cáo mất đúng lúc test fail. Chỉ các file dưới `reports:`, như file JUnit, là luôn được tải lên.

Reporter JUnit để GitLab hiện kết quả ngay trong MR. Hai cài đặt khác cũng dành cho CI:

```ts
workers: process.env.CI ? 1 : undefined,
globalTimeout: process.env.CI ? 45 * 60 * 1000 : undefined,   // 45 min
reporter: process.env.CI
  ? [['line'], ['html', { open: 'never' }], ['junit', { outputFile: 'results.xml' }]]
  : [['list'], ['html']],
```

- `workers: 1` là điểm khởi đầu an toàn mà Playwright khuyên dùng cho CI. Tăng lên khi runner mạnh và các test không dùng chung dữ liệu (L45).
- `globalTimeout` dừng một lượt chạy bị treo. Hãy đặt nó **ngắn hơn** timeout của job trong GitLab: nếu GitLab dừng job trước, bạn mất báo cáo, kể cả khi có `when: always`.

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
@more
- [Playwright: Continuous integration](https://playwright.dev/docs/ci): cấu hình chính thức cho CI, có ví dụ GitLab.
- [Playwright: Docker](https://playwright.dev/docs/docker): chọn tag image nào, và vì sao phiên bản phải khớp.
- [GitLab: CI/CD YAML reference](https://docs.gitlab.com/ci/yaml/): tra cứu mọi từ khoá trong `.gitlab-ci.yml`.
- [GitLab: CI/CD variables](https://docs.gitlab.com/ci/variables/): masked và protected thật sự bảo đảm điều gì.

# L44 | CI với GitHub Actions | 3 giờ
@goal
- Viết workflow chạy test khi có pull request.
- Lưu báo cáo và giữ secret an toàn.
- Chuyển đổi giữa GitLab CI và GitHub Actions.
@theory
Bài trước dùng GitLab CI. GitHub Actions có cùng ý tưởng, khác tên gọi:

| Ý tưởng | GitLab CI | GitHub Actions |
|---|---|---|
| File cấu hình | `.gitlab-ci.yml` | `.github/workflows/*.yml` |
| Khi nào chạy | `rules`, `workflow` | `on` |
| Một việc | job | job |
| Các lệnh | `script` | `steps` |
| Thứ tự | `stage`, `needs` | `needs` |
| Lưu file | `artifacts` | action `upload-artifact` |
| Biến bí mật | CI/CD variables | Secrets |
| Máy chạy | runner | `runs-on` |

Job trong GitHub Actions **chạy song song** trừ khi khai báo `needs`. Mỗi job chạy trên một máy mới, nên file của job này không có sẵn ở job kia.

**Action** là bước đóng gói sẵn, gọi bằng `uses`. Phần `@v7` là phiên bản. Chỉ dùng action từ nguồn tin cậy, vì nó chạy với quyền của workflow.

**Secret** lưu trong phần cài đặt của repo, đọc bằng `${{ secrets.TEN }}`. GitHub che giá trị trong log, nhưng che không hoàn hảo, nên đừng in ra. Workflow chạy từ một **fork** thường không nhận được secret; đây là cách bảo vệ chứ không phải lỗi.
@code
File `.github/workflows/test.yml`:

```yaml
name: Test
on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: '0 19 * * *'      # giờ UTC = 2 giờ sáng ở Việt Nam

permissions:
  contents: read              # chỉ cấp quyền cần dùng

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
        env:
          BASE_URL: ${{ vars.BASE_URL }}
          APP_PASSWORD: ${{ secrets.APP_PASSWORD }}
      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}      # lưu báo cáo cả khi test fail
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14
```

Đọc từng phần:
- `on`: chạy khi có pull request, khi `main` thay đổi, và mỗi đêm.
- `npm ci`: cài đúng phiên bản trong `package-lock.json`.
- `if: ${{ !cancelled() }}`: không có dòng này, test fail thì bước lưu báo cáo bị bỏ qua, đúng lúc bạn cần nó nhất.

Giữ thời gian chạy trong giới hạn ngay trong config, để báo cáo vẫn được tạo khi hết giờ:

```ts
export default defineConfig({
  globalTimeout: process.env.CI ? 30 * 60_000 : undefined,
  forbidOnly: !!process.env.CI,          // quên test.only thì CI fail
  retries: process.env.CI ? 1 : 0,
});
```

Chia bộ test cho 3 máy:

```yaml
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3]
    steps:
      # ...các bước cài đặt như trên
      - run: npx playwright test --shard=${{ matrix.shard }}/3
```

Chỉ chia máy khi test đã độc lập về dữ liệu (L45).
@practice
[B] Tạo một repo GitHub cho bộ test Sauce Demo của bạn và thêm workflow trên, bỏ phần secret. Mở một pull request và xem nó chạy.
[I] Cố tình làm một test fail. Tải báo cáo từ trang của lần chạy và mở trace. Sau đó bật quy tắc không cho merge khi test fail.
?? Tìm phần *branch protection* hoặc *rulesets* trong cài đặt của repo.
[A] Chuyển file `.gitlab-ci.yml` ở bài trước thành GitHub Actions, gồm smoke cho pull request và regression ban đêm.
?? Dùng `github.event_name` để quyết định chạy nhóm test nào.
@quiz
Q: Test fail, và không thấy báo cáo trong artifact. Nguyên nhân hay gặp?
- GitHub không hỗ trợ HTML
* Bước upload không có điều kiện `if`, nên bị bỏ qua khi bước trước fail
- Phải chạy lại lần hai
> Mặc định, một bước fail thì các bước sau không chạy.
Q: Hai job `build` và `test`, `test` cần kết quả của `build`. Cần khai báo gì?
- Đặt `test` phía dưới `build`
* `needs: build`, và chuyển file qua artifact
- Không cần gì, job chạy theo thứ tự trong file
> Job chạy song song trên các máy khác nhau, trừ khi có `needs`.
Q: Pull request từ fork chạy test bị lỗi thiếu mật khẩu. Vì sao, và nên làm gì?
> Secret không được gửi cho workflow từ fork để tránh bị đánh cắp. Nên tách nhóm test không cần secret cho fork, và chạy phần còn lại sau khi người phụ trách đã xem code.
@real
Repo của khoá học này cũng nằm trên GitHub. Đọc `package.json` của nó và thử viết một workflow chạy `npm test`: đó là bài tập nhỏ nhưng giống hệt việc bạn sẽ làm trong dự án thật.
@summary
- `on` quyết định khi nào, `jobs` quyết định việc gì, `needs` quyết định thứ tự.
- Luôn lưu báo cáo cả khi fail.
- Secret nằm trong cài đặt của repo, quyền cấp ở mức tối thiểu.
@more
- [Playwright: Setting up CI](https://playwright.dev/docs/ci-intro): workflow mẫu chính thức và cách xem báo cáo.
- [GitHub: Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax): tra mọi từ khoá trong file YAML.
- [GitHub: Using secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets): tạo và dùng secret.

# L45 | Mở rộng và bảo trì lâu dài | 3 giờ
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
| Cùng sửa cấu hình chung | Một worker, hoặc dùng chung một `lock` |

**Sharding**: chia bộ test ra nhiều máy: `--shard=1/3`, `2/3`, `3/3`. Khi không bật `fullyParallel`, Playwright chia theo file, nên một file quá lớn làm chậm cả một máy. Với `fullyParallel: true`, nó chia theo từng test.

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
npx playwright test --grep "@smoke"
npx playwright test --grep-invert "@slow"
npx playwright test --shard=1/3
```

Hãy giữ dấu nháy: trong PowerShell, `@smoke` không có nháy mang nghĩa đặc biệt và không tới được Playwright.

Chia project theo mức an toàn:

```ts
export default defineConfig({
  workers: 4,
  projects: [
    { name: 'readonly', testDir: 'tests/readonly', fullyParallel: true },
    { name: 'config-changing', testDir: 'tests/settings', workers: 1, dependencies: ['readonly'] },
  ],
});
```

`dependencies` bảo đảm nhóm sửa cấu hình chạy **sau** nhóm chỉ đọc. Nếu một test chỉ đọc bị fail, nhóm thứ hai sẽ không chạy. `workers: 1` đặt trong project (từ Playwright 1.52) khiến nhóm đó chạy từng test một, còn `readonly` vẫn dùng 4 worker. Muốn chạy riêng nhóm thứ hai:

```bash
npx playwright test --project=config-changing --no-deps
```

Nếu chỉ vài test đụng tới cùng một cấu hình, bạn không cần tách cả project. Hãy cho chúng dùng chung một **lock** (từ Playwright 1.63):

```ts
test('tắt một khuyến mãi', { lock: 'promotion-settings' }, async ({ page }) => { /* ... */ });
```

Các test có cùng tên lock không bao giờ chạy cùng lúc, kể cả khi nằm ở file hay project khác nhau, còn mọi test khác vẫn song song. Nhưng lock chỉ có tác dụng trong **một lượt chạy**. Nó không chặn được máy khác, shard khác, hay đồng nghiệp đang dùng cùng môi trường.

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
npx tsc --noEmit && npx playwright test --grep "@smoke"
# đổi luôn phiên bản image trong .gitlab-ci.yml
```

Trước khi bắt đầu, hãy đọc mục "Breaking Changes" trong release notes của **mọi** phiên bản bạn nhảy qua, và kiểm tra phiên bản Node.js nào còn được hỗ trợ.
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
@more
- [Playwright: Parallelism](https://playwright.dev/docs/test-parallel): worker, lock, và khác biệt giữa `workerIndex` với `parallelIndex`.
- [Playwright: Sharding](https://playwright.dev/docs/test-sharding): chia một lượt chạy ra nhiều máy, rồi gộp các báo cáo lại thành một.
- [Playwright: Projects](https://playwright.dev/docs/test-projects): sự phụ thuộc giữa các nhóm test.
- [Playwright: Release notes](https://playwright.dev/docs/release-notes): tính năng mới và thay đổi phá vỡ tương thích, theo từng phiên bản.

# G6 | Mini-project và Gate 6 | Cuối tuần 24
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
- Đạt từ 80/100 trong **bài kiểm tra cuối chặng** (mục cuối của danh mục bài học): có viết code, đồng hồ và chấm điểm tự động.
- Đưa một thay đổi từ nhánh tới pipeline xanh và MR được review.
- Giải quyết một conflict có sẵn và giải thích lựa chọn.
- Debug một pipeline fail chỉ bằng log và artifact.
- Review một file 100 dòng, tìm ra lỗi quan trọng nhất.

**Đạt khi:** bạn có thể làm chủ một suite trong đội. Bạn đã sẵn sàng cho capstone.
