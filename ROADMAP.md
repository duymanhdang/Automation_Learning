# Lộ trình Automation QA

Lộ trình từ manual QA tới automation engineer làm việc độc lập. Các chặng, kỹ năng và tiêu chí đánh giá dùng được cho **mọi ngôn ngữ và framework**. Khoá học trong repo này chọn TypeScript và Playwright làm ví dụ; nếu bạn dùng Java, Python hay C#, hãy giữ nguyên thứ tự và thay công cụ theo [bảng tương đương](#3-bảng-tương-đương-giữa-các-ngôn-ngữ).

**Mục lục**

1. [Tổng quan](#1-tổng-quan)
2. [Chọn ngôn ngữ và công cụ](#2-chọn-ngôn-ngữ-và-công-cụ)
3. [Bảng tương đương giữa các ngôn ngữ](#3-bảng-tương-đương-giữa-các-ngôn-ngữ)
4. [Chi tiết từng chặng](#4-chi-tiết-từng-chặng)
5. [Capstone](#5-capstone)
6. [Nhịp học mỗi tuần](#6-nhịp-học-mỗi-tuần)
7. [Cách tự đánh giá](#7-cách-tự-đánh-giá)
8. [Hướng mở rộng sau lộ trình](#8-hướng-mở-rộng-sau-lộ-trình)
9. [Lỗi thường gặp khi học](#9-lỗi-thường-gặp-khi-học)
10. [Tài liệu chính thống](#10-tài-liệu-chính-thống)

## 1. Tổng quan

**Dành cho:** QA đã biết viết test case và báo bug, chưa cần biết lập trình.

**Thời lượng:** 28 tuần, 9 giờ mỗi tuần, tổng cộng 252 giờ. Đã biết lập trình thì có thể rút ngắn chặng 1.

| Chặng | Chủ đề | Tuần | Giờ | Kết quả | Bài trong khoá |
|---|---|---|---|---|---|
| 1 | Nền tảng lập trình và Git | 1–6 | 54 | Viết được chương trình nhỏ có xử lý lỗi | L01–L12 |
| 2 | UI automation cốt lõi | 7–11 | 45 | Bộ test UI ổn định, biết debug | L13–L21 |
| 3 | Thiết kế test | 12–16 | 45 | Bộ test có cấu trúc, chạy được ở môi trường khác | L22–L30 |
| 4 | API automation | 17–19 | 27 | Test API và dữ liệu, dùng API để chuẩn bị test | L31–L35 |
| 5 | Ứng dụng phức tạp và framework có sẵn | 20–22 | 27 | Đọc, sửa và mở rộng code của người khác | L36–L39 |
| 6 | Kiến trúc, làm việc nhóm và CI/CD | 23–24 | 18 | Test chạy tự động trong pipeline | L40–L45 |
| 7 | Capstone | 25–28 | 36 | Framework do chính bạn xây | C1–C5 |

**Vì sao học theo thứ tự này?** Mỗi chặng giải quyết vấn đề mà chặng trước để lại. Bạn viết test trực tiếp trước, thấy code lặp và khó sửa, rồi mới học Page Object. Học mẫu thiết kế trước khi gặp vấn đề thì chỉ thuộc mà không hiểu.

**Ba nguyên tắc**

1. **Tự viết trước, hỏi sau.** AI và đồng nghiệp dùng để gợi ý và phản biện, không viết thay.
2. **Không có bằng chứng thì không PASS.** Một PASS giả nguy hiểm hơn một test fail.
3. **Qua chặng bằng sản phẩm,** không phải bằng số bài đã đọc.

## 2. Chọn ngôn ngữ và công cụ

Chọn **một** bộ và học tới hết chặng 3 rồi hãy thử bộ khác. Kỹ năng chuyển đổi được; đổi công cụ giữa chừng thì mất thời gian.

### Ngôn ngữ

| Ngôn ngữ | Nên chọn khi |
|---|---|
| **TypeScript / JavaScript** | Đội làm web dùng JS/TS, muốn dùng chung ngôn ngữ với frontend |
| **Java** | Công ty có backend Java hoặc đã có bộ test Selenium |
| **Python** | Mới học lập trình, muốn cú pháp gọn, có làm thêm về dữ liệu |
| **C#** | Hệ thống dùng .NET |

Câu hỏi quyết định thường không phải là "ngôn ngữ nào tốt nhất" mà là **"đội của bạn đang dùng gì?"**. Dùng chung ngôn ngữ thì có người review và giúp đỡ.

### Công cụ UI

| Công cụ | Ngôn ngữ chính thức | Điểm mạnh | Cần cân nhắc |
|---|---|---|---|
| **Playwright** | TypeScript/JavaScript, Python, Java, C# | Auto-wait, nhiều tab và nhiều người dùng, trace để debug, có sẵn API testing | Không điều khiển ứng dụng di động native |
| **Selenium** | Java, Python, C#, JavaScript, Ruby | Chuẩn W3C WebDriver, hỗ trợ rộng, nhiều dự án đang dùng | Phải tự quản lý việc chờ và ghép thêm thư viện |
| **Cypress** | JavaScript/TypeScript | Dễ bắt đầu, giao diện chạy test trực quan | Chạy trong trình duyệt nên có giới hạn với nhiều tab |
| **WebdriverIO** | JavaScript/TypeScript | Dùng chung cách viết cho web và di động (qua Appium) | Nhiều cấu hình hơn |

### Ma trận quyết định

Cho mỗi công cụ từ 1 tới 5 điểm, nhân với trọng số, rồi so tổng:

| Tiêu chí | Trọng số gợi ý |
|---|---|
| Đội đã biết ngôn ngữ này | 5 |
| Chạy được ứng dụng cần test (iframe, nhiều tab, SSO, di động) | 5 |
| Dễ tìm nguyên nhân khi fail | 4 |
| Chạy được trong CI hiện có | 4 |
| Tài liệu và cộng đồng | 3 |
| Tốc độ chạy | 2 |

Trước khi chốt, hãy viết thử **luồng khó nhất** của ứng dụng trong 1–2 ngày. Đừng thử bằng màn hình đăng nhập.

## 3. Bảng tương đương giữa các ngôn ngữ

Các công cụ dưới đây là lựa chọn phổ biến, không phải lựa chọn duy nhất.

| Khái niệm | TypeScript | Java | Python | C# |
|---|---|---|---|---|
| Quản lý thư viện | npm | Maven, Gradle | pip, Poetry | NuGet |
| Chạy test | Playwright Test, Vitest | JUnit 5, TestNG | pytest | NUnit, xUnit |
| Chuẩn bị và dọn dẹp | Fixture | `@BeforeEach` / `@AfterEach` | Fixture của pytest | `[SetUp]` / `[TearDown]` |
| Data-driven | Vòng lặp tạo test | `@ParameterizedTest` | `@pytest.mark.parametrize` | `[TestCase]` |
| Kiểu dữ liệu cho response | `interface`, `type` | `record`, class | `dataclass`, Pydantic | `record`, class |
| Chờ theo điều kiện | `expect.poll`, locator assertion | `WebDriverWait`, Awaitility | `WebDriverWait`, `expect` của Playwright | `WebDriverWait`, `Expect` của Playwright |
| Gọi API | `request` của Playwright | REST Assured | requests, httpx | HttpClient, RestSharp |
| Kiểm tra chất lượng code | ESLint, Prettier | Checkstyle, SpotBugs | Ruff, mypy | Roslyn analyzers |
| Báo cáo | HTML report, Allure | Allure | pytest-html, Allure | Allure |

Những thứ **không đổi** dù dùng ngôn ngữ nào: cách chọn locator, chờ theo điều kiện, Page Object, dữ liệu test độc lập, assertion có ý nghĩa, phân loại lỗi, review code và CI.

## 4. Chi tiết từng chặng

Mỗi chặng có mục tiêu, nội dung, dự án và **điều kiện qua chặng**. Chưa đạt điều kiện thì ở lại, đừng học tiếp.

### Chặng 1. Nền tảng lập trình và Git (tuần 1–6)

**Mục tiêu:** đọc hiểu code automation và tự viết được chương trình nhỏ.

| Chủ đề | Cần làm được | Vì sao automation cần |
|---|---|---|
| Công cụ, cấu trúc dự án | Cài đặt, chạy, đọc lỗi cài đặt | Mọi dự án bắt đầu từ đây |
| Git cơ bản | commit, branch, push, xem lịch sử | Làm việc an toàn, quay lại khi hỏng |
| Biến, kiểu dữ liệu, so sánh | Giải thích vì sao `"01"` khác `1` | So sánh sai tạo ra PASS giả |
| Điều kiện, vòng lặp, hàm | Tách logic thành hàm nhỏ | Giảm lặp code |
| Danh sách, object, map | Lọc, biến đổi, gộp dữ liệu | Xử lý bảng và response |
| Chuỗi và regex | Lấy mã đơn, số tiền từ câu thông báo | Đọc dữ liệu trên giao diện |
| Kiểu dữ liệu và mô hình | Mô tả test data bằng kiểu rõ ràng | Phát hiện lỗi trước khi chạy |
| Module, file, xử lý lỗi | Báo lỗi có ngữ cảnh, không nuốt lỗi | Biết vì sao test hỏng |
| Bất đồng bộ và chờ | Giải thích thứ tự chạy, viết hàm chờ có timeout | Nguồn gây flaky lớn nhất |

> Với Java và C#, phần "bất đồng bộ" chủ yếu là chờ theo điều kiện (explicit wait). Với TypeScript và Python async, cần học thêm `async/await`.

**Dự án:** chương trình đọc file kết quả test, đếm PASS/FAIL, nhóm lỗi theo nguyên nhân; và một hàm chờ theo điều kiện có timeout.

**Điều kiện qua chặng**
- [ ] Viết chương trình 40–60 dòng trong 60 phút, không dùng AI.
- [ ] Giải thích từng dòng code của mình cho người khác.
- [ ] File rỗng, file thiếu hoặc dữ liệu sai đều có thông báo rõ ràng.
- [ ] Làm việc trên branch, commit nhỏ và có ý nghĩa.

### Chặng 2. UI automation cốt lõi (tuần 7–11)

**Mục tiêu:** viết test UI ổn định và tự tìm được nguyên nhân khi fail.

| Chủ đề | Cần làm được |
|---|---|
| Chọn case và tầng test | Giải thích case nào nên tự động hoá, ở tầng UI, API hay unit |
| Thiết kế test | Phân vùng tương đương, giá trị biên, bảng quyết định, chuyển trạng thái |
| Test runner và trình duyệt | Cấu hình, chạy một test, chạy theo tên hoặc tag |
| Locator | Chọn theo thứ tự: vai trò và tên hiển thị → label → test id → CSS → XPath |
| Hành động và chờ | Chờ theo điều kiện, không dùng thời gian cố định |
| Assertion | Kiểm tra kết quả nghiệp vụ; biết kiểm tra phủ định đúng cách |
| Debug | Dùng trace, ảnh, log; khoanh vùng nguyên nhân thay vì đoán |
| Bug report | Xác nhận lỗi bằng tay, rút gọn bước, viết để dev tái hiện được ngay |
| Tương tác khó | iframe, tab mới, upload, download, dialog, toast |

**Hai quy tắc chọn locator:** người dùng nhìn thấy gì thì tìm theo cái đó; và locator phải trỏ tới đúng một phần tử.

**Dự án:** 12 test cho một trang bán hàng demo: đăng nhập, sắp xếp, giỏ hàng, thanh toán, gồm ít nhất 4 case phủ định.

**Điều kiện qua chặng**
- [ ] 12 test chạy 10 lần liên tiếp, không lần nào flaky.
- [ ] Không có lệnh chờ theo thời gian cố định.
- [ ] Tìm đúng nguyên nhân của 3 test hỏng do người khác cài lỗi, trong 45 phút.
- [ ] Cố tình làm sai kỳ vọng thì test phải fail.

### Chặng 3. Thiết kế test (tuần 12–16)

**Mục tiêu:** bộ test dễ đọc, dễ sửa, và chạy được ở môi trường khác mà không sửa code test.

| Chủ đề | Cần làm được |
|---|---|
| Class và đối tượng | Biết khi nào cần class, khi nào chỉ cần hàm |
| Page Object | Giấu locator, đưa ra hành động và trạng thái |
| Component | Tái sử dụng bảng, dialog, ô chọn ngày |
| Business flow | Gom các bước nghiệp vụ lặp lại |
| Fixture và hook | Chuẩn bị, dọn dẹp, kể cả khi test fail |
| Cấu hình và secret | URL theo môi trường; mật khẩu nằm ngoài Git |
| Đăng nhập | Dùng lại phiên đăng nhập, nhiều vai trò trong một test |
| Dữ liệu test | Duy nhất mỗi lần chạy, data-driven, tự dọn |

**Phân tầng, chỉ gọi từ trên xuống:**

```text
Test           Kiểm tra điều gì
  Flow         Các bước nghiệp vụ
    Page       Một màn hình
      Component  Một phần dùng lại của màn hình
Config, data, API client dùng chung cho các tầng trên
```

**Mẫu thiết kế khác có thể gặp:** Screenplay (mô tả theo người dùng và nhiệm vụ), và BDD với Cucumber hoặc tương đương. Chỉ dùng BDD khi người không viết code thật sự đọc và góp ý vào kịch bản; nếu không, nó chỉ thêm một lớp phải bảo trì.

**Dự án:** refactor bộ test chặng 2 theo phân tầng trên, thêm vai trò thứ hai và môi trường thứ hai.

**Điều kiện qua chặng**
- [ ] Đổi một locator thì chỉ sửa một chỗ.
- [ ] Thêm môi trường mới chỉ bằng file cấu hình.
- [ ] Mỗi test chạy riêng được và chạy theo thứ tự bất kỳ.
- [ ] Không có mật khẩu trong lịch sử Git.

### Chặng 4. API automation (tuần 17–19)

**Mục tiêu:** test API trực tiếp, và dùng API để chuẩn bị dữ liệu cho test UI.

| Chủ đề | Cần làm được |
|---|---|
| HTTP | Phương thức, header, status code, body |
| Xác thực và phân quyền | Token, cookie, CSRF; phân biệt 401 và 403; bảng vai trò × hành động |
| Client có kiểu | Một client dùng chung, lỗi kèm method, URL, status và body |
| Kiểm tra response | Status, cấu trúc (schema), giá trị, trường hợp lỗi |
| SQL | Lọc, nối bảng, gom nhóm; tìm dữ liệu trùng và mồ côi; chỉ đọc |
| Kết hợp API và UI | Chuẩn bị bằng API, kiểm tra bằng UI, dọn dẹp bằng API |
| Chặn và giả lập mạng | Thử trạng thái lỗi, rỗng, chậm |

Nguyên tắc tương tự áp dụng cho REST, GraphQL và OData; khác nhau ở cách viết request và đọc lỗi.

**Nên test ở tầng nào?**

| Cần kiểm tra | Tầng phù hợp |
|---|---|
| Công thức, nhiều tổ hợp dữ liệu | Unit hoặc API |
| Quyền truy cập, dữ liệu sai | API |
| Hiển thị, tương tác, luồng chính của người dùng | UI |

**Dự án:** bộ test cho một API đặt phòng demo: tạo, đọc, sửa, xoá, dữ liệu sai và không có quyền.

**Điều kiện qua chặng**
- [ ] Test tự tạo và tự xoá dữ liệu của mình.
- [ ] Lỗi API hiện đủ thông tin để sửa mà không cần chạy lại.
- [ ] Giải thích được vì sao mỗi case nằm ở tầng API hay UI.

### Chặng 5. Ứng dụng phức tạp và framework có sẵn (tuần 20–22)

**Mục tiêu:** làm việc được với ứng dụng khó và với code không phải do mình viết. Đây là phần lớn công việc thực tế.

**Ứng dụng phức tạp** là ứng dụng có giao diện do thư viện tự sinh ra, id thay đổi, bảng ảo chỉ vẽ những dòng đang thấy, hoặc Shadow DOM. Ví dụ: SAP UI5, Salesforce, các bộ component doanh nghiệp. Cách tiếp cận chung:

1. Tìm thứ ổn định: vai trò, label, test id, rồi mới tới cấu trúc.
2. Chờ tín hiệu ứng dụng đã xử lý xong, không chỉ chờ phần tử xuất hiện.
3. Khi buộc phải gọi vào API của giao diện, chỉ dùng cho phần chuẩn bị. Hành vi đang test phải thao tác như người dùng.
4. Đề nghị dev thêm test id. Đây thường là cách rẻ nhất.

**Đọc một framework lạ:** chọn một test đơn giản, đi từ test tới trình duyệt, ghi lại từng tầng. Đừng đọc từng file từ đầu.

**Phân loại khi test fail**

| Loại | Dấu hiệu | Việc cần làm |
|---|---|---|
| Sản phẩm | Làm tay cùng dữ liệu cũng sai | Báo bug |
| Test | Làm tay đúng, script luôn fail | Sửa script |
| Dữ liệu | Thiếu hoặc bị người khác thay đổi | Sửa phần chuẩn bị |
| Môi trường | Không truy cập được, sai phiên bản | Báo người phụ trách |
| Flaky | Lúc đạt lúc không | Tìm nguyên nhân gốc, đừng chỉ chạy lại |

**Năm kết quả nên tách riêng**

| Kết quả | Nghĩa |
|---|---|
| PASS | Có bằng chứng là đúng |
| FAIL | Có bằng chứng là sai |
| BLOCKED | Thiếu điều kiện để chạy |
| INCONCLUSIVE | Chạy được nhưng không chứng minh được gì |
| ERROR | Script hỏng |

**Dự án:** lấy một dự án test mã nguồn mở, sửa một điểm yếu và thêm một case mới theo đúng phong cách của dự án.

**Điều kiện qua chặng**
- [ ] Vẽ được đường đi của một test qua các tầng.
- [ ] Phân loại đúng 5 lỗi mẫu kèm bằng chứng.
- [ ] Thay đổi của bạn qua được review mà không phá test khác.

### Chặng 6. Kiến trúc, làm việc nhóm và CI/CD (tuần 23–24)

**Mục tiêu:** người khác dùng được bộ test của bạn, và nó tự chạy.

| Chủ đề | Cần làm được |
|---|---|
| Kiến trúc | Ghi lại quyết định thiết kế và lý do |
| Review code | Hỏi trước tiên: test này có thể PASS khi sản phẩm sai không? |
| Git nhóm | Branch, pull request / merge request, xử lý conflict |
| CI/CD | Chạy kiểm tra code, smoke, rồi regression; lưu báo cáo |
| Song song | Chỉ tăng số luồng khi dữ liệu đã độc lập |
| Bảo trì | Gắn tag, xoá test không còn giá trị, cập nhật thư viện |

**Pipeline mẫu, dùng được cho GitHub Actions, GitLab CI, Jenkins, Azure DevOps:**

| Khi nào | Chạy gì | Thời gian nên giữ |
|---|---|---|
| Mỗi pull request | Kiểm tra code và smoke | Dưới 10 phút |
| Mỗi đêm | Toàn bộ regression | Xong trước giờ làm việc |
| Trước khi phát hành | Regression và các case rủi ro cao | Theo kế hoạch phát hành |

**Dự án:** đưa bộ test vào pipeline, secret nằm trong phần cấu hình của CI, có báo cáo để tải về.

**Điều kiện qua chặng**
- [ ] Người khác clone về và chạy được chỉ bằng README.
- [ ] Pipeline fail khi test fail, và báo cáo vẫn được lưu.
- [ ] Review code của người khác, đưa ra 5 nhận xét có lý do.

## 5. Capstone

**Tuần 25–28.** Xây một bộ regression test từ **thư mục rỗng** cho một tính năng thật hoặc một trang demo, 12–15 case.

| Tuần | Công việc |
|---|---|
| 25 | Chọn phạm vi, thiết kế một trang, dựng nền móng |
| 26 | Page object và 6 case đầu |
| 27 | API, dữ liệu, case phủ định |
| 28 | Báo cáo, CI, tài liệu và bảo vệ |

**Bảng điểm, đạt từ 80/100**

| Hạng mục | Điểm |
|---|---|
| Cấu trúc và quyết định thiết kế | 15 |
| Page object và component | 15 |
| Test và assertion đúng, trung thực | 15 |
| Debug lỗi cài sẵn | 15 |
| Hàm dùng chung và kiểu dữ liệu | 10 |
| Dữ liệu và đăng nhập | 10 |
| Bảo trì và mở rộng | 10 |
| Git, CI và tài liệu | 10 |

**Bảo vệ:** demo, giải thích 5 đoạn code bất kỳ, làm một thay đổi mới trực tiếp trong 60 phút, và nói bạn sẽ làm khác điều gì.

## 6. Nhịp học mỗi tuần

| Ngày | Việc | Thời gian |
|---|---|---|
| Thứ 2 | Bài học mới | 1 giờ |
| Thứ 3 | Bài tập cơ bản | 1 giờ |
| Thứ 4 | Bài tập trung bình | 1 giờ |
| Thứ 5 | Đọc code dự án thật | 1 giờ |
| Thứ 6 | Review code | 30 phút |
| Thứ 7 | Mini-project | 3 giờ |
| Chủ nhật | Sửa lỗi và ôn tập | 1,5 giờ |

Hơn một nửa thời gian là tự viết code. Nếu chỉ có 5 giờ mỗi tuần, giữ nguyên tỉ lệ và kéo dài lịch lên khoảng 50 tuần.

## 7. Cách tự đánh giá

Khoá học trong repo có **bài kiểm tra cuối chặng** cho chặng 1–6: 10 câu kiến thức, 2 bài viết code và 2 bài tìm lỗi, có đồng hồ, chấm tự động, đạt từ 80/100. Bài này đo phần tự viết được; nó không thay cho dự án và điều kiện qua chặng.

Chấm từng chủ đề sau khi làm bài tập, và chấm lại sau một tuần:

| Điểm | Nghĩa |
|---|---|
| 0 | Chưa biết |
| 1 | Hiểu khi đọc, chưa tự viết được |
| 2 | Viết được khi có gợi ý |
| 3 | Tự viết được, không cần gợi ý |
| 4 | Tự viết, giải thích và review được bài của người khác |

Cần **từ 3 điểm** cho các chủ đề chính của một chặng trước khi sang chặng sau.

| Cột mốc | Tuần | Bạn có thể |
|---|---|---|
| Người đọc | 6 | Đọc hiểu code của một framework |
| Người viết test | 11 | Viết và debug test UI |
| Người thiết kế | 16 | Tổ chức một bộ test |
| Người bảo trì | 24 | Mở rộng bộ test đang chạy |
| Người làm chủ | 28 | Xây và bảo vệ framework của mình |

## 8. Hướng mở rộng sau lộ trình

Chọn theo nhu cầu công việc, mỗi lần một hướng.

| Hướng | Học khi | Công cụ thường gặp |
|---|---|---|
| Mobile | Sản phẩm có ứng dụng Android hoặc iOS | Appium, Espresso, XCUITest, Maestro |
| Hiệu năng | Cần biết hệ thống chịu tải tới đâu | k6, JMeter, Gatling, Locust |
| Contract testing | Nhiều service do nhiều đội phát triển | Pact |
| Visual testing | Lỗi giao diện hay lọt qua | So ảnh có sẵn trong Playwright, Percy, Applitools |
| Accessibility | Sản phẩm công khai hoặc có yêu cầu pháp lý | axe-core, Lighthouse |
| Bảo mật cơ bản | Ứng dụng giữ dữ liệu nhạy cảm | OWASP ZAP, OWASP Top 10 |
| Môi trường và hạ tầng | Cần dựng môi trường test ổn định | Docker, Testcontainers |
| AI trong testing | Đã tự viết và review được test | Trợ lý viết code, sinh dữ liệu test |

Chỉ kiểm tra hiệu năng và bảo mật trên hệ thống bạn **được phép** kiểm tra.

## 9. Lỗi thường gặp khi học

| Lỗi | Nên làm |
|---|---|
| Học 3 công cụ cùng lúc | Một ngôn ngữ, một công cụ tới hết chặng 3 |
| Xem video mà không gõ code | Mỗi giờ học có ít nhất một giờ viết |
| Xây framework trước khi có test | Viết test trước, tách phần lặp sau |
| Chép code của AI khi chưa hiểu | Giải thích được từng dòng thì mới commit |
| Tự động hoá mọi test case | Ưu tiên case chạy thường xuyên, ổn định, rủi ro cao |
| Thêm lệnh chờ cố định khi test fail | Tìm điều kiện cần chờ |
| Chạy lại tới khi xanh | Ghi nhận flaky và tìm nguyên nhân |
| Đo thành công bằng số lượng test | Đo bằng bug tìm được, độ ổn định và thời gian phản hồi |

## 10. Tài liệu chính thống

| Chủ đề | Tài liệu |
|---|---|
| Git | [Git documentation](https://git-scm.com/doc) |
| JavaScript | [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) |
| TypeScript | [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/) |
| Java | [Dev.java Learn](https://dev.java/learn/) |
| Python | [The Python Tutorial](https://docs.python.org/3/tutorial/) |
| C# | [C# documentation](https://learn.microsoft.com/en-us/dotnet/csharp/) |
| Playwright | [Playwright docs](https://playwright.dev/docs/intro) |
| Selenium | [Selenium documentation](https://www.selenium.dev/documentation/) |
| Cypress | [Cypress docs](https://docs.cypress.io/) |
| WebdriverIO | [WebdriverIO docs](https://webdriver.io/docs/gettingstarted) |
| pytest | [pytest documentation](https://docs.pytest.org/) |
| JUnit | [JUnit](https://junit.org/) |
| HTTP | [MDN HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP) |
| GitHub Actions | [GitHub Actions docs](https://docs.github.com/en/actions) |
| GitLab CI/CD | [GitLab CI quick start](https://docs.gitlab.com/ci/quick_start/) |

**Trang để luyện tập:** [Sauce Demo](https://www.saucedemo.com/) (UI) và [Restful Booker](https://restful-booker.herokuapp.com/) (API).

---

Bắt đầu học: mở `docs/index.html` hoặc xem [README](README.md).
