# C1 | Đề bài và quy tắc | Đọc trước tuần 23
@project
### Đề bài
Xây một bộ regression test cho **một quy tắc nghiệp vụ** của ứng dụng bạn đang làm, từ **thư mục rỗng**. Phạm vi gợi ý: quy tắc "bắt buộc nhập", 12-15 case chọn từ manual test case của bạn.

Nếu không truy cập được môi trường công ty, hãy dùng luồng mua hàng của Sauce Demo kết hợp Restful Booker cho phần API.

### Quy tắc
1. Bạn viết code. Mentor hỏi, gợi ý và review.
2. Được **đọc** framework có sẵn, không được chép file. Ý tưởng mượn lại phải giải thích được bằng lời của bạn.
3. Không dùng AI để sinh code. Được dùng để hỏi khái niệm và phản biện thiết kế.
4. Dùng dữ liệu test riêng, chuẩn bị trước. Suite kiểm tra điều kiện trước khi ghi bất cứ thứ gì.
5. Mọi thay đổi cấu hình phải được khôi phục.

### Bảng điểm (100)

| Hạng mục | Điểm | Bằng chứng |
|---|---|---|
| Cấu trúc và quyết định thiết kế | 15 | Bản thiết kế, bảo vệ |
| Page object và component | 15 | Review code |
| Test và assertion | 15 | Đúng, độc lập, trung thực |
| Hàm dùng chung và kiểu dữ liệu | 10 | Không `any` vô cớ, không trùng lặp |
| Dữ liệu và đăng nhập | 10 | Chạy được cấu hình thứ hai, không lộ secret |
| Debug | 15 | Sửa 3 lỗi cài sẵn, trực tiếp |
| Bảo trì và mở rộng | 10 | Thêm một yêu cầu mới trong 60 phút |
| Git, CI và tài liệu | 10 | Người khác chạy được theo README |

**Đạt khi từ 80 điểm.**

# C2 | Tuần 23: thiết kế và nền móng | 9 giờ
@goal
- Có bản thiết kế được duyệt trước khi viết test.
- Dự án rỗng chạy được, đăng nhập được hai vai trò.
@project
### Bước 1: chọn phạm vi (2 giờ)
Lập bảng cho 12-15 case:

| Cột | Ví dụ |
|---|---|
| Mã case | REQ-03 |
| Điều cần chứng minh | Thiếu field bắt buộc thì không gửi được |
| Tầng | UI |
| Dữ liệu cần | Form có field bắt buộc |
| Positive control | Điền đủ thì gửi được |

Ghi rõ những gì **không** làm và lý do.

### Bước 2: thiết kế (2 giờ)
Một trang, trả lời:
1. Cây thư mục và nhiệm vụ từng tầng.
2. Danh sách page object, component và ranh giới giữa chúng.
3. Chuẩn bị và khôi phục cấu hình bằng cách nào?
4. Chạy được mấy worker? Vì sao?
5. Ba rủi ro lớn nhất và cách giảm.

### Bước 3: nền móng (5 giờ)
- `package.json`, `tsconfig.json` (bật `strict`), ESLint, `.gitignore`, `.env.example`.
- Module đọc cấu hình, báo lỗi rõ khi thiếu (L25).
- Setup project đăng nhập hai vai trò (L26).
- Một test: mở trang chính và xác nhận đã đăng nhập.
@gate
**Buổi duyệt thiết kế.** Mentor sẽ hỏi:
- Vì sao cái này là component, cái kia là page?
- Nếu label đổi, sửa mấy chỗ?
- Nếu suite dừng giữa chừng, cấu hình còn lại ở trạng thái nào?
- Case nào có nguy cơ PASS giả cao nhất?

# C3 | Tuần 24: page object và 6 case đầu | 9 giờ
@goal
- Có smoke test và 6 case chạy ổn định.
- Người khác clone về và chạy được.
@project
### Thứ tự nên làm
1. Viết **một** test trọn vẹn trước, dù code chưa đẹp.
2. Tách page object từ test đó (L20).
3. Viết test thứ hai. Thấy lặp thì tách component hoặc flow (L21, L22).
4. Tạo fixture khi phần chuẩn bị lặp lại (L24).
5. Hoàn thành 6 case.

