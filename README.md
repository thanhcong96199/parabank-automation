# ParaBank Automation

[![Playwright Tests](https://github.com/thanhcong96199/parabank-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/thanhcong96199/parabank-automation/actions/workflows/playwright.yml)

Dự án tự học automation testing: kiểm thử ứng dụng ngân hàng mẫu [ParaBank](https://parabank.parasoft.com/parabank/index.htm) bằng **Playwright + TypeScript**, gồm cả test giao diện (UI) và test REST API.

- **94 test case**, có ID trong [docs/testcase_parabank.csv](docs/testcase_parabank.csv):
  - 73 test UI (gồm mock mạng bằng `page.route`, visual, tab mới, giả lập điện thoại)
  - 19 test API
  - 2 test lai UI + API
- **17 bug** của ParaBank được giữ lại thành test `@known-bug` (xem [Known bugs](#known-bugs)).
- Chiến lược test và bảng mức độ bao phủ: [docs/test-strategy.md](docs/test-strategy.md).
- Nhật ký xử lý flaky test: [docs/FLAKY.md](docs/FLAKY.md). Câu hỏi phỏng vấn: [docs/PHONG-VAN.md](docs/PHONG-VAN.md).

Test chạy trên **ParaBank local qua Docker** thay vì trang public, vì server public chậm, hay lỗi, và dữ liệu bị người khác thay đổi. Muốn chạy trên môi trường khác, đổi `BASE_URL` trong file `.env`.

## Tech stack

- [Playwright Test](https://playwright.dev/) + TypeScript
- [zod](https://zod.dev/): kiểm tra cấu trúc (schema) response API
- [@faker-js/faker](https://fakerjs.dev/): sinh dữ liệu test ngẫu nhiên
- ESLint (typescript-eslint, eslint-plugin-playwright) + Prettier
- dotenv: cấu hình theo môi trường

## Yêu cầu

- Node.js 20+
- Docker

## Cài đặt

```bash
npm install                # cài các package
npx playwright install     # cài trình duyệt (Chromium, Firefox, WebKit)
cp .env.example .env       # tạo file .env từ mẫu
```

## Chạy ParaBank bằng Docker

```bash
docker run -d --name parabank -p 8080:8080 parasoft/parabank   # lần đầu
docker start parabank                                          # các lần sau
docker stop parabank                                           # tắt khi không dùng
```

Image `parasoft/parabank` từ bản ngày 18/12/2026 khởi động với database rỗng: đăng ký báo _"An internal error has
occurred"_ và log server có `object not found: SEQUENCE`. Sau khi tạo container mới, khởi tạo database một lần
(lệnh này cũng xóa dữ liệu cũ về dữ liệu mẫu):

```bash
curl -X POST http://localhost:8080/parabank/services/bank/initializeDB
```

ParaBank chạy tại http://localhost:8080/parabank/.

## Chạy test

```bash
npm test                   # tất cả: setup → api + chromium (toàn bộ) + firefox/webkit (@smoke)
npm run test:api           # chỉ test REST API
npm run test:smoke         # chỉ test @smoke
npm run test:stable        # bỏ qua test @known-bug
npm run test:headed        # chạy có mở trình duyệt
npm run test:ui            # Playwright UI mode
npm run report             # xem HTML report lần chạy gần nhất
```

Các project trong [playwright.config.ts](playwright.config.ts):

| Project             | Chạy gì                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| `setup`             | Đăng ký 1 user dùng chung, lưu phiên đăng nhập (storageState) và username/password |
| `api`               | `tests/api/**`, không mở trình duyệt                                               |
| `chromium`          | Toàn bộ `tests/ui/**` và `tests/e2e/**`                                            |
| `firefox`, `webkit` | Chỉ test `@smoke`, đủ kiểm tra tương thích mà vẫn nhanh                            |

Đặt biến `ALL_BROWSERS=1` để Firefox và WebKit cũng chạy toàn bộ (CI dùng cho lần chạy hằng đêm). Test visual (TC84) và
mobile (TC85) chỉ chạy trên Chromium. Ảnh chuẩn visual nằm trong `tests/ui/visual.spec.ts-snapshots/`; khi giao diện
đổi có chủ đích, cập nhật bằng `npx playwright test visual --update-snapshots`.

Khi test fail, Playwright giữ lại trace, ảnh chụp và video trong `test-results/`. Xem trace bằng `npx playwright show-trace <đường dẫn trace.zip>`.

## Báo cáo

Mỗi lần chạy sinh ra cùng lúc 3 báo cáo:

- **`list`:** tiến độ hiện ngay trên terminal.
- **HTML** (`npm run report`):
  - Lọc test theo trạng thái passed / failed / flaky.
  - Mở trace, ảnh chụp và video của test fail.
- **Allure** (`npm run report:allure`):
  - Tổng quan tỉ lệ pass, thông tin môi trường (`BASE_URL`, Node, OS).
  - Lọc test theo tag, xem các bước (`test.step`) và file đính kèm, ví dụ số dư cuối hành trình ở TC79.

| HTML report                                 | Allure report                                   |
| ------------------------------------------- | ----------------------------------------------- |
| ![HTML report](docs/images/html-report.png) | ![Allure report](docs/images/allure-report.png) |

## CI (GitHub Actions)

Workflow [.github/workflows/playwright.yml](.github/workflows/playwright.yml):

| Job       | Làm gì                                                                                         |
| --------- | ---------------------------------------------------------------------------------------------- |
| `quality` | Lint, typecheck, kiểm tra format                                                               |
| `test`    | Chạy ParaBank bằng Docker service container, chia test thành 2 shard chạy song song            |
| `report`  | Gộp blob report của các shard thành 1 báo cáo HTML, dựng báo cáo Allure, tải lên dạng artifact |

- Chạy khi push / mở pull request vào `main`, chạy tay (`workflow_dispatch`), và mỗi đêm lúc 02:00 giờ Việt Nam
  trên cả 3 trình duyệt.
- Muốn chạy trên môi trường khác: đặt repository secret `BASE_URL`.

## Kiểm tra chất lượng code

```bash
npm run lint               # ESLint
npm run typecheck          # kiểm tra kiểu TypeScript
npm run format:check       # kiểm tra định dạng Prettier
```

## Cấu trúc thư mục

```
src/
  pages/      Page Object: BasePage + 12 trang (Login, Register, AccountsOverview, AccountActivity,
              OpenAccount, TransferFunds, BillPay, RequestLoan, FindTransactions, UpdateProfile,
              CustomerLookup, CustomerCare)
  api/        API client: ApiClient (lớp gốc), CustomersApi, AccountsApi; schemas.ts (zod)
  fixtures/   Custom fixture: page object, API client, user/tài khoản dùng cho test
  flows/      Luồng dùng chung nhiều bước: registerNewUser
  data/       Sinh dữ liệu: UserFactory, PayeeFactory (faker), login-invalid.json
  utils/      Hàm tiện ích: định dạng ngày của ParaBank
tests/
  auth.setup.ts   Tạo user dùng chung trước khi chạy test
  ui/             Test giao diện theo chức năng, mock mạng, visual, tab mới, mobile
  api/            Test REST API
  e2e/            Test lai: chuẩn bị bằng API ↔ kiểm tra trên UI, hành trình khách hàng
docs/
  testcase_parabank.csv   Danh sách test case (TC01 → TC94)
  test-strategy.md        Chiến lược test, bảng mức độ bao phủ, phần chưa tự động hóa
  FLAKY.md                Các ca flaky đã điều tra và cách xử lý
  PHONG-VAN.md            Câu hỏi phỏng vấn kèm ví dụ từ dự án
  TONG-KET.md             Tổng kết 3 tuần, phần cần tự đọc lại, kế hoạch học tiếp
  LO-TRINH.md             Lộ trình học 3 tuần
```

Import trong test dùng path alias (`@fixtures`, `@pages/...`, `@api/...`), khai báo trong [tsconfig.json](tsconfig.json).

## Cách tổ chức

- **Page Object Model.** Locator và thao tác nằm trong Page Object. Assertion (`expect`) chỉ nằm trong file test.
  Page Object có hai loại hàm thao tác:
  - `submitXxx()`: chỉ gửi yêu cầu và chờ server trả lời, không giả định thành công. Dùng cho test âm.
  - `xxx()`: thao tác thành công trọn vẹn.
- **Chuẩn bị bằng API, thao tác và kiểm tra bằng UI.** Dữ liệu tạo qua REST cho nhanh và ổn định. Số dư kiểm tra lại bằng API để chính xác tới từng đồng.
- **Cô lập dữ liệu ở đơn vị nhỏ nhất mà test kiểm tra:**
  - **User dùng chung (storageState):** cho các test chỉ đọc hoặc chỉ làm việc trên tài khoản riêng của mình.
    Fixture `transferAccounts`, `apiAccountPair` và `freshAccountId` tạo tài khoản mới (100 mỗi tài khoản) cho từng test.
  - **User riêng (`newCustomer`):** cho test thay đổi dữ liệu cấp user (Update Contact Info), test mà kết quả phụ
    thuộc tổng tiền của user (Request Loan), và test có thể làm hỏng dữ liệu user (TC46).
- **Chạy song song an toàn.** ParaBank lỗi khi chịu tải song song (trùng khóa, hủy giao dịch, trả nhầm trang).
  Các bước chuẩn bị tự gọi lại khi gặp lỗi đó. Thao tác đang được test thì không tự gọi lại, mà để
  `retries` chạy lại cả test và báo cáo đánh dấu **flaky**. Chi tiết ở [docs/FLAKY.md](docs/FLAKY.md).

## Quy ước

- **Tên test:** bắt đầu bằng ID trong CSV, ví dụ `TC01 - ...`. Không đánh số lại ID đã có; ID mới thêm vào cuối.
- **Tag:**
  - `@smoke`: các luồng quan trọng nhất.
  - `@known-bug`: test của bug đã biết.
- **Known bug:**
  - Test ghi **hành vi đúng** và được đánh dấu `test.fail()`. Khi ParaBank sửa bug, test chuyển sang fail để nhắc gỡ đánh dấu.
  - `test.fail()` đặt **sau** bước chuẩn bị, và sau khi xác nhận server đã xử lý yêu cầu (200). Nhờ vậy lỗi
    chuẩn bị hay lỗi do tải không làm test "pass" vì sai lý do.
- **Dữ liệu test:** mọi user đều do test tự tạo bằng faker, không dựa vào user mẫu `john` / `demo` (chỉ dùng trong dữ liệu đăng nhập sai).

## Known bugs

| Test | Bug                                                                                      |
| ---- | ---------------------------------------------------------------------------------------- |
| TC07 | Mở tài khoản từ tài khoản nguồn số dư 0 vẫn thành công, nguồn bị âm                      |
| TC10 | Chuyển số âm vẫn thành công, tiền chạy ngược chiều                                       |
| TC13 | Chuyển sang chính tài khoản nguồn vẫn báo thành công                                     |
| TC14 | Chuyển quá số dư vẫn thành công, số dư bị âm                                             |
| TC26 | Bill Pay với số điện thoại 13 chữ số vẫn thành công                                      |
| TC27 | Bill Pay số âm vẫn thành công, tài khoản nguồn được cộng tiền                            |
| TC29 | Bill Pay tới số tài khoản không tồn tại vẫn thành công                                   |
| TC32 | Down payment âm vẫn được duyệt khoản vay, tài khoản nguồn được cộng tiền                 |
| TC41 | Số điện thoại sai định dạng vẫn đăng ký thành công                                       |
| TC43 | Username dài hơn 20 ký tự bị báo sai lỗi _"This username already exists."_               |
| TC46 | Chuyển `10.555` làm mọi trang tài khoản của user lỗi (`Rounding necessary`), API trả 500 |
| TC47 | Chuyển 0 vẫn báo _Transfer Complete!_                                                    |
| TC69 | API `createAccount` trả `balance: 0`, số dư thật là 100                                  |
| TC70 | API `createAccount` với loại tài khoản sai trả 500 thay vì 400                           |
| TC73 | API `transfer` thiếu `amount` trả 500 thay vì 400                                        |
| TC77 | Chuyển tiền song song từ cùng một tài khoản: tài khoản nguồn bị trừ thiếu (lost update)  |
| TC94 | Customer Care: tin nhắn có ký tự tiếng Việt → HTTP 400, trang lỗi lộ stack trace Java    |
