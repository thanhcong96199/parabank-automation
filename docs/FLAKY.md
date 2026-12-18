# Nhật ký xử lý flaky test

Mỗi mục ghi theo thứ tự: **triệu chứng → cách điều tra → nguyên nhân gốc → cách sửa → cách kiểm chứng**.
ParaBank chạy trên HSQLDB và không chịu được nhiều request ghi dữ liệu cùng lúc. Phần lớn lỗi dưới đây
chỉ xuất hiện khi bộ test chạy song song (6 worker trên máy 12 nhân).

Công cụ dùng để điều tra:

- `--repeat-each=N`: chạy lặp để đo tần suất lỗi.
- `--output=<thư mục riêng>`: giữ lại bằng chứng của từng lần chạy, tránh bị lần sau ghi đè.
- `error-context.md`, ảnh chụp, video và trace (`npx playwright show-trace`) của test fail.
- `docker logs parabank`: xem exception thật ở phía server.
- Spec tạm gửi request song song (`Promise.all`) để tái hiện lỗi một cách có chủ đích.

---

## 1. `createAccount` thỉnh thoảng trả 400

- **Triệu chứng:** fixture tạo tài khoản fail với `Create account thất bại: 400`, khoảng 1/16 lần chạy.
- **Điều tra:**
  - Gửi 4 request tạo tài khoản cùng lúc: khoảng 50% bị 400, kể cả khi dùng 4 user khác nhau.
  - Gửi tuần tự 12 lần: không lỗi lần nào, kể cả khi số dư đã âm.
- **Nguyên nhân gốc:** log server có
  `unique constraint or index violation ; SYS_PK_... table: ACCOUNT`. Hai request lấy trùng một mã
  tài khoản mới. ParaBank bắt lỗi đó và trả 400 "Could not create new account".
- **Cách sửa:** `ApiClient.postWithRetry` gọi lại tối đa 5 lần **chỉ khi gặp 400**, mỗi lần chờ lâu hơn.
- **Kiểm chứng:**
  - 40 lượt gọi song song kèm gọi lại: tất cả thành công sau nhiều nhất 2 lần gọi.
  - Tổng tiền bị trừ đúng bằng 100 × số tài khoản tạo được. Lệnh bị 400 không trừ tiền, nên gọi lại an toàn.

## 2. `transfer` trả 400 "Could not find account number …" cho tài khoản vừa tạo

- **Triệu chứng:** khoảng 1/140 lần chạy test. Tài khoản chắc chắn tồn tại (GET ngay sau đó vẫn thấy).
- **Điều tra:** chạy lặp không tái hiện được, nên mình chuyển sang đọc log server.
- **Nguyên nhân gốc:** `transaction rollback: serialization failure`. HSQLDB hủy giao dịch khi có xung đột,
  và ParaBank báo nhầm thành "không tìm thấy tài khoản".
- **Cách sửa:** `transfer` cũng đi qua `postWithRetry`. Giao dịch đã rollback nên không có tiền nào bị chuyển.
- **Kiểm chứng:** TC77 chạy lặp 16 lần. Các lệnh bị từ chối không cộng tiền vào tài khoản đích.

## 3. TC46 làm hỏng mọi test chạy sau nó

- **Triệu chứng:**
  - Lần lặp thứ hai của bộ test hỏng hàng loạt, cả các test Bill Pay chỉ kiểm tra trường bắt buộc.
  - Lỗi là timeout ở `fill()` hoặc khi chờ dropdown.
- **Điều tra:**
  - Ảnh chụp cho thấy trang "Error! An internal error has occurred".
  - Log server có `ArithmeticException: Rounding necessary`.
- **Nguyên nhân gốc:**
  - TC46 chuyển `10.555` bằng user **dùng chung**. Tài khoản có số dư 3 chữ số thập phân.
  - Sau đó mọi trang liệt kê tài khoản của user này đều lỗi, nên mọi test dùng chung user hỏng theo.
- **Cách sửa:** TC46 chạy với user riêng (`newCustomer`). Bài học: test có thể làm hỏng dữ liệu thì phải được cô lập.
- **Kiểm chứng:** chạy 5 spec lặp 3 lần được 121/121.

## 4. Đăng ký báo "This username already exists" với username ngẫu nhiên

- **Triệu chứng:** TC40 hoặc fixture đăng ký thỉnh thoảng fail. Username được sinh ngẫu nhiên nên chắc chắn chưa tồn tại.
- **Điều tra:** ảnh chụp lúc fail cho thấy chính câu "This username already exists".
- **Nguyên nhân gốc:**
  - Đăng ký cũng tạo tài khoản, nên gặp lỗi trùng khóa giống mục 1.
  - ParaBank đổi mọi lỗi khi ghi database thành câu báo "trùng username".
