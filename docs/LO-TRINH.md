# Lộ trình 3 tuần học Automation Test — Playwright + TypeScript

**Bắt đầu:** 01/12/2026 · **Kết thúc:** 21/12/2026 · **Thời lượng:** 6–8 tiếng/ngày (~130 giờ)
**Dự án thực hành:** ParaBank — https://parabank.parasoft.com (web + REST API)
**Mục tiêu:** (1) Dựng được bộ khung automation chuẩn để dùng trong công việc. (2) Có portfolio trên GitHub và trả lời được câu hỏi phỏng vấn.

---

## Nhịp học mỗi ngày (gợi ý cho 7 tiếng)

| Khung giờ | Việc |
|---|---|
| 1 – 1,5h | Đọc lý thuyết / tài liệu chính thức |
| 4 – 5h | Code trên dự án ParaBank (phần chính) |
| 30 phút | Commit + ghi chú "hôm nay học gì, vướng gì" vào `docs/NHAT-KY.md` |
| 30 phút | Ôn 5 câu hỏi phỏng vấn của chủ đề hôm đó |

**Quy tắc:** tự gõ code, không copy-paste. Mỗi ngày kết thúc phải có ít nhất 1 commit.

---

## Kết quả cuối khóa: cấu trúc dự án

```
parabank-automation/
├── playwright.config.ts
├── .env.example
├── src/
│   ├── pages/        # Page Object: LoginPage, RegisterPage, TransferPage...
│   ├── api/          # API client: AccountsApi, CustomersApi...
│   ├── fixtures/     # custom fixtures (loggedInPage, apiClient, testUser)
│   ├── data/         # test data, factory sinh dữ liệu
│   └── utils/
├── tests/
│   ├── ui/           # test giao diện
│   ├── api/          # test REST API
│   └── e2e/          # luồng nghiệp vụ kết hợp UI + API
├── docs/             # test case, lộ trình, nhật ký
└── .github/workflows/playwright.yml   # CI
```

Mục tiêu số lượng: **35–50 test** (UI + API), chạy xanh trên GitHub Actions, có báo cáo HTML/Allure.

---

## TUẦN 1 — Nền tảng & những test đầu tiên

### Ngày 1 (01/12) — Kiến thức testing + cài đặt + test đầu tiên
- [ ] Lý thuyết: test case là gì, các mức kiểm thử (unit/API/UI), tháp kiểm thử (test pyramid), khi nào nên/không nên automation
- [ ] Khám phá ParaBank bằng tay: Register, Login, Accounts Overview, Open New Account, Transfer Funds, Bill Pay, Find Transactions, Update Contact Info, Request Loan
- [ ] Viết 15–20 test case thủ công vào `docs/test-cases.md` (ID, tiêu đề, các bước, kết quả mong đợi)
- [ ] Cài VS Code extension "Playwright Test for VSCode", khởi tạo dự án `npm init playwright@latest`
- [ ] Chạy test mẫu, mở báo cáo, thử `codegen`
- [ ] Viết test đầu tiên: mở trang chủ, kiểm tra title; đăng nhập john/demo
- **Kết quả:** repo có Playwright chạy được, có commit đầu tiên

### Ngày 2 (02/12) — TypeScript cho tester + cơ bản Playwright
- [ ] TS: kiểu dữ liệu, interface/type, class, `async/await`, Promise, import/export, arrow function
- [ ] Playwright: `page.goto`, `locator`, `click`, `fill`, `expect`; cấu trúc `test()` / `test.describe()`
- [ ] Cấu hình `baseURL` trong `playwright.config.ts`
- [ ] Viết test: Login thành công, Login sai mật khẩu, Login bỏ trống trường
- **Phỏng vấn:** `async/await` là gì? Vì sao mọi thao tác Playwright đều phải `await`?

### Ngày 3 (03/12) — Locator & Assertion
- [ ] Locator theo ưu tiên: `getByRole` > `getByLabel` > `getByText` > `getByTestId` > CSS/XPath
- [ ] Auto-waiting, web-first assertion (`toBeVisible`, `toHaveText`, `toHaveURL`, `toHaveCount`)
- [ ] Viết test Register: thành công, username trùng, thiếu trường bắt buộc (kiểm tra từng thông báo lỗi)
- [ ] Viết test Logout, kiểm tra menu bên trái sau khi đăng nhập
- **Phỏng vấn:** Vì sao không nên dùng `waitForTimeout`? CSS và XPath khác nhau thế nào?

