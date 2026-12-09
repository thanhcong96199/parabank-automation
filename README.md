# ParaBank Automation

Dự án tự học automation testing: kiểm thử các chức năng của ứng dụng ngân hàng mẫu [ParaBank](https://parabank.parasoft.com/parabank/index.htm) bằng Playwright và TypeScript.

Mặc định, test chạy trên **ParaBank local qua Docker** thay vì trang public, vì:

- Server public thường chậm và hay lỗi, làm test bị flaky.
- Dữ liệu trên server public bị người khác thay đổi bất cứ lúc nào, nên kết quả test không ổn định.

Muốn chạy trên môi trường khác, chỉ cần đổi biến `BASE_URL` trong file `.env`.

## Tech stack

- [Playwright Test](https://playwright.dev/) + TypeScript
- [@faker-js/faker](https://fakerjs.dev/): sinh dữ liệu test ngẫu nhiên
- ESLint (typescript-eslint, eslint-plugin-playwright) + Prettier
- dotenv: cấu hình môi trường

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

Lần đầu tiên (tải image, tạo và bật container):

```bash
docker run -d --name parabank -p 8080:8080 parasoft/parabank
```

Các lần sau:

```bash
docker start parabank      # bật ParaBank
docker stop parabank       # tắt khi không dùng (giải phóng RAM)
```

Sau khi bật, ParaBank chạy tại http://localhost:8080/parabank/.

## Chạy test

```bash
npm test                   # chạy tất cả test
npm run test:smoke         # chỉ chạy test có tag @smoke
npm run test:stable        # bỏ qua test có tag @known-bug
npm run test:headed        # chạy có mở trình duyệt
npm run test:ui            # mở Playwright UI mode
npm run report             # xem HTML report của lần chạy gần nhất
```

Trình duyệt:

- **Chromium:** chạy toàn bộ test.
- **Firefox và WebKit:** chỉ chạy test `@smoke`, đủ để kiểm tra tương thích mà vẫn giữ thời gian chạy ngắn.

## Kiểm tra chất lượng code

```bash
npm run lint               # ESLint
npm run typecheck          # kiểm tra kiểu TypeScript
npm run format:check       # kiểm tra định dạng Prettier
```

## Cấu trúc thư mục

```
src/
  pages/      Page Object: LoginPage, RegisterPage, AccountsOverviewPage
  data/       Dữ liệu test: UserFactory (faker), login-invalid.json
tests/
  ui/         Các file test theo chức năng: login, logout, register
docs/
  testcase_parabank.csv   Danh sách test case (TC01, TC02, ...)
```

Dự án dùng mô hình **Page Object Model (POM)**:

- Locator và thao tác trên trang nằm trong Page Object.
- Assertion (`expect`) nằm trong file test.

Nhờ vậy, khi giao diện thay đổi, chỉ cần sửa ở một chỗ.

## Quy ước

- **Tên test:** bắt đầu bằng ID trong `docs/testcase_parabank.csv`, ví dụ `TC01 - ...`. Không đánh số lại ID đã có.
- **Tag:**
  - `@smoke`: các luồng quan trọng nhất.
  - `@known-bug`: test của bug đã biết.
- **Dữ liệu test:**
  - Test đăng ký sinh user mới bằng faker mỗi lần chạy, username là duy nhất, nên các test chạy song song được.
  - Test login dùng tài khoản mặc định `john` / `demo` có sẵn trong ParaBank.

## Known bugs

Hai bug ParaBank tìm được trong quá trình test:

| Test | Bug                                                                        | Kỳ vọng                         |
| ---- | -------------------------------------------------------------------------- | ------------------------------- |
| TC41 | Số điện thoại sai định dạng vẫn đăng ký thành công                         | Báo lỗi định dạng số điện thoại |
| TC43 | Username dài hơn 20 ký tự bị báo sai lỗi _"This username already exists."_ | Báo đúng lỗi độ dài username    |

Các test này được gắn tag `@known-bug` và đánh dấu `test.fail()`. Khi ParaBank sửa bug, test sẽ chuyển sang **fail** để nhắc gỡ đánh dấu.
