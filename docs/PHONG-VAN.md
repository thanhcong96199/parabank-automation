# Ôn phỏng vấn Automation Test — Playwright + TypeScript

Tài liệu ôn tập theo lộ trình 21 ngày ([LO-TRINH.md](LO-TRINH.md)). Ghi chú tự viết của bạn nằm trong [knowledge.md](knowledge.md). File này bổ sung thêm câu hỏi và câu trả lời mẫu, không thay thế ghi chú đó.

**Cách ôn:**

- Đọc câu hỏi, tự nói câu trả lời thành tiếng trong khoảng 1 phút, rồi mới đọc phần trả lời mẫu.
- Khung trả lời nên dùng: **Định nghĩa → Vì sao quan trọng → Ví dụ thật → Cách làm**.
- Dòng "Ví dụ từ dự án này" là phần ghi điểm nhất. Người phỏng vấn nghe nhiều định nghĩa thuộc lòng, nhưng ít khi nghe một ví dụ thật.
- Số liệu trong file khớp với repo tại thời điểm hoàn thành lộ trình (94 test case). Nếu thêm test sau này, cập nhật lại bằng `npx playwright test --list | tail -1`.

---

## Mục lục

1. [Giới thiệu dự án trong 2 phút](#giới-thiệu-dự-án-trong-2-phút)
2. [Nền tảng kiểm thử](#1-nền-tảng-kiểm-thử)
3. [TypeScript và bất đồng bộ](#2-typescript-và-bất-đồng-bộ)
4. [Locator và assertion](#3-locator-và-assertion)
5. [Tổ chức test, độc lập, chạy song song](#4-tổ-chức-test-độc-lập-chạy-song-song)
6. [Page Object Model](#5-page-object-model)
7. [Test data và môi trường](#6-test-data-và-môi-trường)
8. [Fixture và storageState](#7-fixture-và-storagestate)
9. [Thiết kế test cho luồng nghiệp vụ](#8-thiết-kế-test-cho-luồng-nghiệp-vụ)
10. [API testing](#9-api-testing)
11. [Lớp API client và test lai UI/API](#10-lớp-api-client-và-test-lai-uiapi)
12. [Debug và flaky test](#11-debug-và-flaky-test)
13. [Framework dễ bảo trì, chất lượng code](#12-framework-dễ-bảo-trì-chất-lượng-code)
14. [Báo cáo](#13-báo-cáo)
15. [CI/CD](#14-cicd)
16. [Kỹ thuật nâng cao](#15-kỹ-thuật-nâng-cao)
17. [Chiến lược test](#16-chiến-lược-test)
18. [So sánh công cụ](#17-so-sánh-công-cụ)
19. [Câu hỏi hành vi](#18-câu-hỏi-hành-vi)
20. [Câu chuyện flaky test (STAR)](#câu-chuyện-flaky-test-star)
21. [Live coding 20 phút](#live-coding-20-phút)
22. [Câu hỏi nên hỏi lại nhà tuyển dụng](#câu-hỏi-nên-hỏi-lại-nhà-tuyển-dụng)

---

## Giới thiệu dự án trong 2 phút

> Số liệu dưới đây là số thật của repo. Nói chậm, khoảng 2 phút; dừng ở đâu người phỏng vấn hỏi sâu thì đi tiếp từ đó.

"Dự án em làm gần đây nhất là một bộ automation test cho ParaBank, một ứng dụng ngân hàng mẫu có cả giao diện web lẫn REST API. Em dùng Playwright với TypeScript.

Em bắt đầu từ phần thủ công: khám phá ứng dụng và viết 94 test case vào file CSV, có ID, các bước, kết quả mong đợi và cột ghi bug. Sau đó em tự động hóa toàn bộ 94 case: 73 test giao diện (đăng ký, đăng nhập, mở tài khoản, chuyển tiền, thanh toán hóa đơn, vay tiền, tra cứu giao dịch...), 19 test REST API và 2 test end-to-end kết hợp UI với API. Ngoài ra có mock mạng bằng `page.route`, một test visual và một test giả lập điện thoại.

Về cấu trúc, em dùng Page Object Model cho giao diện và một lớp API client cho REST. Custom fixture của Playwright lo phần chuẩn bị. Đăng nhập chỉ làm một lần trong setup project rồi lưu bằng storageState. Các test thay đổi số dư thì tự tạo tài khoản mới qua API, nên chạy song song không đụng nhau. Em áp dụng nguyên tắc: chuẩn bị dữ liệu bằng API, thao tác và kiểm tra trên giao diện, rồi kiểm tra lại số dư bằng API.

Trong quá trình làm, em tìm được 17 bug thật của ParaBank, ví dụ chuyển số tiền âm thì tiền chạy ngược chiều, chuyển quá số dư thì tài khoản bị âm, hay chuyển song song từ một tài khoản thì bị mất cập nhật số dư. Em giữ các test đó trong bộ test với tag `@known-bug` và `test.fail()`, để CI không đỏ nhưng khi bug được sửa thì test sẽ báo cho em biết.

Phần em học được nhiều nhất là xử lý flaky test. Ví dụ API tạo tài khoản trả lỗi 400 khoảng một nửa số lần khi gọi song song. Em đã chứng minh đó là race condition phía server và xử lý bằng retry có giới hạn.

Code chạy ESLint, Prettier, typecheck và chạy trên GitHub Actions: ParaBank chạy trong Docker service container, test chia 2 shard chạy song song, mỗi push chạy toàn bộ trên Chromium và smoke trên Firefox/WebKit, mỗi đêm chạy đủ 3 trình duyệt. Báo cáo HTML của các shard được gộp lại, kèm báo cáo Allure. Repo em để trên GitHub, anh chị có thể xem ạ."

---

## 1. Nền tảng kiểm thử

**1. Test pyramid là gì? Vì sao không nên tự động hóa mọi thứ bằng UI test?**
Kim tự tháp gồm nhiều unit test ở đáy, ít hơn ở tầng API/integration, và ít nhất ở tầng UI/E2E. Càng lên trên, test càng chậm, càng dễ vỡ và càng tốn công bảo trì. Vì vậy chỉ những luồng người dùng quan trọng mới nên kiểm tra qua UI. Logic tính toán và các trường hợp biên nên đẩy xuống API hoặc unit test.
*Ví dụ từ dự án này:* số dư sau khi chuyển tiền được kiểm tra bằng API (`getBalance`). UI chỉ kiểm tra người dùng thấy đúng thông báo.

**2. Khi nào nên và không nên tự động hóa một test case?**
Nên tự động hóa khi test chạy lặp lại nhiều (regression, smoke), ổn định về nghiệp vụ, có kết quả kiểm tra rõ ràng, hoặc cần nhiều bộ dữ liệu. Không nên khi tính năng còn thay đổi liên tục, test chỉ chạy một lần, cần đánh giá bằng mắt (UX, màu sắc), hoặc chi phí viết và bảo trì lớn hơn lợi ích.
*Ví dụ từ dự án này:* cột `Automation` trong `testcase_parabank.csv` ghi rõ test nào tự động hóa.

**3. Test case tốt gồm những gì?**
ID không đổi, tiêu đề nói rõ đang kiểm tra gì, điều kiện tiên quyết, các bước, dữ liệu test, kết quả mong đợi đo được, độ ưu tiên, loại test (positive/negative). Kết quả mong đợi phải cụ thể ("số dư tài khoản nguồn giảm đúng bằng amount"), không chung chung ("chạy đúng").
*Ví dụ từ dự án này:* ID trong CSV không bao giờ đánh số lại, test mới luôn được thêm vào cuối, nên tên test trong code (`TC09 - ...`) luôn khớp với file test case.

**4. Positive test và negative test khác nhau thế nào? Cho ví dụ test biên.**
Positive kiểm tra hệ thống làm đúng khi đầu vào hợp lệ. Negative kiểm tra hệ thống từ chối đầu vào sai một cách an toàn. Test biên chọn giá trị nằm ngay tại ranh giới: 0, số âm, bằng số dư, lớn hơn số dư 1 đơn vị, số thập phân 3 chữ số, chuỗi rỗng, chữ thay vì số.
*Ví dụ từ dự án này:* với ô Amount khi chuyển tiền, đã thử `50`, `-20`, rỗng, `abcd`, `12cd`, `0`, số lớn hơn số dư, và `10.555`.

**5. Severity và priority của bug khác nhau thế nào?**
Severity là mức độ ảnh hưởng kỹ thuật của bug. Priority là mức độ cần sửa sớm theo góc nhìn kinh doanh. Một lỗi chính tả ở logo trang chủ có severity thấp nhưng priority cao. Một crash ở chức năng ít người dùng có severity cao nhưng priority có thể thấp hơn.
*Ví dụ từ dự án này:* chuyển số âm làm tiền chạy ngược chiều (TC10) có severity cao, vì sai tiền thật của khách.

**6. Bạn báo một bug như thế nào?**
Tiêu đề ngắn nói rõ hiện tượng, môi trường, các bước tái hiện tối thiểu, dữ liệu, kết quả thực tế so với mong đợi, và bằng chứng (ảnh chụp, trace, response API). Trước khi báo thì tái hiện lại ít nhất một lần nữa, và thu nhỏ các bước tới mức đơn giản nhất.
*Ví dụ từ dự án này:* "Chuyển 10.555 qua API thì GET tài khoản đó trả về 500", được tái hiện chỉ bằng 2 request, không cần giao diện.

---

## 2. TypeScript và bất đồng bộ

**7. Vì sao mọi thao tác Playwright phải `await`? Quên `await` thì sao?**
Xem câu 1 và câu 10 trong [knowledge.md](knowledge.md). Ý chính cần nhớ:
- Thao tác và assertion trả về Promise.
- Quên `await` thì các bước chạy lộn xộn, hoặc test kết thúc trước khi thao tác xong.
- Nguy hiểm nhất là quên `await` trước `expect`, vì test sẽ xanh dù ứng dụng sai.

*Ví dụ từ dự án này:* đã gặp `Received: Promise {}` khi gọi một hàm async mà quên `await` trong `expect(...)`. ESLint có bật `no-floating-promises` và `missing-playwright-await`.

**8. `type` và `interface` khác nhau thế nào? Bạn dùng cái nào?**
Cả hai đều mô tả hình dạng của object. `interface` mở rộng được bằng `extends` và tự gộp khi khai báo trùng tên. `type` linh hoạt hơn: viết được union (`'CHECKING' | 'SAVINGS'`), tuple, kiểu ghép. Trong test framework thì chọn cái nào cũng được, quan trọng là thống nhất trong cả dự án.
*Ví dụ từ dự án này:* `type AccountType = 'CHECKING' | 'SAVINGS'`. Nhờ đó TypeScript báo lỗi ngay nếu gõ sai loại tài khoản.

**9. `Partial<T>` dùng để làm gì trong test data?**
`Partial<T>` biến mọi thuộc tính của `T` thành tùy chọn. Kết hợp với spread, ta có một factory sinh dữ liệu hợp lệ mặc định, và test chỉ ghi đè đúng trường nó quan tâm. Nhờ vậy đọc test là thấy ngay test đang thử trường nào.
```ts
const data = { ...createUser(), ...overrides };
await registerPage.register({ phone: '03648886abcd' });
```

**10. `Promise.all` dùng khi nào? Có rủi ro gì?**
`Promise.all` chạy nhiều Promise song song và chờ tất cả xong. Nó hợp với các việc độc lập nhau, như gọi nhiều API chuẩn bị dữ liệu. Rủi ro là các việc này đụng nhau trên cùng tài nguyên. Ngoài ra, chỉ cần một Promise lỗi là cả nhóm lỗi.
*Ví dụ từ dự án này:* gọi 4 request `createAccount` cùng lúc bằng `Promise.all` thì khoảng một nửa bị 400. Dùng nó để điều tra thì tốt, nhưng không dùng khi chuẩn bị dữ liệu thật.

**11. `try/finally` quan trọng thế nào trong code test?**
`finally` luôn chạy, kể cả khi bước trước ném lỗi. Vì vậy phần dọn dẹp (đóng context, xóa dữ liệu) phải nằm ở đó. Nếu không, một test fail sẽ để lại browser context mở hoặc dữ liệu rác cho các test sau.
*Ví dụ từ dự án này:* fixture `testUser` và `loggedInPage` tự tạo `browser.newContext()`, nên đóng context trong `finally`.

---

## 3. Locator và assertion

**12. Thứ tự ưu tiên chọn locator trong Playwright? Vì sao?**
`getByRole` > `getByLabel` > `getByPlaceholder`/`getByText` > `getByTestId` > CSS/XPath. Các locator đầu danh sách bám theo cách người dùng nhìn thấy trang, nên ít vỡ khi HTML thay đổi, và gián tiếp kiểm tra luôn khả năng truy cập (accessibility). CSS và XPath bám vào cấu trúc DOM nên dễ vỡ nhất.
*Ví dụ từ dự án này:* các nút dùng `getByRole('button', { name: 'Transfer' })`. Các ô input của ParaBank không có label chuẩn nên dùng `input[name="..."]`.

**13. CSS selector và XPath khác nhau thế nào?** Xem câu 12 trong [knowledge.md](knowledge.md).

**14. Strict mode của locator là gì? Bạn từng gặp chưa?**
Khi một thao tác hay assertion chạy trên locator khớp nhiều hơn 1 phần tử, Playwright ném lỗi strict mode violation thay vì tự chọn phần tử đầu tiên. Cách sửa là làm locator cụ thể hơn: lọc theo vùng cha, dùng `filter`, hoặc `exact: true`. Chỉ dùng `.first()` khi thật sự muốn lấy phần tử đầu.
*Ví dụ từ dự án này:* trang Transfer có 2 phần tử ẩn trùng `id="amount.errors"`, nên `locator('#amount\\.errors')` khớp 2 phần tử. Với link số tài khoản, dùng `exact: true` để `1234` không khớp nhầm với `12345`.

**15. Web-first assertion là gì? Khác gì so với đọc giá trị rồi so sánh?**
`await expect(locator).toHaveText(...)` tự thử lại cho đến khi đúng hoặc hết timeout. Còn `const t = await locator.textContent(); expect(t).toBe(...)` chỉ đọc đúng một lần, ngay thời điểm đó, nên nếu trang chưa tải xong thì test fail ngẫu nhiên.
*Ví dụ từ dự án này:* TC06 và TC08 ban đầu đọc danh sách tài khoản bằng `allTextContents()` lúc dropdown chưa được JavaScript nạp xong, nên lúc xanh lúc đỏ. Đổi sang `await expect(option).toBeAttached()` thì ổn định.

**16. `toBeVisible`, `toBeAttached`, `toBeHidden` khác nhau thế nào?**
- `toBeAttached`: phần tử có trong DOM, không quan tâm hiển thị. Dùng cho `<option>` trong dropdown.
- `toBeVisible`: phần tử có trong DOM và người dùng nhìn thấy được.
- `toBeHidden`: phần tử không có trong DOM hoặc bị ẩn.

**17. Negative assertion có cái bẫy gì?**
`toBeHidden()` hoặc `not.toBeVisible()` có thể pass ngay lập tức, trước cả khi trang kịp phản hồi. Khi đó test xanh mà không kiểm tra được gì (pass "oan"). Cách tránh: trước tiên chờ một dấu hiệu tích cực cho biết trang đã xử lý xong, như thông báo lỗi hiện ra hoặc response API về, rồi mới kiểm tra thứ không được xuất hiện.
*Ví dụ từ dự án này:* TC11/TC12 kiểm tra `errorMessage` `toBeVisible()` trước, rồi mới kiểm tra tiêu đề thành công `toBeHidden()`.

**18. `toContainText` và `toHaveText` khác nhau thế nào?**
`toContainText` chỉ cần chứa chuỗi con, còn `toHaveText` phải khớp toàn bộ (sau khi chuẩn hóa khoảng trắng). Với số tiền, `toContainText('50')` vẫn pass khi màn hình hiện `$150.00`, nên phải dùng `toHaveText('$50.00')`.

---

## 4. Tổ chức test, độc lập, chạy song song

**19. Test độc lập nghĩa là gì? Vì sao quan trọng khi chạy song song?** Xem câu 3 trong [knowledge.md](knowledge.md).

**20. Worker trong Playwright là gì? Biến global có dùng chung giữa các test được không?**
Mỗi worker là một tiến trình Node.js riêng, có browser riêng. Các test được chia cho các worker. Biến global hay biến cấp module **không dùng chung giữa các worker**. Ngay trong một worker, dùng chung biến cũng làm các test phụ thuộc thứ tự chạy. Muốn chia sẻ trạng thái thì dùng file (như storageState), fixture `scope: 'worker'`, hoặc setup project.

**21. `fullyParallel`, `workers`, `retries` nên cấu hình thế nào cho máy cá nhân và CI?**
- `fullyParallel: true` cho các test trong cùng một file chạy song song.
- `workers` mặc định bằng khoảng một nửa số CPU. Trên CI có thể giảm xuống nếu server test yếu.
- `retries` thường để 0 khi chạy trên máy để không che flaky, và 1–2 trên CI.

Quan trọng nhất: retry chỉ là lưới an toàn. Test pass sau khi retry phải được báo là flaky để điều tra, không được coi là xanh.

**22. Tag và annotation khác nhau thế nào?** Xem câu 4 trong [knowledge.md](knowledge.md).
*Ví dụ từ dự án này:* `npm run test:smoke` chạy `@smoke`, `npm run test:stable` chạy mọi thứ trừ `@known-bug`. Firefox và WebKit chỉ chạy `@smoke` để tiết kiệm thời gian.

**23. `test.fail`, `test.fixme`, `test.skip`, `test.only` dùng khi nào?** Xem câu 5 trong [knowledge.md](knowledge.md).

**24. `test.fail()` có cái bẫy gì?**
`test.fail()` đảo ngược kết quả: test fail thì báo xanh. Nhưng nó chấp nhận **mọi** loại fail, kể cả fail sai chỗ, như lỗi khi chuẩn bị dữ liệu hay locator sai. Vì vậy:
- Gọi `test.fail()` **sau** bước chuẩn bị: nó chỉ che những lỗi xảy ra sau khi được gọi. Lỗi trong fixture cũng vẫn báo đỏ thật, vì fixture chạy trước thân test.
- Thỉnh thoảng tạm bỏ `test.fail()` để chắc chắn test fail đúng ở dòng kiểm tra bug.

*Ví dụ từ dự án này:* TC07 từng xanh trong khi thật ra nó chết ở bước chuẩn bị, vì hàm `transfer()` của API client khi đó gọi `response.json()` trên một response là chữ thường. Sau khi chuyển `test.fail()` xuống sau bước chuẩn bị, mọi lỗi kiểu này đều hiện ra.

**25. Setup project là gì? Có bẫy gì khi chạy với `--grep`?**
Setup project là một project riêng, chạy trước các project khác thông qua `dependencies`. Nó thường dùng để đăng nhập và lưu storageState. Bẫy: project phụ thuộc vẫn chạy cả khi dùng `--grep` hoặc chọn một file cụ thể. Muốn bỏ qua thì dùng `--no-deps`.
*Ví dụ từ dự án này:* `tests/auth.setup.ts` đăng ký một user mới và lưu vào `playwright/.auth/user.json`. Project chromium, firefox, webkit đều có `dependencies: ['setup']`.

---

## 5. Page Object Model

**26. POM là gì? Ưu và nhược điểm?**
Mỗi trang (hoặc thành phần lớn) là một class chứa locator và hành động. Test chỉ gọi các hành động đó và tự kiểm tra kết quả.
- Ưu điểm: giao diện đổi thì chỉ sửa một chỗ, test đọc như kịch bản nghiệp vụ, tái sử dụng được.
- Nhược điểm: thêm một lớp code. Nếu thiết kế kém, class có thể phình to ("God page object") hoặc che mất những gì test đang làm.

**27. Có nên đặt assertion trong Page Object không?** Xem câu 7 trong [knowledge.md](knowledge.md).
Ngoại lệ hợp lý: page object được phép *chờ* trang sẵn sàng (`waitFor`), nhưng không *kết luận* đúng hay sai.

**28. Hàm trong page object nên giả định kết quả thành công không?**
Nên tách làm hai hàm: một hàm "submit" chỉ thao tác và chờ server phản hồi, không giả định kết quả; và một hàm "happy path" chờ trang thành công rồi trả về dữ liệu. Test âm dùng hàm thứ nhất. Nếu test âm phải gọi hàm happy path, nó sẽ chết bên trong page object thay vì fail ở dòng assertion.
*Ví dụ từ dự án này:* `submitTransfer()` và `transfer()`, `submitOpenAccount()` và `openAccount()`. Có lần `transfer('-20')` ném lỗi ngay trong page object vì kết quả hiện `-$20.00`, che mất assertion thật của TC10.

**29. Thành phần dùng chung như menu trái thì tổ chức thế nào?**
Tách thành component object (ví dụ `LeftMenu`). Page object nào cần thì chứa component đó, thay vì lặp lại locator ở mọi trang. Dùng composition (chứa component) thay vì kế thừa nhiều tầng.

---

## 6. Test data và môi trường

**30. Quản lý test data trên nhiều môi trường thế nào?** Xem câu 9 trong [knowledge.md](knowledge.md).

**31. Sinh dữ liệu unique khi chạy song song thế nào?**
Ghép timestamp với chuỗi ngẫu nhiên, hoặc dùng `faker` cộng hậu tố ngẫu nhiên. Chỉ dùng `Date.now()` là không đủ, vì nhiều worker có thể lấy cùng một mili-giây. Đồng thời phải tôn trọng giới hạn độ dài của trường.
*Ví dụ từ dự án này:* username = 6 ký tự từ faker + `Date.now().toString(36)` + 4 ký tự ngẫu nhiên, để không vượt 20 ký tự. Trên 20 ký tự, ParaBank báo sai lỗi "already exists" (TC43).

**32. Dữ liệu nào để trong `.env`, dữ liệu nào để trong code?**
`.env` chỉ dành cho giá trị thay đổi theo môi trường hoặc bí mật: URL, tài khoản admin, token. Hằng số của framework (đường dẫn file auth, timeout chung) để trong code, vì chúng giống nhau ở mọi môi trường. Commit `.env.example`, không bao giờ commit `.env`.
*Ví dụ từ dự án này:* `AUTH_FILE` ban đầu được đặt trong `.env`, sau đó chuyển về hằng số `export const AUTH_FILE` trong `src/fixtures`.

**33. JSON hay TypeScript cho dữ liệu data-driven?** Xem câu 8 trong [knowledge.md](knowledge.md).

**34. Test có nên dựa vào dữ liệu có sẵn như `john/demo` không?**
Không nên với test thay đổi dữ liệu. Dữ liệu có sẵn có thể bị người khác sửa, bị reset, hoặc không tồn tại ở môi trường khác. Test nên tự tạo dữ liệu nó cần. Nếu bắt buộc phải dùng dữ liệu có sẵn, thì chỉ dùng cho kiểm tra chỉ-đọc, và không kiểm tra con số cố định.
*Ví dụ từ dự án này:* có lần test dùng nhầm `12212`, vốn là ID **khách hàng** của john, làm ID tài khoản, nên API trả 400 "Could not find account". Cách sửa là lấy ID tài khoản từ chính user đang đăng nhập.

---

## 7. Fixture và storageState

**35. Fixture khác `beforeEach` ở điểm nào?** Xem câu 13 trong [knowledge.md](knowledge.md).

**36. Viết một custom fixture có setup và teardown thế nào?**
```ts
apiAccountPair: async ({ accountsApi, apiUser }, use) => {
  const [fromAccountId, toAccountId] = await openFreshAccounts(accountsApi, apiUser, 2);
  // setup: tạo dữ liệu
  await use({ fromAccountId, toAccountId });
  // teardown: dọn dẹp (nếu cần)
},
```
Phần trước `use()` là setup, phần sau là teardown. Nếu quên gọi `use()`, Playwright báo lỗi `use() was not called in fixture`. Fixture chỉ được tạo khi có test khai báo dùng nó.

**37. storageState lưu cái gì? Vì sao dùng nó?**
Nó lưu cookie và localStorage của phiên đăng nhập. Với ParaBank, đó là cookie `JSESSIONID`. Thứ được lưu là phiên đăng nhập, không phải dữ liệu tài khoản. Nhờ vậy, đăng nhập chỉ làm một lần trong setup, còn hàng trăm test sau vào thẳng trang cần test, tiết kiệm thời gian và giảm lỗi ở bước đăng nhập.

**38. Khi nào KHÔNG được dùng chung storageState?** Xem câu 14 trong [knowledge.md](knowledge.md).
Quy tắc: tách biệt ở đơn vị dữ liệu nhỏ nhất mà test kiểm tra.
- Test thay đổi số dư thì dùng tài khoản mới riêng, bên trong user dùng chung.
- Test thay đổi chính user (logout, đổi mật khẩu, cập nhật thông tin liên hệ) thì dùng user riêng.

**39. Fixture scope `test` và `worker` khác nhau thế nào?**
Scope `test` tạo mới cho mỗi test. Scope `worker` tạo một lần cho mỗi tiến trình worker và dùng chung cho mọi test trong worker đó. Scope `worker` hợp với việc tốn thời gian mà có thể dùng chung an toàn, như tạo một user chỉ để đọc dữ liệu. Không dùng cho dữ liệu bị test thay đổi.

---

## 8. Thiết kế test cho luồng nghiệp vụ

**40. Bạn thiết kế test cho chức năng chuyển tiền thế nào?**
- **Chuẩn bị:** mỗi test tạo 2 tài khoản mới qua API, mỗi tài khoản có đúng 100. Nhờ vậy số dư ban đầu biết trước và không đụng test khác.
- **Positive:** chuyển 50, thấy "Transfer Complete!", số dư thành 50 và 150, bảng Accounts Overview hiện đúng.
- **Negative và biên:** số âm, rỗng, chữ, 0, bằng số dư, lớn hơn số dư, hai tài khoản trùng nhau, số thập phân 3 chữ số.
- **Kiểm tra:** không chỉ nhìn thông báo trên màn hình, mà kiểm tra **số dư của cả hai tài khoản** qua API.
- **Bug đã biết:** giữ trong bộ test bằng `@known-bug` + `test.fail()`.

*Ví dụ từ dự án này:* tìm được các bug: số âm làm tiền chạy ngược chiều (120/80, TC10), cho chuyển quá số dư làm tài khoản âm −50 (TC14), hai tài khoản trùng nhau vẫn báo thành công (TC13).

**41. Có trường hợp nào kiểm tra số dư không bắt được bug không?**
Có. Khi chuyển từ một tài khoản sang chính nó, tiền bị trừ rồi cộng lại, nên số dư vẫn y nguyên. Chỉ có assertion "không được hiện thông báo thành công" mới bắt được bug này. Bài học: chọn assertion dựa trên *hành vi sai có thể xảy ra*, không phải dùng một mẫu cố định cho mọi test.
*Ví dụ từ dự án này:* TC13.

**42. Thiết kế test cho form Bill Pay có nhiều trường bắt buộc thế nào?**
Dùng data-driven: một bảng các trường hợp, mỗi dòng bỏ trống một nhóm trường khác nhau kèm danh sách thông báo lỗi mong đợi. Chạy một vòng lặp sinh ra nhiều test có tên riêng. Thêm các case: tài khoản và xác nhận tài khoản không khớp, số âm, số điện thoại sai định dạng, tài khoản nhận không tồn tại, thanh toán thành công thì số dư tài khoản nguồn giảm đúng.
*Ví dụ từ dự án này:* TC16–TC29 trong CSV. Theo test case, ParaBank vẫn cho thanh toán khi số tiền âm hoặc tài khoản nhận không tồn tại.

**43. Thiết kế test cho Request Loan thế nào?**
Các trường hợp: bỏ trống từng trường, down payment âm, down payment lớn hơn số dư (phải bị từ chối, trạng thái "Denied"), số tiền hợp lệ được duyệt. Kiểm tra trạng thái trên màn hình, rồi kiểm tra bằng API: nếu được duyệt thì có tài khoản vay mới, down payment bị trừ khỏi tài khoản nguồn.
*Ví dụ từ dự án này:* TC30–TC34. TC32: down payment âm vẫn được duyệt là bug.

**44. Khi tìm ra bug trong lúc viết automation, bạn xử lý test đó thế nào?**
Ghi bug vào CSV hoặc hệ thống quản lý bug. Viết test theo **kết quả mong đợi đúng** (không viết theo hành vi sai hiện tại), gắn `@known-bug`, thêm annotation mô tả bug, và dùng `test.fail()`. Khi dev sửa xong, test sẽ báo "Expected to fail, but passed", tức là nó tự nhắc mình gỡ `test.fail()`.
*Ví dụ từ dự án này:* TC12 (amount là chữ) ban đầu bị ghi là bug, nhưng chạy thực tế thì ParaBank báo lỗi đúng, nên chuyển thành test thường và sửa lại CSV.

**45. Làm sao chắc chắn một test âm thực sự kiểm tra được bug?**
Tạm thời làm cho điều kiện đúng thành sai, hoặc bỏ `test.fail()`, rồi xem test có đỏ **đúng ở dòng assertion mong đợi** không. Một test chưa từng được thấy đỏ thì chưa đáng tin.
*Ví dụ từ dự án này:* TC07 bỏ `test.fail()` thì phải fail với "Expected 0, Received −100", không phải fail vì lỗi khi chuẩn bị dữ liệu.

---

## 9. API testing

**46. Phân biệt 200, 201, 204, 400, 401, 403, 404, 409, 500.**
| Mã | Ý nghĩa |
|---|---|
| 200 | OK |
| 201 | Created: đã tạo tài nguyên mới |
| 204 | Thành công nhưng không có body |
| 400 | Request sai: tham số không hợp lệ |
| 401 | Chưa xác thực |
| 403 | Đã xác thực nhưng không có quyền |
| 404 | Không tìm thấy |
| 409 | Xung đột trạng thái |
| 500 | Lỗi phía server |

Test API phải kiểm tra cả mã lỗi, không chỉ trường hợp 200.
*Ví dụ từ dự án này:* ParaBank trả 400 cho tài khoản không tồn tại (đúng ra 404 hợp lý hơn), và trả 500 khi đọc tài khoản sau một giao dịch 10.555.

**47. Vì sao test API ổn định và nhanh hơn test UI?**
Không phải render giao diện, không có animation hay JavaScript nạp chậm, ít phải chờ đợi, và hợp đồng giữa client và server (contract) ít thay đổi hơn giao diện. Một test API thường chỉ mất vài chục mili-giây, trong khi test UI mất vài giây. Đổi lại, test API không phát hiện được lỗi hiển thị hay lỗi trải nghiệm người dùng.

**48. Một test API nên kiểm tra những gì?**
Status code, header quan trọng (như `content-type`), cấu trúc body (schema), giá trị nghiệp vụ (số dư, ID khớp với request), các trường hợp lỗi, và tác dụng phụ (gọi một API khác để xác nhận dữ liệu thật sự thay đổi).

**49. Kiểm tra schema bằng `zod` để làm gì?**
`zod` mô tả hình dạng response một lần, rồi `Schema.parse(body)` báo lỗi rõ ràng khi thiếu trường, sai kiểu, hoặc giá trị không hợp lệ. Nó bắt được lỗi hợp đồng API mà kiểu kiểm tra `expect(body.id).toBeTruthy()` bỏ sót. Ngoài ra, nó còn sinh ra kiểu TypeScript (`z.infer`), nên kiểu dữ liệu và kiểm tra không bao giờ lệch nhau.
```ts
const Account = z.object({ id: z.number(), customerId: z.number(),
  type: z.enum(['CHECKING', 'SAVINGS', 'LOAN']), balance: z.number() });
```

**50. Làm sao gửi request API trong Playwright? Header nào hay quên?**
Dùng fixture `request` (kiểu `APIRequestContext`), hoặc `playwright.request.newContext()`. Request tự dùng `baseURL` trong config.
*Ví dụ từ dự án này:* REST của ParaBank trả **XML** nếu không gửi `Accept: application/json`. Khi đó `response.json()` báo lỗi. Có endpoint như `services/bank/transfer` trả về chữ thường ("Successfully transferred ...") dù header khai báo JSON, nên không được gọi `.json()` trên endpoint này.

**51. API ParaBank không cần token. Điều đó nói lên gì?**
Các endpoint `services/bank/...` gọi được mà không cần cookie hay token (đã thử với 0 cookie). Với dự án học thì tiện, nhưng với hệ thống thật thì đây là lỗ hổng bảo mật nghiêm trọng: ai biết ID cũng đọc hoặc chuyển tiền được. Một bộ test API thật nên có test 401/403 cho request không xác thực hoặc truy cập dữ liệu của người khác.

**52. Bạn kiểm thử API khi tài liệu không đầy đủ thế nào?**
- Đọc WADL hoặc OpenAPI nếu có.
- Dùng DevTools hoặc `waitForResponse` để xem giao diện gọi API nào, với tham số gì.
- Thử bằng curl hoặc Postman.
- Ghi lại hành vi thật (kể cả hành vi lạ) trước khi viết assertion.

*Ví dụ từ dự án này:* response của `createAccount` có `balance: 0`, nhưng số dư thật sau đó là 100. Tức là không được tin vào body trả về, mà phải gọi GET để kiểm tra.

---

## 10. Lớp API client và test lai UI/API

**53. Vì sao nên chuẩn bị dữ liệu bằng API thay vì bằng UI?**
Nhanh hơn hàng chục lần, ổn định hơn, và test chỉ thất bại vì đúng thứ nó đang kiểm tra. Nếu chuẩn bị qua UI, một lỗi ở trang Open Account sẽ làm fail cả bộ test chuyển tiền. Nguyên tắc: **chuẩn bị bằng API, thao tác và kiểm tra trên UI, rồi xác nhận lại bằng API.**
*Ví dụ từ dự án này:* fixture `transferAccounts` tạo 2 tài khoản qua API trong chưa đầy 1 giây. Test chỉ thao tác chuyển tiền trên giao diện.

**54. Lớp API client giống và khác POM thế nào?**
Giống POM: gói chi tiết kỹ thuật (URL, header, tham số) vào các hàm có tên nghiệp vụ (`getBalance`, `createAccount`). Endpoint đổi thì chỉ sửa một chỗ. Khác: không có locator, và thường trả về dữ liệu đã có kiểu (hoặc đã được kiểm tra schema). Client nên báo lỗi rõ ràng kèm status code khi request thất bại.

**55. Test lai UI/API có rủi ro gì?**
- Kiểm tra bằng API có thể che lỗi hiển thị. Vì vậy vẫn cần ít nhất một test kiểm tra con số trên giao diện (như TC15 kiểm tra ô số dư trong bảng).
- API dùng để chuẩn bị dữ liệu cũng có thể có bug riêng, và cần được test riêng.
- Phiên làm việc của API và của browser có thể khác nhau.

**56. Retry trong lớp API client: khi nào nên, khi nào không?**
Chỉ retry khi chắc chắn request thất bại **không gây tác dụng phụ**, và lỗi là tạm thời. Phải giới hạn số lần thử, có thời gian chờ tăng dần, và chỉ retry đúng mã lỗi đã chứng minh là tạm thời. Không bao giờ retry để che lỗi trong chính thứ đang được test.
*Ví dụ từ dự án này:* `createAccount` chỉ retry khi gặp 400, tối đa 5 lần, sau khi đã chứng minh rằng request 400 không làm tiền bị trừ. Xem [Câu chuyện flaky test](#câu-chuyện-flaky-test-star).

---

## 11. Debug và flaky test

**57. Bạn debug một test fail thế nào?**
1. Đọc kỹ thông báo lỗi và dòng code bị lỗi.
2. Mở trace (`npx playwright show-trace`) để xem từng bước, ảnh chụp DOM, network, console.
3. Nếu cần, chạy lại bằng `--ui` hoặc `--debug` / `page.pause()`.
4. Tái hiện bằng thao tác nhỏ nhất (một request API, một test tạm).
5. Xác định nguyên nhân rồi mới sửa.

Không đoán mò rồi thêm thời gian chờ.

**58. Trace Viewer cho bạn thấy những gì?**
Mỗi hành động kèm ảnh chụp DOM trước và sau, log của từng lần chờ của locator, request và response mạng, console, mã nguồn. Cấu hình `trace: 'retain-on-failure'` (hoặc `'on-first-retry'` trên CI) để có trace khi test fail mà không tốn dung lượng khi test pass.

**59. Flaky test là gì? Nguyên nhân thường gặp?**
Là test lúc pass lúc fail khi code không thay đổi. Nguyên nhân thường gặp:
- Đọc giá trị một lần trước khi trang sẵn sàng.
- Chờ cứng bằng thời gian.
- Dữ liệu dùng chung giữa các test.
- Phụ thuộc thứ tự chạy.
- Race condition phía server khi chạy song song.
- Môi trường chậm.
- Locator khớp nhiều phần tử.

**60. Làm sao phát hiện flaky trước khi nó lên CI?**
Chạy `--repeat-each=5` hoặc 10, chạy toàn bộ bộ test song song (không chỉ chạy một file), chạy trên nhiều trình duyệt, và để `retries: 0` khi chạy trên máy cá nhân. CI phải có báo cáo phân biệt rõ "flaky" với "passed".

**61. `waitForResponse` dùng thế nào cho đúng?**
Phải đăng ký Promise **trước** khi bấm nút, rồi mới `await` nó sau khi bấm. Nếu đăng ký sau khi bấm, response có thể đã về rồi và test chờ mãi.
```ts
const response = page.waitForResponse((r) => r.url().includes('/transfer'));
await transferButton.click();
await response;
```

**62. Nếu ứng dụng có bug chỉ xảy ra khi tải cao, test nên làm gì?**
Đầu tiên phải chứng minh đó là bug của ứng dụng, chứ không phải của test. Ghi bug lại. Sau đó tách riêng phần chuẩn bị bị ảnh hưởng và xử lý ở đó (retry có giới hạn, hoặc giảm số worker cho nhóm test đó), không làm chậm cả bộ test.
*Ví dụ từ dự án này:* đăng ký nhiều user song song thì thỉnh thoảng bị báo "This username already exists" dù username là unique. Giả thuyết là ParaBank biến mọi lỗi ghi database thành thông báo này. Vấn đề này được theo dõi riêng.

---

## 12. Framework dễ bảo trì, chất lượng code

**63. Thế nào là một bộ khung automation dễ bảo trì?**
- Có lớp rõ ràng: test → page object/API client → fixture → dữ liệu.
- Mỗi thứ chỉ định nghĩa ở một chỗ.
- Test đọc như kịch bản nghiệp vụ, có ID khớp với test case.
- Dữ liệu tự sinh, không phụ thuộc thứ tự chạy.
- Có lint, format, typecheck tự động.
- Báo cáo khi fail có trace và ảnh chụp.
- README hướng dẫn chạy được trong 5 phút.

**64. ESLint giúp gì cho test Playwright?**
Bắt lỗi trước khi chạy: quên `await` (`no-floating-promises`, `missing-playwright-await`), quên xóa `test.only` (`no-focused-test`), dùng `waitForTimeout`, assertion không web-first. Prettier lo định dạng nên khi review chỉ cần bàn về logic.
*Ví dụ từ dự án này:* `npm run lint`, `npm run typecheck`, `npm run format:check`.

**65. `test.step()` dùng để làm gì?**
Gom các thao tác thành bước có tên trong báo cáo và trace ("Chuẩn bị 2 tài khoản", "Chuyển 50", "Kiểm tra số dư"). Khi fail, người đọc biết ngay bước nào hỏng mà không cần đọc code. Có thể dùng `test.step` bên trong page object để mọi test được hưởng lợi.

**66. Path alias trong `tsconfig` có lợi gì?**
Thay `../../src/pages/LoginPage` bằng `@pages/LoginPage`: dễ đọc, và di chuyển file test không làm hỏng import. Cần khai báo `paths` trong `tsconfig.json`. Playwright đọc được `paths` của tsconfig.

---

## 13. Báo cáo

**67. Một báo cáo test tốt cần có những gì?**
Tổng số pass, fail, flaky, skipped. Với mỗi test fail: tên có ID, bước fail, thông báo lỗi, ảnh chụp, trace, môi trường (trình duyệt, URL, commit). Các bug đã biết được tách riêng để không lẫn với lỗi mới. Có thời gian chạy để phát hiện test chậm. Có lịch sử qua nhiều lần chạy để thấy xu hướng.

**68. HTML reporter và Allure khác nhau thế nào?**
HTML reporter có sẵn, không cần cài, có trace và ảnh chụp, hợp để debug. Allure cần cài thêm `allure-playwright` và Allure CLI (cần Java), nhưng có lịch sử nhiều lần chạy, nhóm theo feature/epic, biểu đồ xu hướng, nên hợp để báo cáo cho quản lý. Playwright cho phép cấu hình nhiều reporter cùng lúc, ví dụ `list` cho terminal, `html` để debug, `allure` để báo cáo.

**69. Đính kèm thông tin vào báo cáo thế nào?**
Dùng `testInfo.attach()` để đính kèm file, ảnh, JSON response. Dùng `test.info().annotations` hoặc option `annotation` khi khai báo test để gắn link bug hay mô tả.
*Ví dụ từ dự án này:* các test `@known-bug` có `annotation: { type: 'bug', description: '...' }`, hiện ngay dưới tên test trong báo cáo HTML.

---

## 14. CI/CD

**70. Bạn tích hợp automation vào CI/CD thế nào?**
- Mỗi lần push hoặc mở PR: cài dependency, cài browser, chạy lint và typecheck, chạy test, tải báo cáo lên dạng artifact.
- Chạy đêm theo lịch: chạy toàn bộ trên nhiều trình duyệt.
- Kết quả fail chặn merge PR.

*Ví dụ từ dự án này:* ParaBank không chạy sẵn trên CI, nên workflow khởi động nó bằng Docker service container `parasoft/parabank`, dùng vòng `curl` chờ nó sẵn sàng rồi mới chạy test. Test chia 2 shard, mỗi shard ghi blob report; job `report` gộp lại bằng `merge-reports` thành một báo cáo HTML và dựng báo cáo Allure. Job `quality` chạy lint, typecheck, format check riêng.

**71. Smoke test và regression test chạy khi nào?**
- Smoke: vài luồng quan trọng nhất, chạy trong vài phút sau mỗi lần deploy hoặc mỗi PR, để biết hệ thống còn "sống" không.
- Regression: toàn bộ test, chạy mỗi đêm hoặc trước khi release.

Bug đã biết không chạy trong pipeline chặn merge, nhưng vẫn chạy trong lần chạy đêm.

**72. Sharding là gì?**
Chia bộ test cho nhiều máy CI chạy song song (`--shard=1/4` ... `--shard=4/4`), sau đó gộp báo cáo bằng blob reporter và `npx playwright merge-reports`. Nó giảm thời gian chạy khi bộ test lớn. Khác với `workers` là song song trong một máy, sharding là song song giữa nhiều máy.

**73. Quản lý bí mật (mật khẩu, URL) trên CI thế nào?**
Lưu trong GitHub Secrets hoặc Variables, rồi truyền vào bằng biến môi trường `${{ secrets.X }}`. Không bao giờ commit `.env`, không in bí mật ra log. Code đọc từ `process.env` và có giá trị mặc định an toàn cho máy cá nhân.

**74. Pipeline đỏ vì một test flaky, bạn làm gì?**
Không tắt test ngay. Xem trace của lần fail, xác định nguyên nhân. Nếu cần thời gian điều tra thì tạm cách ly test (`test.fixme` kèm ticket), không để nó làm cả team mất niềm tin vào CI, và đặt hạn để xử lý. Retry trên CI giúp không bị chặn tạm thời, nhưng phải theo dõi danh sách flaky.

---

## 15. Kỹ thuật nâng cao

**75. `page.route()` dùng để làm gì? Khi nào nên mock API?**
`page.route()` chặn request của trình duyệt để trả về response giả (`route.fulfill`), sửa response (`route.fetch` rồi sửa), hoặc hủy request (`route.abort`). Nó dùng để kiểm tra giao diện trong những tình huống khó tạo thật: server lỗi 500, mạng chậm, dữ liệu rỗng, dữ liệu rất dài.
```ts
await page.route('**/services_proxy/bank/customers/*/accounts', (r) => r.fulfill({ status: 500 }));
```
*Ví dụ từ dự án này:* TC80 trả 500 cho API danh sách tài khoản, kiểm tra trang hiện "Error!". TC81 dùng `route.abort('internetdisconnected')` để giả lập mất mạng. TC82 trả dữ liệu giả có số dư âm, kiểm tra Available Amount là $0.00 và dòng Total. Route phải đăng ký **trước** `goto`, nên các test này không dùng fixture đã mở sẵn trang.

**76. Mock API có rủi ro gì?**
- Mock có thể lệch với API thật (API đổi format nhưng mock không đổi), nên test xanh mà sản phẩm hỏng.
- Test chỉ kiểm tra giao diện, không kiểm tra tích hợp.

Vì vậy chỉ mock cho những tình huống không tạo được bằng dữ liệu thật, và vẫn giữ một nhóm test end-to-end không mock. Cần có contract test hoặc kiểm tra schema để phát hiện khi mock bị lệch.

**77. Visual comparison với `toHaveScreenshot()` có gì cần lưu ý?**
Lần chạy đầu tạo ảnh chuẩn (baseline). Ảnh phụ thuộc hệ điều hành, font, trình duyệt, nên baseline phải được tạo trên đúng môi trường CI (thường chạy trong Docker). Cần che các vùng động như ngày giờ và số dư bằng `mask`, tắt animation, và đặt ngưỡng sai khác `maxDiffPixelRatio`. Chỉ dùng cho các trang ổn định, không dùng cho mọi trang.
*Ví dụ từ dự án này:* TC84 chỉ chụp vùng logo, che dòng chữ caption (font khác nhau giữa các máy), ngưỡng 1%, và chỉ chạy trên Chromium vì ảnh chuẩn có hậu tố `-chromium-linux`.

**78. Giả lập thiết bị di động trong Playwright thế nào?**
Dùng `devices['iPhone 13']` hoặc `devices['Pixel 7']` trong `use` của một project. Nó giả lập viewport, user agent, touch, tỉ lệ điểm ảnh. Đây chỉ là giả lập trên trình duyệt desktop, không thay thế được test trên thiết bị thật hay ứng dụng native (cần Appium).
*Ví dụ từ dự án này:* TC85 lấy thông số `devices['Pixel 5']` nhưng bỏ `defaultBrowserType` (không được đổi trình duyệt trong một `describe`), đăng nhập bằng `tap()`. Firefox không hỗ trợ `isMobile`; WebKit giả lập Android bị lệch toạ độ chạm, nên test chỉ chạy trên Chromium, và `test.skip` đặt ở cấp describe để bỏ qua trước khi tạo page. Test còn ghi nhận ParaBank không có `<meta viewport>` (layout 980px bị thu nhỏ vào màn hình 393px).

**79. Xử lý dialog, tab mới, iframe thế nào?**
- **Dialog (alert, confirm):** đăng ký `page.on('dialog', d => d.accept())` hoặc `page.once` **trước** thao tác gây ra dialog. Mặc định Playwright tự đóng dialog.
- **Tab mới:** `const popupPromise = page.waitForEvent('popup')`, bấm link, rồi `await popupPromise`. Nếu mở bằng context thì dùng `context.waitForEvent('page')`.
- **Iframe:** `page.frameLocator('#id').getByRole(...)`, hoặc `locator.contentFrame()`.

*Ví dụ từ dự án này:* TC83 kiểm tra link `www.parasoft.com` mở tab mới. Trang ngoài được chặn bằng `context.route` (đăng ký trên context để áp dụng cả cho tab mới) và trả HTML giả, để test không phụ thuộc internet. ParaBank không có dialog hay iframe nên không có test cho hai phần này.

---

## 16. Chiến lược test

**80. Với một tính năng mới, bạn quyết định tự động hóa test nào trước?**
Xếp theo **rủi ro × tần suất sử dụng × độ ổn định**. Thứ tự ưu tiên:
1. Luồng chính có giá trị kinh doanh cao (đăng nhập, chuyển tiền thành công).
2. Lỗi đã từng xảy ra (regression).
3. Kiểm tra liên quan đến tiền hoặc bảo mật.
4. Các trường hợp biên có nhiều bộ dữ liệu (data-driven, chi phí thấp).

Kiểm tra trải nghiệm và giao diện để test thủ công hoặc test khám phá.

**81. Bảng mức độ bao phủ (coverage matrix) là gì?**
Là bảng tính năng × loại test (UI positive, UI negative, API, test lai), mỗi ô ghi ID test case. Nó cho thấy chỗ nào còn thiếu, những gì chưa tự động hóa và lý do. Dùng để trả lời câu hỏi "bộ test này đủ chưa?" bằng dữ liệu, thay vì bằng cảm giác.
*Ví dụ từ dự án này:* [test-strategy.md](test-strategy.md). Nhờ bảng này mới thấy Customer Lookup, Customer Care và Account Activity chưa có test, và khi bổ sung thì tìm thêm được bug TC94 (tin nhắn tiếng Việt làm server trả 400 và lộ stack trace).

**82. Bao nhiêu test là đủ?**
Không có con số. Đủ là khi các rủi ro quan trọng đều có test bao phủ, và bộ test chạy đủ nhanh để team thật sự chạy nó thường xuyên. 40 test ổn định có giá trị hơn 400 test chập chờn.

---

## 17. So sánh công cụ

**83. Playwright khác Selenium thế nào?**
| | Playwright | Selenium |
|---|---|---|
| Chờ đợi | Auto-wait và assertion tự thử lại có sẵn | Phải tự viết explicit wait |
| Giao tiếp với browser | Giao thức riêng nhanh, có browser context nhẹ | WebDriver |
| Công cụ có sẵn | Trace viewer, codegen, API testing, chạy song song, báo cáo | Cần thêm thư viện |

Selenium mạnh hơn ở hệ sinh thái lâu năm, hỗ trợ nhiều ngôn ngữ, Selenium Grid, trình duyệt cũ, và mobile qua Appium.

**84. Playwright khác Cypress thế nào?**
- Cypress chạy bên trong trình duyệt, debug trực quan, nhưng hạn chế với nhiều tab, nhiều domain, iframe, và chỉ hỗ trợ tốt nhóm trình duyệt Chromium và Firefox.
- Playwright chạy bên ngoài trình duyệt, hỗ trợ Chromium, Firefox, WebKit, nhiều tab và context, chạy song song miễn phí, có API testing tích hợp.

---

## 18. Câu hỏi hành vi

**85. Kể về một lần bạn tìm ra bug quan trọng.**
Dùng khung STAR.
*Ví dụ từ dự án này:* khi viết test biên cho ô Amount, chuyển `10.555` qua API thì sau đó GET tài khoản đó trả 500. Tức là một giao dịch có thể làm cả tài khoản không đọc được. Bug được tái hiện bằng 2 request và ghi lại kèm bằng chứng.

**86. Bạn làm gì khi dev nói "bug này không tái hiện được"?**
Cung cấp các bước tối thiểu, dữ liệu, môi trường, trace hoặc video, và response API. Đề nghị cùng tái hiện. Nếu bug chỉ xảy ra khi tải cao, đưa một đoạn script nhỏ chạy song song tái hiện được với tỉ lệ đo được (ví dụ "khoảng 50% với 4 request đồng thời").

**87. Bạn học một công cụ mới thế nào?**
*Ví dụ từ dự án này:* học Playwright theo lộ trình 3 tuần, làm trên một ứng dụng thật, tự gõ code, ghi nhật ký và câu hỏi phỏng vấn mỗi ngày, và tự review bằng cách cho test fail có chủ đích.

**88. Bạn xử lý thế nào khi deadline gấp mà bộ test chưa xong?**
Ưu tiên smoke test cho luồng rủi ro cao, ghi rõ những gì chưa bao phủ và rủi ro đi kèm, thống nhất với team về phạm vi. Không "làm xanh" bằng cách bỏ assertion hay thêm retry vô tội vạ.

---

## Câu chuyện flaky test (STAR)

**Situation (Tình huống):** Bộ test chuyển tiền dùng một fixture tạo 2 tài khoản mới qua API `services/bank/createAccount` trước mỗi test. Chạy riêng từng test thì luôn xanh, nhưng khi chạy cả file với `--repeat-each=5` thì thỉnh thoảng có một test đỏ với lỗi `create account thất bại: 400`.

**Task (Nhiệm vụ):** Tìm nguyên nhân thật và làm cho bộ test ổn định, nhưng không được che mất bug thật.

**Action (Hành động):**
1. **Đọc body của lỗi**, không chỉ xem status: "Could not create new account for customer … from account …".
2. **Loại trừ giả thuyết hết tiền:** gọi `createAccount` **tuần tự** 12 lần liên tiếp. Cả 12 lần đều 200, kể cả khi số dư nguồn đã âm. Vậy không phải do thiếu tiền.
3. **Thử song song:** gửi 4 request cùng lúc bằng `Promise.all`, lặp 5 vòng. Mỗi vòng có khoảng 2/4 request bị 400. Vậy lỗi chỉ xảy ra khi có request đồng thời.
4. **Khoanh vùng:** thử với 4 user khác nhau gọi song song thì vẫn bị khoảng 19/40 request lỗi. Vậy đây là race condition **toàn server** (rất có thể ở bộ sinh ID), không phải khóa theo từng tài khoản. Tách user riêng cho từng test không giải quyết được.
5. **Kiểm tra an toàn của retry:** đo số dư trước và sau. Các request 400 **không trừ tiền**, nên gọi lại không gây tác dụng phụ.
6. **Sửa:** trong `createAccount`, chỉ retry khi gặp **400**, tối đa 5 lần, thời gian chờ tăng dần (`100ms × lần thử`). Các mã lỗi khác vẫn ném lỗi ngay, kèm status.

**Result (Kết quả):**
- Thử 40 lần tạo tài khoản đồng thời: tất cả thành công sau nhiều nhất 2 lần gọi, và số tiền bị trừ đúng bằng 40 × 100.
- Chạy file chuyển tiền với `--repeat-each=10`: không còn lỗi 400 nào.
- Bug được ghi lại cho đội phát triển. Lời giải thích nằm ngay trong code.

**Bài học (nói thêm nếu được hỏi):**
- Retry chỉ hợp lý khi đã chứng minh được lỗi là tạm thời và không có tác dụng phụ.
- Lỗi này từng bị `test.fail()` của một test `@known-bug` che mất, vì khi đó bước tạo tài khoản nằm bên trong thân test. Từ đó mình luôn đặt bước chuẩn bị vào fixture, hoặc gọi `test.fail()` sau bước chuẩn bị.

---

## Live coding 20 phút

Chuẩn bị: ParaBank chạy ở `http://localhost:8080/parabank/`, repo đã cài xong. Tự bấm giờ 20 phút cho mỗi bài.

> Ba bài đầu đã có lời giải trong repo (TC57–TC58, TC49, TC63–TC65). Hãy tự viết vào một file nháp trước, rồi mới so sánh.

**Bài 1: Update Contact Info.** Đăng ký một user mới (dùng `testUser` hoặc `RegisterPage`). Vào Update Contact Info, đổi số điện thoại và thành phố, bấm Update. Kiểm tra thông báo thành công. Tải lại trang và kiểm tra giá trị mới vẫn còn. Viết thêm một test âm: bỏ trống First Name thì phải có thông báo lỗi.

**Bài 2: Find Transactions theo số tiền.** Chuẩn bị bằng API: tạo 2 tài khoản, chuyển 37 từ tài khoản A sang B. Trên giao diện: Find Transactions → Find by Amount = 37 với tài khoản A. Kiểm tra bảng kết quả có đúng một giao dịch 37, và kiểm tra lại bằng `GET accounts/{id}/transactions`.

**Bài 3: Test API thuần.** Viết `tests/api/accounts.spec.ts`: lấy danh sách tài khoản của một khách hàng, kiểm tra status 200, kiểm tra schema mỗi tài khoản (`id`, `customerId`, `type`, `balance`). Thêm một case tài khoản không tồn tại, và khẳng định đúng mã lỗi mà ParaBank thực sự trả về.

**Bài 4 (chưa có trong repo): Thanh toán hóa đơn qua API.** Gọi `POST services/bank/billpay?accountId=...&amount=...` với body JSON là thông tin người nhận (`name`, `address`, `phoneNumber`, `accountNumber`). Kiểm tra status, rồi kiểm tra số dư tài khoản giảm đúng bằng số tiền qua `GET accounts/{id}`.

**Bài 5 (chưa có trong repo): Account Activity lọc theo tháng hiện tại.** Chuẩn bị bằng API: tạo 2 tài khoản, chuyển 15. Mở trang chi tiết tài khoản nguồn, chọn Activity Period là tháng hiện tại (tính tên tháng bằng code, ví dụ `new Date().toLocaleString('en-US', { month: 'long' })`, không ghi cứng), Type = All, bấm Go. Kiểm tra có dòng "Funds Transfer Sent" 15. Gợi ý: chú ý múi giờ của server khi chạy gần nửa đêm cuối tháng.

**Tiêu chí tự chấm (mỗi mục 1 điểm, đạt từ 7/10):**
1. Chạy xanh ngay lần đầu, không dùng `waitForTimeout`.
2. Locator theo thứ tự ưu tiên, không có lỗi strict mode.
3. Assertion là web-first, có ít nhất một assertion tích cực trước assertion phủ định.
4. Dữ liệu tự sinh, chạy song song và chạy lặp được (`--repeat-each=3`).
5. Chuẩn bị bằng API khi có thể.
6. Page object không chứa `expect`.
7. Tên test có ID và mô tả rõ.
8. Đã thử làm test fail có chủ đích để chắc nó kiểm tra đúng.
9. Lint, typecheck, prettier sạch.
10. Vừa code vừa giải thích được mình đang làm gì và vì sao.

---

## Câu hỏi nên hỏi lại nhà tuyển dụng

1. Hiện team đang có bao nhiêu test tự động, ở những tầng nào (UI, API, unit), và chạy ở đâu trong pipeline?
2. Khi một test tự động fail trên CI, ai là người xử lý, và thường mất bao lâu để quyết định đó là bug hay lỗi của test?
3. Môi trường test và dữ liệu test được quản lý thế nào? Automation có được tạo dữ liệu qua API hoặc database không?
4. Tỉ lệ công việc giữa test thủ công và automation của vị trí này là bao nhiêu? Trong 3 tháng đầu, kỳ vọng lớn nhất của anh chị là gì?
5. Team gặp khó khăn lớn nhất gì với bộ automation hiện tại (flaky, chậm, khó bảo trì, thiếu độ bao phủ)?