### Ngày 4 (04/12) — Tổ chức test: hook, tag, chạy chọn lọc
- [ ] `beforeEach` / `afterEach` / `beforeAll`, `test.skip`, `test.only`, `test.fixme`
- [ ] Gắn tag `@smoke`, `@regression`; chạy bằng `--grep`
- [ ] Chạy song song (workers), chạy theo project (chromium/firefox/webkit)
- [ ] Nhóm lại các test đã viết theo tính năng
- **Phỏng vấn:** Test phải độc lập với nhau nghĩa là gì? Vì sao quan trọng khi chạy song song?

### Ngày 5 (05/12) — Page Object Model (POM)
- [ ] Lý thuyết POM: tách locator/hành động ra khỏi test
- [ ] Tạo `src/pages/`: `BasePage`, `LoginPage`, `RegisterPage`, `AccountsOverviewPage`
- [ ] Refactor toàn bộ test ngày 2–4 sang dùng POM
- **Phỏng vấn:** Ưu/nhược điểm của POM? Có nên đặt assertion trong Page Object không?

### Ngày 6 (06/12) — Test data & data-driven
- [ ] Cài `@faker-js/faker`, viết `UserFactory` sinh user ngẫu nhiên, không trùng
- [ ] Data-driven: lặp test với nhiều bộ dữ liệu (mảng + `for...of`), đọc từ JSON
- [ ] Biến môi trường: `.env` + `dotenv`, tạo `.env.example`, đưa `.env` vào `.gitignore`
- **Phỏng vấn:** Quản lý test data thế nào khi chạy trên nhiều môi trường?

### Ngày 7 (07/12) — Ôn tập tuần 1 + đưa lên GitHub
- [ ] Tạo repo GitHub, push code, viết README sơ bộ
- [ ] Tự review: tên test rõ nghĩa chưa? Locator có ổn định không? Có test nào phụ thuộc nhau không?
- [ ] Ôn lại toàn bộ câu hỏi phỏng vấn tuần 1
- **Mốc:** khoảng 15 test UI dùng POM, chạy xanh

---

## TUẦN 2 — Xây framework & API testing

### Ngày 8 (08/12) — Custom fixture & lưu trạng thái đăng nhập
- [ ] `test.extend` để tạo fixture riêng: `loginPage`, `registerPage`, `testUser`
- [ ] Lưu phiên đăng nhập bằng `storageState` + global setup → test không phải đăng nhập lại mỗi lần
- [ ] Fixture `loggedInPage` (vào thẳng trang Accounts Overview)
- **Phỏng vấn:** Fixture khác `beforeEach` ở điểm nào?

### Ngày 9 (09/12) — Luồng nghiệp vụ ngân hàng
- [ ] POM + test cho: Open New Account (CHECKING/SAVINGS), Transfer Funds, Bill Pay, Find Transactions, Update Contact Info, Request Loan
- [ ] Xử lý bảng dữ liệu động (đọc số dư, tìm dòng theo số tài khoản), dropdown, các trường số tiền
- [ ] Test âm: chuyển tiền số âm hoặc chữ, bỏ trống trường Bill Pay
- **Phỏng vấn:** Thiết kế test cho chức năng chuyển tiền thế nào (các trường hợp biên, test âm)?

### Ngày 10 (10/12) — API testing với Playwright
- [ ] Lý thuyết REST: method, status code, header, body JSON
- [ ] Dùng Postman/curl khám phá API: `https://parabank.parasoft.com/parabank/services/bank/`
  - `GET /login/{username}/{password}`
  - `GET /customers/{customerId}/accounts`
  - `GET /accounts/{accountId}`
  - `POST /createAccount?customerId=&newAccountType=&fromAccountId=`
  - `POST /transfer?fromAccountId=&toAccountId=&amount=`
  - `GET /accounts/{accountId}/transactions`
- [ ] Viết test trong `tests/api/` dùng fixture `request` (nhớ header `Accept: application/json`)
- [ ] Kiểm tra status, schema (dùng `zod`), giá trị trả về
- **Phỏng vấn:** Phân biệt 200/201/400/401/404/500. Vì sao test API ổn định hơn test UI?

### Ngày 11 (11/12) — Lớp API client + test lai UI/API
- [ ] Tạo `src/api/`: `CustomersApi`, `AccountsApi` (tương tự POM nhưng dành cho API)
- [ ] Chuẩn bị dữ liệu bằng API → kiểm tra trên UI (ví dụ: tạo tài khoản qua API, thấy nó trong Accounts Overview)
- [ ] Thao tác trên UI → kiểm tra bằng API (chuyển tiền trên UI, gọi API kiểm số dư)
- **Phỏng vấn:** Vì sao nên chuẩn bị dữ liệu test bằng API thay vì bằng UI?

