Câu 1: Tại sao phải dùng await trong Playwright?
- Ghi nhớ: Quy tắc nhớ nhanh: cái gì làm hoặc kiểm tra trên trang thì phải await. Cái gì chỉ mô tả phần tử thì không cần.

- Nguyên nhân: Các API của Playwright là bất đồng bộ, vì code test và trình duyệt chạy ở hai tiến trình khác nhau. Mỗi thao tác trả về một Promise, await đảm bảo thao tác đó, kể cả phần auto-wait, hoàn thành xong mới chạy bước tiếp theo. Quên await thì các bước chạy lộn xộn, test có thể kết thúc trước khi thao tác xong. Nguy hiểm nhất là quên await ở expect, vì assertion có thể không được kiểm tra và test pass sai. Riêng việc tạo locator như page.locator() thì không cần await, vì nó lazy, chưa tương tác với trình duyệt. Để tránh quên, tôi bật rule ESLint no-floating-promises hoặc playwright/missing-playwright-await.

Câu 2: Bạn cấu trúc một test case như thế nào?"
Chia khối code theo mẫu Arrage - Act - Assert (AAA).
Ở phần test logout chia thành 3 khối: chuẩn bị (đăng nhập), hành động (logout), kiểm tra (các dòng expect)

Câu 3: Test phải độc lập với nhau nghĩa là gì? Vì sao quan trọng khi chạy song song?
Test độc lập nghĩa là mỗi test tự chuẩn bị dữ liệu và trạng thái nó cần, chạy được một mình, theo thứ tự bất kỳ, và không ảnh hưởng test khác.

Điều này quan trọng vì khi chạy song song, Playwright chia test cho nhiều worker, nên thứ tự chạy không được đảm bảo. Nếu test B cần kết quả của test A, B có thể chạy trước và fail. Nếu hai test dùng chung dữ liệu, chúng sẽ đè lên nhau và gây ra flaky test: chạy riêng thì pass, chạy cùng thì lúc pass lúc fail, rất khó debug.

Ví dụ trong dự án của tôi: test đăng ký dùng username 'test_' + Date.now(). Chạy riêng thì pass, nhưng khi 6 worker chạy cùng lúc, hai test có thể lấy cùng một mili-giây, sinh ra cùng username và bị báo "already exists". Tôi sửa bằng cách ghép thêm chuỗi ngẫu nhiên để mỗi test có dữ liệu riêng.

Để giữ test độc lập, tôi: (1) cho mỗi test tự tạo dữ liệu riêng, unique; (2) đưa phần chuẩn bị vào beforeEach hoặc fixture, không dựa vào test khác; (3) không dùng biến dùng chung có thể bị thay đổi giữa các test; (4) dùng --repeat-each để phát hiện flaky sớm.


** Lần sau gặp câu hỏi dạng này, bạn có thể trả lời theo khung Định nghĩa → Vì sao quan trọng → Ví dụ thật → Cách làm.

**Câu 4: Tag, annotation
- Tag
Tình huống	Chạy gì	Lệnh trong dự án của bạn
Dev vừa deploy, cần biết hệ thống có "sống" không	Chỉ vài luồng quan trọng nhất, khoảng 2 phút	npm run test:smoke -> câu lệnh này sẽ chỉ chạy test có tag là smoke thôi, còn nếu npm run test thì sẽ chạy hết tất các testcase
Kiểm tra trước release	Tất cả, trừ bug đã biết	npm run test:stable
Chạy CI mỗi khi push code	Không muốn CI đỏ vì bug cũ chưa sửa	test:stable

- Annotation: để người đọc report hiểu test
Annotation không nằm trong tên test và không lọc được bằng --grep. Nó hiện trong HTML report, ngay dưới tên test. Bạn mở thử bằng npm run report rồi bấm vào TC41 hoặc TC43 để xem.

