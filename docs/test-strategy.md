# Chiến lược test — ParaBank Automation

## 1. Mục tiêu

- Tự động hóa các luồng nghiệp vụ chính của ParaBank (ngân hàng trực tuyến demo của Parasoft) ở cả 3 tầng: **UI**, **REST API** và **E2E kết hợp**.
- Phát hiện và ghi lại lỗi thật của ứng dụng (known bug), không che giấu chúng.
- Bộ test chạy ổn định (không chập chờn), chạy được trên CI, và có báo cáo dễ đọc.

## 2. Phạm vi

**Trong phạm vi:**

- Đăng ký, đăng nhập, đăng xuất, quên thông tin đăng nhập (Customer Lookup)
- Accounts Overview, Account Activity (chi tiết tài khoản, lọc giao dịch)
- Open New Account, Transfer Funds, Bill Pay, Request Loan, Find Transactions, Update Contact Info
- Customer Care (form liên hệ)
- REST API `services/bank`: customers, accounts, transfer, transactions
- Hành vi của trình duyệt: tab mới, giả lập lỗi mạng, giao diện (visual), thiết bị di động

**Ngoài phạm vi:** xem mục 6.

## 3. Cách tiếp cận

| Tầng | Công cụ | Dùng để |
| --- | --- | --- |
| UI | Playwright + Page Object Model | Kiểm tra những gì người dùng thấy: form, thông báo lỗi, bảng dữ liệu |
| API | Playwright `request` + zod (kiểm tra schema) | Kiểm tra logic nghiệp vụ và mã lỗi; chuẩn bị dữ liệu nhanh |
| E2E | UI + API | Hành trình người dùng hoàn chỉnh; kết quả UI được đối chiếu bằng API |
| Mock | `page.route` | Tình huống khó tạo trên server thật: lỗi 500, mất mạng, số dư âm |

Nguyên tắc:

- **Dữ liệu độc lập:** mỗi test tự tạo dữ liệu (user mới, tài khoản mới qua API), không phụ thuộc dữ liệu có sẵn như `john/demo`.
- **Chuẩn bị bằng API, kiểm tra bằng UI:** nhanh và ổn định hơn so với click qua nhiều trang.
- **Known bug giữ màu đỏ thật:** test lỗi được gắn tag `@known-bug` và `test.fail()`. Khi ParaBank sửa lỗi, test sẽ báo "Expected to fail, but passed" để nhắc gỡ đánh dấu. Trước `test.fail()` luôn kiểm tra bước chuẩn bị đã thành công, để test không "fail đúng" vì một lý do khác.
- **Không chờ cứng:** chỉ dùng web-first assertion và `waitForResponse`; ESLint cấm `waitForTimeout`.
- **Môi trường riêng:** ParaBank chạy local bằng Docker (`parasoft/parabank`). CI dùng service container, không dùng server public (chậm, dữ liệu bị người khác thay đổi).

## 4. Mức độ ưu tiên và lịch chạy

| Bộ | Chạy khi | Trình duyệt |
| --- | --- | --- |
| `@smoke` (6 test) | Mỗi push / pull request | Chromium, Firefox, WebKit |
| Toàn bộ UI + API | Mỗi push / pull request | Chromium (UI) + project `api` |
| Toàn bộ trên mọi trình duyệt | Hằng đêm (`ALL_BROWSERS=1`) | Chromium, Firefox, WebKit |

Khi có tính năng mới, thứ tự tự động hóa là:

1. Luồng chính (happy path) có giá trị nghiệp vụ cao, ví dụ chuyển tiền thành công. Đưa vào `@smoke`.
2. Kiểm tra dữ liệu và quy tắc nghiệp vụ ở tầng API (nhanh, ổn định).
3. Các validation quan trọng trên UI.
4. Edge case và lỗi hiếm: dùng mock.

## 5. Bảng mức độ bao phủ (tính năng × test)

Tổng cộng **94 test case** (73 UI, 19 API, 2 E2E), trong đó **17 known bug**. Chi tiết từng case nằm trong [testcase_parabank.csv](testcase_parabank.csv).

