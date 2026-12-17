# Automation QA Roadmap

Khoá tự học song ngữ (Việt / Anh) giúp QA trở thành automation engineer với **Playwright, TypeScript và Page Object Model**: 28 tuần, 45 bài học, 6 mini-project, 6 bài kiểm tra có chấm điểm và một capstone.

*A bilingual (Vietnamese / English) self-study course that takes a manual QA to automation engineer. Open `docs/index.html` and pick your language at the top right.*

![Trang chính của khoá học](docs/preview.png)

## Bạn muốn làm gì?

| Mục đích | Cần cài gì | Xem mục |
|---|---|---|
| Chỉ học | Trình duyệt | [Xem trang](#xem-trang) |
| Sửa nội dung, thêm bài | Git, Node.js, Chrome | [Cài đặt sau khi clone](#cài-đặt-sau-khi-clone) |
| Đưa lên web | Tài khoản GitHub | [GitHub Pages](#đưa-lên-web-bằng-github-pages) |

## Xem trang

Tải repo về (**Code → Download ZIP**, hoặc `git clone`), rồi mở file `docs/index.html` bằng Chrome hoặc Edge. Không cần cài đặt gì, chỉ cần mạng để tải font chữ.

Tiến độ, điểm kiểm tra, ngôn ngữ và giao diện sáng/tối được lưu **trong trình duyệt trên máy đó**. Đổi máy hoặc đổi trình duyệt thì bắt đầu lại từ đầu.

## Nội dung

| Tab | Nội dung | Bài | Tuần |
|---|---|---|---|
| JS/TS & Git | Công cụ, Git, TypeScript, async/await | L01–L12 | 1–6 |
| Playwright | Chọn và thiết kế case, locator, auto-wait, assertion, debug, bug report | L13–L21 | 7–11 |
| POM & Fixtures | Page object, fixture, đăng nhập, dữ liệu test | L22–L30 | 12–16 |
| API Testing | HTTP, client có kiểu, schema, xác thực, SQL, OData, kết hợp API và UI | L31–L35 | 17–19 |
| SAP UI5 | Control UI5, đọc framework, phân loại lỗi, báo cáo | L36–L39 | 20–22 |
| CI/CD | Kiến trúc, review code, Git nhóm, GitLab CI, GitHub Actions | L40–L45 | 23–24 |
| Capstone | Tự xây một framework từ thư mục rỗng | C1–C5 | 25–28 |

Phase 1–6 kết thúc bằng một mini-project với điều kiện qua chặng (G1–G6) và một **bài kiểm tra cuối chặng**.

### Bài kiểm tra cuối chặng

| Phần | Điểm | Cách chấm |
|---|---|---|
| 10 câu kiến thức | 30 | Chọn đáp án |
| 2 bài viết code | 50 | Máy chạy code của bạn, có kiểm tra ẩn |
| 2 bài tìm và sửa lỗi | 20 | Máy chạy code của bạn, có kiểm tra ẩn |

- Có đồng hồ 90–100 phút, đạt từ 80 điểm. Kết quả chỉ ra bài nên ôn lại.
- Bài viết test được chấm bằng cách chạy trên ứng dụng đúng (phải pass) và trên các bản cài sẵn lỗi (phải fail).
- Các bài UI dùng **bản rút gọn của Playwright** chạy trong trang, không phải Playwright thật.
- Đây là bài **tự đánh giá**. Repo công khai nên ai cũng đọc được đáp án; đừng dùng điểm này để tuyển dụng hay xếp hạng.

Lộ trình chi tiết, dùng được cho nhiều ngôn ngữ và framework: [ROADMAP.md](ROADMAP.md).

## Cài đặt sau khi clone

Cần có:

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org/) bản LTS, từ 22.13 trở lên
- Google Chrome (dùng để chạy test)

```bash
git clone https://github.com/duymanhdang/Automation_Learning.git
cd Automation_Learning
node -v           # phải từ v22.13
npm ci            # cài đúng các phiên bản trong package-lock.json
npm test          # build, kiểm tra bài học, rồi chạy test giao diện
```

Chạy đúng thì bạn thấy dòng `Built 56 lessons into docs/`, dòng `OK: 56 lessons x 2 languages …`, và cuối cùng là `… passed`. Cả lệnh mất vài phút.

Commit lần đầu trên máy mới thì khai báo tên và email (email sẽ hiện công khai trên GitHub; có thể dùng địa chỉ `noreply` trong **Settings → Emails**):

```bash
git config user.name "Tên của bạn"
git config user.email "email-cua-ban@example.com"
```

## Làm việc hằng ngày

```bash
git pull                       # lấy bản mới nhất trước khi sửa
# ...sửa file trong content/, exams/ hoặc web/...
npm run build                  # rồi mở docs/index.html để xem
npm run check -- 2             # chỉ kiểm tra phase 2 (7 = capstone), nhanh hơn
npm run format
npm test                       # kiểm tra toàn bộ
git add .
git status                     # xem lại mình sắp commit gì
git commit -m "Mô tả thay đổi"
git push
```

Cần quyền ghi vào repo để `git push`. Người khác muốn đóng góp thì **Fork**, sửa trên bản của mình rồi mở pull request.

### Lỗi thường gặp

| Thông báo | Cách xử lý |
|---|---|
| `npm` hoặc `node` is not recognized | Cài Node.js rồi mở lại terminal |
| PowerShell: `running scripts is disabled on this system` | Dùng `npm.cmd` thay cho `npm`, hoặc chạy trong Git Bash / Command Prompt |
| `Chromium distribution 'chrome' is not found` | Cài Google Chrome |
| `structure differs` | Bản Việt và bản Anh lệch số mục, bài tập hoặc câu hỏi; xem mã bài trong thông báo |
| `No such built-in module: node:sqlite` | Node.js quá cũ, cần từ 22.13 |
| `! [rejected] … (fetch first)` khi push | Trên GitHub có commit mới hơn: `git pull --rebase` rồi push lại |
| `Permission denied` / `403` khi push | Đang đăng nhập tài khoản GitHub khác, hoặc chưa có quyền ghi |
| Sửa rồi mà trang không đổi | Chưa chạy `npm run build`, hoặc cần tải lại trang |

## Phát triển

| Lệnh | Việc |
|---|---|
| `npm run build` | Tạo lại `docs/` từ `content/`, `exams/` và `web/` |
| `npm run check` | Kiểm tra bài học, chạy các ví dụ code, kiểm tra kiểu code của đề |
| `npm test` | build + check + test giao diện và test chấm điểm |
| `npm run format` | Định dạng code |

### Cấu trúc

```text
content/vi, content/en   Nội dung bài học, mỗi phase một file
exams/                   Đề kiểm tra, mỗi phase một file
web/index.html           Khung trang
web/style.css            Giao diện, màu của từng phase, sáng/tối
web/text.js              Chữ trên giao diện và dữ liệu roadmap
web/icons.js             Icon
web/app.js               Điều hướng, quiz, tiến độ, ngôn ngữ
web/exam/page.js         Trang bài kiểm tra: đồng hồ, nộp bài, kết quả
web/exam/runner.js       Chạy từng kiểm tra, tìm phần tử trong ứng dụng mẫu
web/exam/worker.js       Chạy code người học; Playwright rút gọn; API mẫu
web/exam/shop-app.js     Ứng dụng mẫu và các lỗi cài sẵn
web/exam/text.js         Chữ trên trang bài kiểm tra
scripts/course.mjs       Đọc file bài học
scripts/render.mjs       Chuyển bài học thành HTML
scripts/highlight.mjs    Tô màu code
scripts/build.mjs        Tạo docs/
scripts/exams.mjs        Đọc, kiểm tra và đóng gói đề thi
scripts/check-lessons.mjs  Kiểm tra bài học
tests/                   Test giao diện bằng Playwright
docs/                    Trang đã build. Không sửa tay.
```

### Muốn sửa gì thì mở file nào

| Muốn sửa | File |
|---|---|
| Nội dung một bài | `content/vi/…` **và** `content/en/…` |
| Đề kiểm tra | `exams/phase-….mjs` |
| Tên tab, số tuần, số giờ | `PHASES` trong `web/text.js` |
| Chữ trên trang chính và nút | `TEXT` trong `web/text.js` |
| Link tài liệu ở cuối trang | `DOCS` trong `web/text.js` |
| Màu, cỡ chữ, bố cục | `web/style.css` |

Sau khi sửa, chạy `npm test`, rồi commit cả phần nguồn lẫn `docs/`.

### Cách viết một bài học

````markdown
# L16 | Locator | 6 giờ
@goal
- Chọn locator ổn định theo thứ tự ưu tiên.
@theory
Đoạn văn, **in đậm**, *in nghiêng*, `code`, [link](https://example.com), danh sách và bảng.
@code
```ts run
console.log(1 + 1); // => 2
```
@practice
[B] Bài tập cơ bản.
?? Gợi ý, có thể có nhiều dòng `??`.
[I] Bài tập trung bình.
[A] Bài tập nâng cao.
@quiz
Q: Câu hỏi chọn đáp án?
- Đáp án sai
* Đáp án đúng
> Giải thích.
Q: Câu hỏi mở, không có lựa chọn?
> Đáp án.
````

- Dòng đầu gồm mã bài (`L` bài học, `G` mini-project, `C` capstone), tên và thời gian.
- Các mục dùng được: `@goal`, `@theory`, `@code`, `@practice`, `@quiz`, `@real`, `@summary`, `@more` (đọc thêm), `@project`, `@gate`.
- Khối code: `ts`, `js`, `json`, `bash`, `yaml`, `html`, `text`. Thêm `bad` hoặc `good` để đánh dấu cách nên tránh hoặc nên dùng.
- `ts run`: `npm run check` sẽ chạy thật đoạn code và so kết quả với các dòng `// => `.
- Bản Việt và bản Anh phải có cùng số bài, mục, bài tập và câu hỏi. `npm run check` sẽ báo nếu lệch.

Khi thêm hoặc bớt bài, cập nhật số bài trong `web/text.js` (`facts`), số `56` trong `tests/site.spec.ts` và bảng ở trên.

### Đề kiểm tra

Mỗi file trong `exams/` có `minutes`, 10 `questions` và các `tasks` (50 điểm loại `code`, 20 điểm loại `bug`).

| Trường của task | Nghĩa |
|---|---|
| `starter`, `solution` | Code ban đầu và lời giải mẫu. Lời giải không được đưa vào trang, chỉ dùng cho test |
| `exports` | Các tên mà phần kiểm tra cần, ví dụ `['parsePrice']` |
| `app: 'shop'` | Bài có ứng dụng mẫu |
| `language: 'yaml'` | Người học viết YAML thay vì TypeScript |
| `checks[].run` | Hàm kiểm tra `(tên đã export, { expect, page, … })`, hoặc `'tests'` để chạy test của người học |
| `checks[].bug`, `mustFail` | Chạy trên bản có lỗi này; test của người học phải fail |
| `checks[].hidden` | Chỉ chạy khi nộp bài |
| `checks[].gate` | Bắt buộc đạt nhưng không có điểm |

`npm test` bảo đảm với mỗi task: lời giải mẫu được điểm tối đa, code ban đầu và bài trống được 0 điểm.

### Quy tắc nội dung

- Ví dụ dùng bối cảnh chung, như cửa hàng online, và các trang demo công khai.
- Không đưa tên công ty, mã ticket, link nội bộ, tài khoản hay code nội bộ vào bài.
- Bài tập chỉ có gợi ý, không có lời giải sẵn.

## Đưa lên web bằng GitHub Pages

Trong repo: **Settings → Pages → Deploy from a branch**, chọn nhánh `main` và thư mục `/docs`. Sau một hai phút, trang có ở `https://duymanhdang.github.io/Automation_Learning/`.