**Câu 5: test.fail, test.fixme, test.only, test.skip
- test fail: test fail chạy test đầy đủ, mọi bước và mọi expect đều được thực thi. Playwright chỉ đảo ngược kết quả: test fail thì báo xanh, test pass thì báo đỏ.
- test fixme là test này đang hỏng, có người cần sửa nó. Ví dụ test bị flaky hoặc chưa viết xong. và test này sẽ không được chạy.
- test.only là để debug khi đang viết hoặc sửa một test. Nếu quên không xóa .only rồi commit thì CI sẽ chỉ chạy đúng 1 test và báo xanh còn các test khác hoàn toàn không chạy
- test.skip('tên', ...): là luôn luôn bỏ qua ở mọi môi trường và mọi trình duyệt. Thường dùng khi:

+ tính năng tạm thời bị gỡ khỏi sản phẩm, nhưng sẽ quay lại,
+ test viết sẵn cho tính năng chưa được làm xong.

- test.skip(điều_kiện, 'lý do'): Điểm mạnh của cách này: điều kiện được kiểm tra lúc chạy. Cùng một test vẫn chạy bình thường ở nơi phù hợp và chỉ bị bỏ qua ở nơi không phù hợp. Nếu dùng test.skip('tên') thì test bị tắt ở mọi nơi, mất luôn phần kiểm tra trên Chrome dù trên Chrome test vẫn chạy được.

** Để chạy câu lệnh trên những trình duyệt riêng và tag thì apply câu lệnh sau:

npx playwright test --list | tail -1                   # Total: 22 tests in 3 files
npm run test:stable -- --list | tail -1                # Total: 20 tests in 3 files
npx playwright test --project=webkit --list | tail -1  # Total: 4 tests in 3 files

- npm run test:stable => chạy những test case không có tag là @known-bug

Câu 6: Page Object không nên chứa dữ liệu mặc định.?
- Page Object biết cách thao tác trên trang, còn test data quyết định điền gì

Câu 7: Có nên đặt assertion trong Page Object không?
- assertion là những bước so sánh kết quả thực tế trên trang web với kết quả mong đợi
- Không nên đặt assertion trong Page Object bởi vì khi mở file test lên là thấy test đang kiểm tra cái gì, chứ không phải vào class mới biết.
- Tiếp nữa là, nếu đặt assertion trong PO thì rất khó tái sử dụng ví dụ như hàm LoginPage.login được dùng ở cả TC01, lẫn TC02-TC04. Nếu đặt expect(heading Accounts Overview).toBeVisible() trong login() thì TC02-TC04 sẽ fail. Nên hàm loginPage trong Page Object chỉ viết thao tác sao thôi còn test tự kiểm tra.

Câu 8: lợi ích của việc đưa dữ liệu ra JSON là gì, khi để trong file .ts vẫn chạy tốt? Người nào trong team được hưởng lợi? Đồng thời, bạn mất gì khi chuyển sang JSON?

 *Điểm bất lợi của JSON:
- JSON không có comment, nên không ghi chú được lý do chọn giá trị (ví dụ "username này cố tình không tồn tại").
- Hướng giải quyết hay gặp: JSON giữ phần cố định, code bổ sung phần động lúc chạy. Ví dụ JSON ghi "username": "RANDOM", rồi code thay bằng giá trị ngẫu nhiên.

Lợi ích của JSON:
- Người không viết code cũng sửa được. Manual tester hoặc BA thêm một case mới bằng cách thêm một khối {...} vào file, không cần biết TypeScript và không sợ làm hỏng code test.
- Công cụ khác đọc được. Dữ liệu có thể xuất từ Excel hay công cụ quản lý test case, hoặc dùng chung với Postman. JSON không phụ thuộc ngôn ngữ lập trình.
- Dễ thay theo môi trường. Ví dụ login-invalid.staging.json và login-invalid.uat.json.

=> Người hưởng lợi là người trong team QA: manual tester và BA, những người hiểu nghiệp vụ nhưng không viết code automation.

Câu 9: Bạn quản lý test data thế nào khi chạy trên nhiều môi trường (dev, staging, UAT)?

Mỗi môi trường có database riêng, nên dữ liệu ở dev chưa chắc tồn tại ở staging. Test viết cứng dữ liệu sẽ xanh ở môi trường này, đỏ ở môi trường khác.