### Ngày 12 (12/12) — Debug & xử lý flaky test
- [ ] UI mode (`--ui`), `--debug`, Trace Viewer, `page.pause()`
- [ ] Cấu hình screenshot/video/trace khi fail, `retries`
- [ ] Tìm và sửa ít nhất 2 test chập chờn (flaky): nguyên nhân thường gặp, cách khắc phục
- **Phỏng vấn:** Flaky test là gì? Bạn từng xử lý thế nào? (chuẩn bị 1 câu chuyện thật từ dự án này)

### Ngày 13 (13/12) — Chất lượng code
- [ ] ESLint + Prettier (+ `eslint-plugin-playwright`), path alias trong `tsconfig`
- [ ] `test.step()` để báo cáo dễ đọc
- [ ] Quy ước đặt tên, gom hằng số, xóa code trùng lặp
- **Phỏng vấn:** Thế nào là một bộ khung automation dễ bảo trì?

### Ngày 14 (14/12) — Ôn tập tuần 2
- [ ] Refactor, cập nhật README (cách cài, cách chạy, cấu trúc thư mục)
- [ ] Ôn câu hỏi phỏng vấn tuần 1 + 2
- **Mốc:** khoảng 30 test (UI + API), có fixture, API client, lint sạch

---

## TUẦN 3 — CI/CD, báo cáo, kỹ thuật nâng cao, portfolio

### Ngày 15 (15/12) — Báo cáo
- [ ] HTML reporter, cấu hình nhiều reporter cùng lúc
- [ ] Allure Report (`allure-playwright`), thêm annotation, đính kèm file
- **Phỏng vấn:** Một báo cáo test tốt cần có những thông tin gì?

### Ngày 16 (16/12) — CI/CD với GitHub Actions
- [ ] Workflow chạy khi push / tạo PR, lưu báo cáo thành artifact
- [ ] Chạy theo lịch (cron mỗi đêm), dùng secrets cho thông tin đăng nhập
- [ ] Chia nhỏ (sharding) + chạy nhiều trình duyệt
- **Phỏng vấn:** Bạn tích hợp automation vào CI/CD thế nào? Smoke test và regression test chạy khi nào?

### Ngày 17 (17/12) — Kỹ thuật nâng cao
- [ ] Giả lập mạng `page.route()`: giả lập API lỗi 500, kiểm tra UI hiển thị lỗi
- [ ] So sánh hình ảnh `toHaveScreenshot()`
- [ ] Giả lập thiết bị di động, xử lý hộp thoại, tab mới, iframe
- **Phỏng vấn:** Khi nào nên mock API? Rủi ro là gì?

### Ngày 18 (18/12) — Chiến lược test & Docker (tùy chọn)
- [ ] Viết `docs/test-strategy.md`: phạm vi, bảng mức độ bao phủ (tính năng × test), những gì chưa tự động hóa và lý do
- [ ] (Tùy chọn) Chạy ParaBank ở máy bằng Docker `parasoft/parabank` để không phụ thuộc server công cộng
- **Phỏng vấn:** Với một tính năng mới, bạn quyết định tự động hóa test nào trước?

### Ngày 19 (19/12) — Hoàn thiện dự án
- [ ] Bổ sung test còn thiếu theo bảng mức độ bao phủ, đạt 35–50 test
- [ ] Chạy 3 lần liên tiếp, không có test chập chờn

### Ngày 20 (20/12) — Đóng gói portfolio
- [ ] README hoàn chỉnh: giới thiệu, công nghệ, cách chạy, ảnh chụp báo cáo, badge CI
- [ ] Tự review code như một reviewer khó tính
- [ ] Chuẩn bị phần giới thiệu dự án trong 2 phút (dùng khi phỏng vấn)

### Ngày 21 (21/12) — Phỏng vấn thử + tổng kết
- [ ] Phỏng vấn thử: lý thuyết + live coding (viết 1 test mới trong 20 phút)
- [ ] Nhìn lại 3 tuần, lên kế hoạch học tiếp: BDD/Cucumber, performance test (k6), mobile (Appium), học sâu thêm Selenium/Java

---

## Tài liệu chính
- Playwright docs: https://playwright.dev/docs/intro (đọc mục *Writing tests*, *Locators*, *Assertions*, *Fixtures*, *API testing*, *Trace viewer*, *CI*)
- TypeScript handbook: https://www.typescriptlang.org/docs/handbook/intro.html
- ParaBank API (WADL): https://parabank.parasoft.com/parabank/services/bank?_wadl

## Lưu ý về ParaBank
- Đây là server công cộng, dữ liệu có thể bị reset, user có thể mất → test phải **tự tạo user**, không phụ thuộc dữ liệu có sẵn.
- Tài khoản demo `john` / `demo` thường dùng được nhưng nhiều người dùng chung, số dư thay đổi liên tục → đừng kiểm tra con số cố định.
- Đôi khi server chậm hoặc lỗi 500 → đó là lúc luyện xử lý flaky test và giải pháp Docker.
