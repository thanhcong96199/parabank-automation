import { Page } from '@playwright/test';
import { CustomersApi } from '../api/CustomersApi';
import { Customer } from '../api/schemas';
import { User } from '../data/UserFactory';
import { RegisterPage } from '../pages/RegisterPage';

/**
 * Đăng ký một user mới trên `page` (sau đó `page` đang đăng nhập bằng user này).
 *
 * Không dựa vào câu "Your account was created successfully": khi nhiều test chạy song song,
 * ParaBank đôi khi đăng ký thành công nhưng trả về NHẦM trang (ví dụ trang Apply for a Loan),
 * hoặc báo "This username already exists" do trùng khóa trong database.
 * Bằng chứng chắc chắn: menu trái chào đúng tên user + đăng nhập được qua API.
 * Nếu đăng ký thật sự thất bại thì thử lại với user mới (tối đa 3 lần).
 */
export async function registerNewUser(
  page: Page,
  customersApi: CustomersApi,
): Promise<{ user: User; customer: Customer }> {
  const registerPage = new RegisterPage(page);
  for (let attempt = 1; ; attempt++) {
    await registerPage.goto();
    const user = await registerPage.register();
    const welcome = page
      .locator('id=leftPanel')
      .getByText(`Welcome ${user.firstName} ${user.lastName}`);
    try {
      await welcome.waitFor({ timeout: 10_000 });
    } catch (error) {
      if (attempt === 3) throw error;
      continue;
    }
    const customer = await customersApi.login(user.username, user.password);
    return { user, customer };
  }
}
