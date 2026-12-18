import { devices } from '@playwright/test';
import { expect, test } from '@fixtures';

test.describe('Tab mới (popup)', () => {
  test('TC83 - Link www.parasoft.com ở footer mở trong tab mới', async ({ page, loginPage }) => {
    // Chặn trang ngoài và trả về trang giả: test không phụ thuộc internet / site bên thứ ba.
    // Route đăng ký trên context để áp dụng cho cả tab mới.
    await page.context().route('**://www.parasoft.com/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><head><title>Parasoft</title></head><body>stub</body></html>',
      }),
    );
    await loginPage.goto();

    // Đăng ký chờ popup TRƯỚC khi click, giống waitForResponse
    const popupPromise = page.waitForEvent('popup');
    await loginPage.parasoftLink.click();
    const popup = await popupPromise;

    await expect(popup).toHaveURL(/www\.parasoft\.com/);
    await expect(popup).toHaveTitle('Parasoft');
    // Tab gốc vẫn ở lại ParaBank
    await expect(page).toHaveURL(/index\.htm/);
    await popup.close();
  });
});

test.describe('Thiết bị di động (Pixel 5)', () => {
  // Lấy các thông số giả lập thiết bị; bỏ defaultBrowserType vì không được đổi trình duyệt
  // trong một describe — test vẫn chạy bằng trình duyệt của project
  const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } = devices['Pixel 5'];
  test.use({ viewport, userAgent, deviceScaleFactor, isMobile, hasTouch });

  // Pixel 5 là thiết bị Android/Chrome. Firefox không hỗ trợ isMobile; WebKit giả lập
  // Android trên trang không có <meta viewport> bị lệch toạ độ chạm (<html> chặn tap).
  // Skip ở cấp describe (chỉ dùng worker fixture browserName) → bỏ qua TRƯỚC khi tạo page.
  test.skip(
    ({ browserName }) => browserName !== 'chromium',
    'Giả lập Pixel 5 chỉ chạy trên Chromium',
  );

  test('TC85 - Đăng nhập bằng thao tác chạm trên màn hình điện thoại', async ({
    page,
    loginPage,
    accountsOverviewPage,
    testUser,
  }) => {
    await loginPage.goto();
    await loginPage.usernameInput.fill(testUser.username);
    await loginPage.passwordInput.fill(testUser.password);
    await loginPage.loginButton.tap();

    await expect(accountsOverviewPage.accountsOverviewHeading).toBeVisible();
    await expect(accountsOverviewPage.accountOverviewTable).toBeVisible();

    // Ghi nhận (không assert): ParaBank không có <meta name="viewport"> nên trình duyệt
    // dựng trang ở bề ngang desktop (980px) rồi thu nhỏ vào màn hình điện thoại → chưa responsive
    const { hasViewportMeta, layoutWidth } = await page.evaluate(() => ({
      hasViewportMeta: document.querySelector('meta[name="viewport"]') !== null,
      layoutWidth: window.innerWidth,
    }));
    test.info().annotations.push({
      type: 'responsive',
      description: `meta viewport: ${hasViewportMeta}; bề ngang layout ${layoutWidth}px trên màn hình ${viewport.width}px`,
    });
  });
});
