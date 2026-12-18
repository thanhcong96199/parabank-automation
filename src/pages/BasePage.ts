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
}
