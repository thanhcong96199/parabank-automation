import { Page } from '@playwright/test';

/**
 * Lớp gốc của mọi Page Object: giữ `page` và mở trang theo `path` (nối với baseURL).
 * Trang con chỉ cần khai báo `path` và các locator/hành động của riêng nó.
 */
export abstract class BasePage {
  protected abstract readonly path: string;

  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto(this.path);
  }
}
