import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';
import prettier from 'eslint-config-prettier';

export default defineConfig([
  globalIgnores([
    'node_modules/',
    'test-results/',
    'playwright-report/',
    'blob-report/',
    'playwright/',
    'allure-results/',
    'allure-report/',
  ]),

  // Quy tắc chung cho JavaScript
  js.configs.recommended,

  // Quy tắc TypeScript có dùng thông tin kiểu (type) -> bắt được Promise bị bỏ quên
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Gọi hàm async mà không await -> lỗi
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },

  // Quy tắc riêng cho test Playwright
  {
    files: ['tests/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      'playwright/missing-playwright-await': 'error', // quên await trước expect/thao tác
      'playwright/valid-expect': 'error', // expect(...) không có hàm kiểm tra
      'playwright/no-focused-test': 'error', // quên xóa test.only
      'playwright/no-wait-for-timeout': 'error', // cấm waitForTimeout (chờ cứng)
      'playwright/no-skipped-test': ['warn', { allowConditional: true }], // nhắc khi có test.skip vô điều kiện
      'playwright/prefer-web-first-assertions': 'error',
    },
  },

  // Tắt các quy tắc định dạng trùng với Prettier (luôn đặt cuối)
  prettier,
]);
