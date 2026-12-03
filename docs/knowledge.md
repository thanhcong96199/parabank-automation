Câu 1: Tại sao phải dùng await trong Playwright?
- Ghi nhớ: Quy tắc nhớ nhanh: cái gì làm hoặc kiểm tra trên trang thì phải await. Cái gì chỉ mô tả phần tử thì không cần.

- Nguyên nhân: Các API của Playwright là bất đồng bộ, vì code test và trình duyệt chạy ở hai tiến trình khác nhau. Mỗi thao tác trả về một Promise, await đảm bảo thao tác đó, kể cả phần auto-wait, hoàn thành xong mới chạy bước tiếp theo. Quên await thì các bước chạy lộn xộn, test có thể kết thúc trước khi thao tác xong. Nguy hiểm nhất là quên await ở expect, vì assertion có thể không được kiểm tra và test pass sai. Riêng việc tạo locator như page.locator() thì không cần await, vì nó lazy, chưa tương tác với trình duyệt. Để tránh quên, tôi bật rule ESLint no-floating-promises hoặc playwright/missing-playwright-await.

Câu 2: Bạn cấu trúc một test case như thế nào?"
Chia khối code theo mẫu Arrage - Act - Assert (AAA). 
Ở phần test logout chia thành 3 khối: chuẩn bị (đăng nhập), hành động (logout), kiểm tra (các dòng expect)