Tôi chia test data làm 3 loại. (1) Cấu hình theo môi trường như URL, tài khoản admin: đặt trong biến môi trường, file .env cho máy cá nhân và secrets cho CI; không commit giá trị thật, chỉ commit .env.example. (2) Dữ liệu cần unique như user mới: sinh lúc chạy bằng factory dùng faker, ghép timestamp và chuỗi random để không trùng khi chạy song song. (3) Dữ liệu cố định cho các case giống nhau như các case đăng nhập sai: để trong JSON, chạy data-driven, và manual tester cũng thêm case được.

Nguyên tắc chung: test tự tạo dữ liệu nó cần, không dựa vào dữ liệu có sẵn. Trong dự án ParaBank, test đăng ký thành công tự tạo user mới mỗi lần chạy, nên chạy được trên cả Docker local lẫn server công cộng.

Câu 10: async/await là gì? Vì sao mọi thao tác Playwright đều phải await?
Trong JavaScript, những việc tốn thời gian như gọi mạng hay điều khiển trình duyệt được xử lý bất đồng bộ. Hàm không trả kết quả ngay, mà trả về một Promise, tức là một lời hứa sẽ có kết quả sau. Hàm được khai báo async thì luôn trả về Promise. Từ khóa await dừng hàm tại dòng đó cho tới khi Promise hoàn thành, rồi mới chạy dòng tiếp theo. Nhờ vậy code bất đồng bộ đọc từ trên xuống dưới giống như code đồng bộ.

Playwright cần await vì code test và trình duyệt chạy ở hai tiến trình khác nhau. Mỗi lệnh click, fill, goto thực chất là một yêu cầu gửi sang trình duyệt, và trình duyệt cần thời gian để làm. Vì thế mọi thao tác đều trả về Promise, kể cả expect(...).toBeVisible(), vì assertion này phải chờ và thử lại trên trình duyệt.

Nếu quên await, lệnh được gửi đi nhưng test không chờ nó xong mà chạy luôn dòng tiếp theo. Có hai hậu quả. Thứ nhất, thao tác chạy lộn xộn: ví dụ bấm nút Log In khi chưa điền xong mật khẩu. Thứ hai, test có thể kết thúc trước khi thao tác xong. Playwright đóng trình duyệt, và ta gặp lỗi Target page, context or browser has been closed. Tệ nhất là khi quên await trước expect: assertion không bao giờ được kiểm tra, nên test xanh dù ứng dụng sai.

Lỗi này rất dễ mắc và khó nhìn ra bằng mắt, nên trong dự án ParaBank tôi bật hai ESLint rule là @typescript-eslint/no-floating-promises và playwright/missing-playwright-await. Thiếu await ở đâu là editor báo đỏ ngay khi đang gõ code, không phải đợi tới lúc test chạy sai mới phát hiện.
Câu 11: Vì sao không nên dùng waitForTimeout?
waitForTimeout bắt test chờ một khoảng thời gian cố định, bất kể trang đã sẵn sàng hay chưa. Điều này gây ra hai vấn đề ngược nhau.

Nếu đặt thời gian quá dài, test chờ thừa. Nhân lên hàng trăm test thì CI chậm đi đáng kể.

Nếu đặt quá ngắn, test chạy được khi server nhanh, nhưng fail khi server chậm, dù ứng dụng không có lỗi. Đó là flaky test, loại lỗi khó debug nhất vì chạy lại thì có lúc pass.

Một con số cố định không thể vừa nhanh vừa an toàn. Vì vậy tôi chờ theo điều kiện chứ không chờ theo thời gian. Playwright có auto-waiting: trước khi click hay fill, nó tự chờ phần tử hiển thị và sẵn sàng. Các assertion như toBeVisible, toHaveText tự thử lại cho đến khi đúng hoặc hết timeout, nên điều kiện đúng là chạy tiếp ngay. Khi cần chờ chuyển trang hoặc chờ API, tôi dùng waitForURL hoặc waitForResponse.

