import { Locator, Page } from '@playwright/test';

/**
 * Lớp gốc của mọi Page Object: giữ `page` và mở trang theo `path` (nối với baseURL).
 * Trang con chỉ cần khai báo `path` và các locator/hành động của riêng nó.
 */
export abstract class BasePage {
  protected abstract readonly path: string;
  /** Link ở footer (có trên mọi trang), mở trang Parasoft trong tab mới (target="_blank"). */
  readonly parasoftLink: Locator;

  constructor(readonly page: Page) {
    this.parasoftLink = page.getByRole('link', { name: 'www.parasoft.com' });
  }

  async goto() {
    await this.page.goto(this.path);
  }

  /**
   * Mở trang rồi xác nhận đúng trang bằng `marker`. Khi chịu tải song song, ParaBank đôi khi dựng
   * nhầm sang trang khác (docs/FLAKY.md mục 5 và 9) → mở lại, tối đa `attempts` lần.
   * Chỉ dùng cho bước mở trang (chuẩn bị), không dùng để che lỗi của thao tác đang được test.
   */
  protected async gotoAndVerify(marker: Locator, attempts = 3) {
    for (let attempt = 1; ; attempt++) {
      await this.page.goto(this.path);
      try {
        await marker.waitFor({ state: 'visible', timeout: 5_000 });
        return;
      } catch (error) {
        if (attempt >= attempts) throw error;
      }
    }
  }
}
