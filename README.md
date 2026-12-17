# Automation QA Roadmap

Khoá tự học song ngữ (Việt / Anh) giúp QA trở thành automation engineer với **Playwright, TypeScript và Page Object Model**: 26 tuần, 39 bài học, 6 mini-project và một capstone.

*A bilingual (Vietnamese / English) self-study course that takes a manual QA to automation engineer. Open `docs/index.html` and pick your language at the top right.*

![Trang chính của khoá học](docs/preview.png)

## Xem trang

Mở file `docs/index.html` bằng trình duyệt. Không cần cài đặt gì, chỉ cần mạng để tải font chữ.

Tiến độ học, ngôn ngữ và giao diện sáng/tối được lưu trong trình duyệt của người học.

## Nội dung

| Tab | Nội dung | Bài | Tuần |
|---|---|---|---|
| JS/TS & Git | Công cụ, Git, TypeScript, async/await | L01–L12 | 1–6 |
| Playwright | Locator, auto-wait, assertion, debug | L13–L18 | 7–10 |
| POM & Fixtures | Page object, fixture, đăng nhập, dữ liệu test | L19–L27 | 11–15 |
| API Testing | HTTP, client có kiểu, OData, kết hợp API và UI | L28–L30 | 16–17 |
| SAP UI5 | Control UI5, đọc framework, phân loại lỗi, báo cáo | L31–L34 | 18–20 |
| CI/CD | Kiến trúc, review code, Git nhóm, GitLab CI | L35–L39 | 21–22 |
| Capstone | Tự xây một framework từ thư mục rỗng | C1–C5 | 23–26 |

Phase 1–6 kết thúc bằng một mini-project và điều kiện qua chặng (G1–G6).

Lộ trình chi tiết, dùng được cho nhiều ngôn ngữ và framework: [ROADMAP.md](ROADMAP.md).

## Phát triển

Cần Node.js 20 trở lên và Google Chrome (dùng để chạy test).

```bash
npm install
npm run build     # tạo lại docs/ từ content/ và web/
npm run check     # kiểm tra bài học và chạy các ví dụ code
npm test          # build + check + test giao diện
npm run format    # định dạng code
```

### Cấu trúc

```text
content/vi, content/en   Nội dung bài học, mỗi phase một file
web/index.html           Khung trang
web/style.css            Giao diện, màu của từng phase, sáng/tối
web/text.js              Chữ trên giao diện và dữ liệu roadmap
web/icons.js             Icon
web/app.js               Điều hướng, quiz, tiến độ, ngôn ngữ
scripts/course.mjs       Đọc file bài học
scripts/render.mjs       Chuyển bài học thành HTML
scripts/highlight.mjs    Tô màu code
scripts/build.mjs        Tạo docs/
scripts/check-lessons.mjs  Kiểm tra bài học
tests/                   Test giao diện bằng Playwright
docs/                    Trang đã build. Không sửa tay.
```

### Muốn sửa gì thì mở file nào

| Muốn sửa | File |
|---|---|
| Nội dung một bài | `content/vi/…` **và** `content/en/…` |
| Tên tab, số tuần, số giờ | `PHASES` trong `web/text.js` |
| Chữ trên trang chính và nút | `TEXT` trong `web/text.js` |
| Link tài liệu ở cuối trang | `DOCS` trong `web/text.js` |
| Màu, cỡ chữ, bố cục | `web/style.css` |

Sau khi sửa, chạy `npm test`, rồi commit cả phần nguồn lẫn `docs/`.

### Cách viết một bài học

````markdown
# L14 | Locator | 6 giờ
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
- Các mục dùng được: `@goal`, `@theory`, `@code`, `@practice`, `@quiz`, `@real`, `@summary`, `@project`, `@gate`.
- Khối code: `ts`, `js`, `json`, `bash`, `yaml`, `html`, `text`. Thêm `bad` hoặc `good` để đánh dấu cách nên tránh hoặc nên dùng.
- `ts run`: `npm run check` sẽ chạy thật đoạn code và so kết quả với các dòng `// => `.
- Bản Việt và bản Anh phải có cùng số bài, mục, bài tập và câu hỏi. `npm run check` sẽ báo nếu lệch.

Khi thêm hoặc bớt bài, cập nhật số bài trong `web/text.js` (`facts`), số `50` trong `tests/site.spec.ts` và bảng ở trên.

### Quy tắc nội dung

- Ví dụ dùng bối cảnh chung, như cửa hàng online, và các trang demo công khai.
- Không đưa tên công ty, mã ticket, link nội bộ, tài khoản hay code nội bộ vào bài.
- Bài tập chỉ có gợi ý, không có lời giải sẵn.

## Đưa lên web bằng GitHub Pages

Trong repo: **Settings → Pages → Deploy from a branch**, chọn nhánh `main` và thư mục `/docs`.