Đi từ code thật tới trừu tượng giúp bạn không xây những thứ không ai cần.

### Danh sách tự kiểm tra
- Không có `waitForTimeout`, không có selector trong spec.
- Mỗi test chạy riêng được bằng `-g`.
- `--repeat-each=5` không có lần fail nào, trừ bug sản phẩm đã ghi nhận.
- Mỗi case có trạng thái **trước** và **sau**.
- Tên test chứa mã manual case.
@gate
**Review code lần 1.** Mentor clone repo vào thư mục mới và làm đúng theo README. Nếu phải hỏi bạn, README chưa đạt.

# C4 | Tuần 25: API, dữ liệu và case phủ định | 9 giờ
@goal
- Chuẩn bị và khôi phục cấu hình bằng API.
- Đủ 12-15 case, gồm các case phủ định có giá trị.
@project
### Việc cần làm
1. API client có kiểu, lỗi có ngữ cảnh (L29).
2. Kiểm tra điều kiện **chỉ đọc** trước khi ghi. Thiếu thì BLOCKED kèm hướng dẫn.
3. Bật cấu hình cần thiết bằng API, ghi lại trạng thái chuẩn, khôi phục sau khi chạy.
4. Chuyển các case giống nhau sang data-driven (L27).
5. Case phủ định: có positive control, có dấu hiệu "đã xử lý xong".

### Thử phá chính test của bạn
| Cách phá | Kết quả mong đợi |
|---|---|
| Tắt quy tắc trên môi trường | Các case liên quan phải FAIL |
| Đảo một kỳ vọng | Test phải FAIL |
| Xoá một dữ liệu bắt buộc trong config | BLOCKED, thông báo rõ |
| Xoá file phiên đăng nhập | Báo cần chạy lại setup |

Test nào vẫn PASS sau khi bị phá là test chưa bảo vệ được gì.
@gate
**Review code lần 2 và diễn tập lỗi.** Mentor cài 3 lỗi: một ở locator, một ở cách chờ, một ở dữ liệu. Bạn có 60 phút để tìm nguyên nhân và giải thích bằng chứng.

# C5 | Tuần 26: báo cáo, CI và bảo vệ | 9 giờ
@goal
- Báo cáo trung thực, pipeline chạy được, tài liệu đủ.
- Bảo vệ được mọi quyết định kỹ thuật.
@project
### Hoàn thiện (6 giờ)
1. Báo cáo có PASS, FAIL, BLOCKED, INCONCLUSIVE, và đủ mọi case trong phạm vi (L34).
2. Pipeline: type check, lint, smoke. Nếu runner không vào được môi trường, chạy phần trang demo và ghi rõ cách chạy phần còn lại.
3. README: mục đích, 5 bước chạy, cách thêm case, cách xử lý lỗi thường gặp.
4. Danh sách giới hạn đã biết. Trung thực ở đây được cộng điểm.

### Bảo vệ (3 giờ)
1. **Demo** (15 phút): chạy và đọc báo cáo.
2. **Giải thích** (45 phút): mentor chọn 5 đoạn code bất kỳ. Với mỗi đoạn: nó làm gì, vì sao có nó, bạn đã loại phương án nào?
3. **Thay đổi trực tiếp** (60 phút): nhận một yêu cầu mới, tự làm từ nhánh tới MR.
4. **Nhìn lại** (30 phút): nếu làm lại, bạn đổi điều gì?
@gate
Bạn hoàn thành lộ trình khi trả lời "có" cho cả tám câu:
- Tôi tự thiết kế được cấu trúc dự án.
- Tôi tự viết được page object và component.
- Tôi tự viết được test có giá trị chứng minh.
- Tôi tự viết được hàm dùng chung có kiểu rõ ràng.
- Tôi quản lý được dữ liệu và đăng nhập.
- Tôi tự debug được test fail.
- Tôi bảo trì và mở rộng được framework.
- Tôi giải thích được vì sao mình làm như vậy.

**Sau khi tốt nghiệp:** dùng AI trở lại. Lúc này bạn là người ra quyết định, còn AI là người viết nháp.
