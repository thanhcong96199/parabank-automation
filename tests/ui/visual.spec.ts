import { expect, test } from '@fixtures';

/*
 * Visual regression: so sánh ảnh chụp với ảnh chuẩn (baseline) trong thư mục *-snapshots.
 * - Ảnh chuẩn phụ thuộc trình duyệt + hệ điều hành (tên file có hậu tố -chromium-linux),
 *   nên chỉ chạy trên Chromium; ảnh được tạo trên Linux giống runner CI (ubuntu).
 * - Chỉ chụp vùng ít thay đổi (logo), che phần chữ vì font render khác nhau giữa các máy.
 * - Cập nhật ảnh chuẩn khi giao diện đổi có chủ đích: npx playwright test visual --update-snapshots
 */
test.describe('Visual', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Ảnh chuẩn chỉ được tạo cho Chromium');

  test('TC84 - Header (logo ParaBank) không thay đổi giao diện', async ({ page, loginPage }) => {
    await loginPage.goto();
    const header = page.locator('#topPanel');

    await expect(header).toHaveScreenshot('header.png', {
      mask: [header.locator('.caption')],
      animations: 'disabled',
      maxDiffPixelRatio: 0.01,
    });
  });
});