| Tính năng | UI | API | E2E | Known bug |
| --- | --- | --- | --- | --- |
| Đăng nhập | TC01–TC04, TC85 (mobile) | TC59, TC60 | | |
| Đăng xuất | TC35, TC36 | | | |
| Đăng ký | TC37–TC43 | | TC79 | TC41, TC43 |
| Customer Lookup (quên thông tin) | TC86–TC88 | | | |
| Accounts Overview | TC44, TC80–TC82 (mock) | TC63 | TC78 | |
| Account Activity | TC91–TC93 | TC74–TC76 | TC79 | |
| Open New Account | TC05–TC08, TC45 | TC64–TC70 | TC78, TC79 | TC07, TC69, TC70 |
| Transfer Funds | TC09–TC15, TC46, TC47 | TC71–TC73, TC77 | TC79 | TC10, TC13, TC14, TC46, TC47, TC73, TC77 |
| Bill Pay | TC16–TC29 | | TC79 | TC26, TC27, TC29 |
| Request Loan | TC30–TC34, TC48 | | | TC32 |
| Find Transactions | TC49–TC56 | TC74–TC76 | TC79 | |
| Update Contact Info | TC57, TC58 | TC61, TC62 | | |
| Customer Care | TC89, TC90, TC94 | | | TC94 |
| Chung: tab mới, giao diện | TC83, TC84 (visual) | | | |

**Loại kiểm thử đã áp dụng:** positive, negative, validation bắt buộc, giá trị biên (số thập phân, 0, số âm, vượt số dư), kiểm tra schema API, đồng thời (song song, TC77), mock mạng, visual, mobile, cross-browser.

## 6. Chưa tự động hóa và lý do

| Phần | Lý do |
| --- | --- |
| Trang Admin (khởi tạo/xóa DB, JMS, chế độ SOAP/REST/JDBC, cấu hình loan provider) | Thay đổi trạng thái toàn hệ thống, làm hỏng dữ liệu của các test đang chạy song song. Chỉ nên chạy trong môi trường riêng, tuần tự. |
| Dịch vụ SOAP (WSDL) | Cùng nghiệp vụ với REST đã test. Chi phí bảo trì cao, giá trị thêm thấp. |
| Trang tĩnh (About Us, Services, Products, Locations) | Nội dung marketing, không có logic nghiệp vụ. |
| Lọc Account Activity theo tháng | Kết quả phụ thuộc ngày chạy test. Đã có lọc theo loại giao dịch (TC93) và tìm theo ngày / khoảng ngày ở Find Transactions. |
| Hiệu năng / tải | Ngoài phạm vi của Playwright. Nên dùng k6. Riêng lỗi đồng thời đã được ghi nhận qua TC77. |
| Bảo mật chuyên sâu (SQL injection, XSS, phân quyền) | Cần công cụ chuyên dụng (OWASP ZAP). Đã ghi nhận 2 quan sát: Customer Lookup hiển thị mật khẩu dạng rõ (TC86); trang lỗi lộ stack trace Java (TC94). |
| Accessibility | Chưa tích hợp `@axe-core/playwright`. Là ứng viên cho giai đoạn tiếp theo. |
| Responsive | ParaBank không có `<meta viewport>`, chưa hỗ trợ mobile. TC85 chỉ ghi nhận hiện trạng và kiểm tra đăng nhập vẫn dùng được. |

## 7. Rủi ro và cách xử lý

| Rủi ro | Cách xử lý |
| --- | --- |
| ParaBank (HSQLDB) lỗi khi nhiều request đồng thời: trùng khóa, serialization failure, trả 400 | `postWithRetry` thử lại khi gặp 400 (an toàn vì server đã rollback). Đăng ký user có retry. Chi tiết trong [FLAKY.md](FLAKY.md). |
| Một test làm hỏng user dùng chung (ví dụ TC46 khiến mọi trang tài khoản lỗi) | Test nguy hiểm dùng user riêng (`newCustomer`). |
| Ảnh chuẩn visual khác nhau giữa các máy | Chỉ chụp vùng ổn định (logo), che phần chữ, ngưỡng sai khác 1%, chỉ chạy trên Chromium/Linux. |
| Test chập chờn bị che bởi retry | Báo cáo vẫn đánh dấu "flaky". Mỗi trường hợp được điều tra và ghi vào FLAKY.md. |

## 8. Tiêu chí hoàn thành

- Toàn bộ test xanh 3 lần chạy liên tiếp (known bug được tính là "expected to fail").
- Lint, typecheck và format sạch trên CI.
- Mỗi known bug có mô tả trong annotation và trong file test case.