- **Cách sửa:**
  - **Với fixture:** `registerNewUser` thử lại với user mới, tối đa 3 lần.
  - **Với TC40:** đây là thao tác đang được test nên không thể tự gọi lại bên trong test. Thay vào đó, `retries: 1`
    cho phép chạy lại cả test, và báo cáo vẫn đánh dấu test là **flaky** nên không bị che.

## 5. Đăng ký thành công nhưng server trả về nhầm trang

- **Triệu chứng:** fixture `newCustomer` không thấy "Your account was created successfully".
- **Điều tra:** ảnh chụp cho thấy user **đã** đăng nhập ("Welcome Oma Hills"), nhưng nội dung lại là trang
  **Apply for a Loan**, tức là trang mà một test khác đang mở cùng lúc.
- **Nguyên nhân gốc:** ParaBank dựng nhầm trang khi chịu tải song song.
- **Cách sửa:** `registerNewUser` lấy bằng chứng thành công khác, không phụ thuộc trang:
  - menu trái chào đúng tên user;
  - đăng nhập được qua API.

## 6. Fixture chạy sau `beforeEach` và chuyển trang đi chỗ khác

- **Triệu chứng:** test Bill Pay timeout ở `fill()`, dù `beforeEach` đã mở trang Bill Pay.
- **Nguyên nhân gốc:**
  - Fixture chỉ khai báo trong tham số của test được khởi tạo **sau** khi `beforeEach` chạy xong.
  - Khi đó fixture `freshAccountId` mở trang Open Account, làm trang Bill Pay biến mất.
- **Cách sửa:**
  - Khai báo fixture ngay trong tham số của `beforeEach`, để nó chạy xong trước khi hook mở trang.
  - Về sau, fixture tạo tài khoản chuyển hẳn sang API nên không đụng tới trang nữa.

## 7. Test `@known-bug` "pass" vì sai lý do

- **Triệu chứng:** TC07 và TC10 vẫn xanh, dù bước chuẩn bị dữ liệu đã hỏng (lỗi 400, lỗi đọc JSON).
- **Nguyên nhân gốc:** `test.fail()` chấp nhận **mọi** lỗi xảy ra sau khi nó được gọi.
- **Cách sửa:**
  - Gọi `test.fail()` **sau** bước chuẩn bị. Lỗi của fixture vẫn báo đỏ, vì fixture chạy trước thân test.
  - Định kỳ tạm bỏ `test.fail()` để xác nhận test fail đúng dòng kiểm tra bug.

## 8. TC77 (lost update) không ổn định

- **Triệu chứng:** 2/10 lần chạy có lệnh chuyển tiền song song không trả 200, nên test fail ở bước kiểm tra trạng thái.
- **Cách sửa:** đếm số lệnh thành công `n`, rồi kiểm tra tài khoản nguồn còn `100 − n` và tài khoản đích có `100 + n`.
- **Kiểm chứng:** chạy lặp 15 lần đều đúng kỳ vọng.

## 9. TC34 (Request Loan) timeout khi điền form

- **Triệu chứng:** khoảng 1/15 lượt chạy cả bộ, TC34 timeout ở `fill()` ô Loan Amount (trước đó ghi nhầm là
  "khoản vay không được duyệt").
- **Điều tra:** ảnh chụp lần fail cho thấy user đã đăng nhập, nhưng mở `requestloan.htm` lại nhận về trang
  **Transfer Funds**. Cùng lỗi dựng nhầm trang của mục 5, lần này xảy ra ở bước mở trang.
- **Cách sửa:** `BasePage.gotoAndVerify()` mở trang rồi chờ tiêu đề đặc trưng ("Apply for a Loan"); nếu không
  thấy thì mở lại, tối đa 3 lần. Đây là bước chuẩn bị nên được phép tự gọi lại; thao tác gửi khoản vay thì không.
- **Kiểm chứng:** sau khi sửa, chạy cả bộ tương đương 5 lượt với `--retries=0` (3 lượt liên tiếp + 1 lượt
  `--repeat-each 2`): TC34 không fail lần nào. Trước đó, với retry bật, TC34 là ca flaky duy nhất trong 3 lượt.

## Còn mở

- **TC40 (Đăng ký thành công):** 1 lần fail trong khoảng 5 lượt chạy cả bộ không retry. Cùng lỗi của mục 4: đây là
  thao tác đang được test nên không tự gọi lại; `retries: 1` chạy lại và báo cáo đánh dấu flaky.
- **TC05 (Open New Account qua UI):** thỉnh thoảng cần chạy lại 1 lần. Mở tài khoản trên giao diện gọi chính
  endpoint `createAccount` của mục 1, nhưng đây là thao tác đang được test nên không tự gọi lại trong test.