Trong dự án ParaBank, tôi bật ESLint rule no-wait-for-timeout để chặn lệnh này ngay từ lúc viết code. Toàn bộ test không có dòng chờ cứng nào nhưng vẫn ổn định khi chạy song song trên 3 trình duyệt.
Câu 12: CSS selector và XPath khác nhau thế nào?
Cả hai đều là cách chọn phần tử trên DOM.

CSS selector ngắn gọn, dễ đọc, ví dụ input[name="username"]. Hạn chế của nó là không đi ngược lên phần tử cha và không tìm được phần tử theo nội dung chữ.

XPath mạnh hơn: đi lên cha bằng .., tìm theo chữ bằng //button[text()="Log In"], tìm phần tử anh em bằng following-sibling. Đổi lại, nó dài và khó đọc hơn.

Điểm quan trọng là cả hai đều dễ vỡ nếu viết dựa vào cấu trúc HTML, ví dụ div > div > ul > li. Chỉ cần dev thêm một thẻ bọc ngoài là locator hỏng.

Vì vậy trong Playwright, tôi ưu tiên getByRole, getByLabel, getByText, vì chúng bám theo cách người dùng nhìn thấy trang chứ không bám cấu trúc HTML. Tôi chỉ dùng CSS khi phần tử không có role hay label rõ ràng, ví dụ các ô input của ParaBank dùng thuộc tính name. XPath tôi hầu như không cần: tìm theo chữ thì đã có getByText hoặc filter({ hasText }), còn đi từ vùng cha xuống con thì dùng chuỗi locator, ví dụ page.locator('#leftPanel').getByRole('link') để lấy các link trong menu trái.

Câu 13: Fixture khác beforeEach ở điểm nào?
beforeEach và fixture đều dùng để chuẩn bị cho test, nhưng fixture có 5 ưu điểm.

Chỉ tạo khi cần: test nào khai báo thì mới tạo. beforeEach chạy cho mọi test trong khối, kể cả test không dùng đến.
Setup và teardown nằm cùng một chỗ: phần trước use() là setup, phần sau là teardown. Với beforeEach, phải viết riêng afterEach và chia sẻ dữ liệu qua biến let bên ngoài.
Dùng lại giữa nhiều file: định nghĩa một lần, mọi spec đều import được. beforeEach chỉ có tác dụng trong file hoặc describe chứa nó.
Ghép được với nhau, có kiểu rõ ràng: fixture này có thể dùng fixture khác, ví dụ loginPage dùng page, và TypeScript biết kiểu của từng fixture.
Có scope: fixture có thể chạy một lần cho mỗi worker (scope: 'worker') thay vì cho mỗi test. Dùng cho những việc tốn thời gian như tạo tài khoản.
Trong dự án ParaBank, tôi chuyển các Page Object sang fixture, nhờ vậy 3 file spec bỏ được đoạn let + new XxxPage(page) lặp lại.

Câu 14: Mọi test dùng loggedInPage đều chung một JSESSIONID. Chuyện gì xảy ra nếu một test trong số đó bấm Log Out trong lúc các test khác đang chạy song song?

- Logout làm server hủy phiên JSESSIONID đó. Vì vậy không chỉ các test chạy sau, mà cả các test đang chạy song song cũng fail. Test nào fail lại tùy vào thời điểm, nên đây là loại flaky khó debug nhất.

Rút ra quy tắc: test nào thay đổi phiên hoặc dữ liệu của user thì không dùng chung storageState. Ví dụ: logout, đổi mật khẩu, và cả chuyển tiền, cập nhật thông tin

Câu 15: So thời gian TC44 trước và sau khi chuyển sang loggedInPage.
-Có thêm một ý nên nói khi phỏng vấn: setup vẫn đăng ký 1 lần cho mỗi lần chạy, nhưng chi phí đó được chia đều cho mọi test dùng loggedInPage. Có 1 test thì chưa lời mấy. Có 200 test thì tiết kiệm được khoảng 200 lần đăng ký và đăng nhập.
