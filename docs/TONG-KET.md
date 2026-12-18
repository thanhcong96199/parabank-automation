# Tổng kết 3 tuần và kế hoạch học tiếp

## Kết quả

| Hạng mục | Số liệu |
| --- | --- |
| Test case (CSV) | 94: 73 UI, 19 API, 2 E2E |
| Bug thật của ParaBank | 17, giữ lại thành test `@known-bug` |
| Test `@smoke` | 6, chạy trên Chromium, Firefox, WebKit |
| Ca flaky đã điều tra | 9 (xem [FLAKY.md](FLAKY.md)) |
| CI | GitHub Actions: ParaBank trong Docker, 2 shard, gộp báo cáo HTML + Allure, chạy đêm đủ 3 trình duyệt |

## Phần cần tự đọc lại

Ngày 9.3–21 do Claude viết hộ. Trước khi phỏng vấn, hãy tự đọc và giải thích lại được từng mục dưới đây. Đây đều là những chỗ người phỏng vấn hay hỏi sâu.

| Chủ đề | Đọc ở đâu | Tự trả lời được câu này chưa? |
| --- | --- | --- |
| API client có retry | [src/api/ApiClient.ts](../src/api/ApiClient.ts) | Vì sao chỉ retry khi gặp 400, và vì sao retry như vậy là an toàn? |
| Kiểm tra schema | [src/api/schemas.ts](../src/api/schemas.ts) | `z.infer` giúp được gì? |
| Fixture | [src/fixtures/index.ts](../src/fixtures/index.ts) | `apiUser`, `apiAccountPair` và `newCustomer` khác nhau thế nào, khi nào dùng cái nào? |
| Known bug | [tests/ui/bill-pay.spec.ts](../tests/ui/bill-pay.spec.ts) (TC29) | Vì sao kiểm tra status 200 **trước** `test.fail()`? |
| Lost update | [tests/api/transfer.spec.ts](../tests/api/transfer.spec.ts) (TC77) | Vì sao đếm số lệnh thành công thay vì giả định cả 10 lệnh đều thành công? |
| Hybrid | [tests/e2e/banking-journey.spec.ts](../tests/e2e/banking-journey.spec.ts) | Phần nào làm bằng API, phần nào bằng UI, và vì sao? |
| Mock mạng | [tests/ui/network-mock.spec.ts](../tests/ui/network-mock.spec.ts) | Vì sao phải đăng ký `page.route` trước `goto`? |
| Tab mới, mobile, visual | [tests/ui/browser-features.spec.ts](../tests/ui/browser-features.spec.ts), [tests/ui/visual.spec.ts](../tests/ui/visual.spec.ts) | Vì sao `test.skip` đặt ở cấp describe? |
| Trang bị dựng nhầm | [src/pages/BasePage.ts](../src/pages/BasePage.ts) (`gotoAndVerify`) | Khác gì so với việc thêm `retries`? |
| CI | [.github/workflows/playwright.yml](../.github/workflows/playwright.yml) | Blob report là gì, vì sao cần job `report` riêng? |

Cách luyện hiệu quả nhất: chọn một file, đóng lại, tự viết lại từ đầu, rồi so sánh.

## Bài học chính

1. **Test phải fail đúng lý do.** `test.fail()` chấp nhận mọi lỗi, nên phải xác nhận bước chuẩn bị đã thành công trước khi gọi nó.
2. **Flaky luôn có nguyên nhân.** Cả 9 ca đều truy ra được gốc: lỗi đồng thời của ParaBank, thứ tự chạy fixture, server dựng nhầm trang. Không ca nào được sửa bằng cách tăng timeout.
3. **Retry chỉ dành cho bước chuẩn bị**, và chỉ khi đã chứng minh lỗi là tạm thời, không gây tác dụng phụ. Thao tác đang được test thì để `retries` chạy lại cả test và báo cáo đánh dấu flaky.
4. **Cô lập dữ liệu ở đúng cấp độ:** tài khoản riêng cho test chuyển tiền, user riêng cho test thay đổi dữ liệu cấp user.
5. **Bảng mức độ bao phủ tìm ra lỗ hổng.** Lập bảng xong mới thấy 3 tính năng chưa có test, và test bổ sung tìm thêm được bug TC94.

## Có thể làm tiếp trong repo này

- Accessibility: tích hợp `@axe-core/playwright` cho các trang chính.
- Contract test: so sánh schema zod với WADL của ParaBank.
- Trang Admin: chạy trong một project riêng, tuần tự (`workers: 1`), trên một container ParaBank riêng.
- Xác nhận ảnh chuẩn visual sau lần chạy CI đầu tiên; nếu lệch, tạo lại baseline trong Docker image `mcr.microsoft.com/playwright`.
- Hoàn thiện bản nháp `BillPaymentService` (đổi mã TC39 bị trùng với test đăng ký).

## Kế hoạch học tiếp (theo lộ trình)

| Thứ tự | Chủ đề | Vì sao | Bắt đầu từ |
| --- | --- | --- | --- |
| 1 | BDD với Cucumber (`playwright-bdd`) | Nhiều công ty dùng Gherkin để BA/QA/dev đọc chung | Chuyển 3–5 test chuyển tiền thành file `.feature` |
| 2 | Performance test với k6 | Bug lost update (TC77) cho thấy ParaBank yếu khi tải đồng thời; k6 đo được ngưỡng | Script k6 gọi `services/bank/transfer` với 10–50 user ảo |
| 3 | Selenium + Java (TestNG) | Vẫn phổ biến trong tuyển dụng ở Việt Nam | Viết lại 5 test login/register bằng Selenium để so sánh với Playwright |
| 4 | Mobile với Appium | Test ứng dụng native, thứ mà Playwright không làm được | Appium Inspector + một ứng dụng Android mẫu |

Gợi ý nhịp học: mỗi chủ đề 1–2 tuần, mỗi tuần một sản phẩm nhỏ đưa lên GitHub, giống cách đã làm với repo này.
