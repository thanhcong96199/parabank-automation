import { faker } from '@faker-js/faker';
import { expect, test } from '@fixtures';
import { ContactMessage } from '@pages/CustomerCarePage';

test.describe('Customer Care', () => {
  test.beforeEach(async ({ customerCarePage }) => {
    await customerCarePage.goto();
  });

  test('TC89 - Gửi yêu cầu hỗ trợ đủ thông tin thì hiện lời cảm ơn', async ({
    customerCarePage,
  }) => {
    const contact: ContactMessage = {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.string.numeric(10),
      message: 'I need help with my account.',
    };

    await customerCarePage.send(contact);

    await expect(customerCarePage.thankYouMessage).toHaveText(`Thank you ${contact.name}`);
    await expect(customerCarePage.confirmationMessage).toBeVisible();
  });

  test('TC90 - Để trống toàn bộ thì báo lỗi bắt buộc ở từng trường', async ({
    customerCarePage,
  }) => {
    await customerCarePage.send({});

    const expected: Record<keyof ContactMessage, string> = {
      name: 'Name is required.',
      email: 'Email is required.',
      phone: 'Phone is required.',
      message: 'Message is required.',
    };
    for (const [field, message] of Object.entries(expected) as [keyof ContactMessage, string][]) {
      await expect(customerCarePage.requiredErrors[field]).toHaveText(message);
    }
    await expect(customerCarePage.confirmationMessage).toBeHidden();
  });

  test(
    'TC94 - Gửi tin nhắn có ký tự tiếng Việt',
    {
      tag: '@known-bug',
      annotation: {
        type: 'bug',
        description:
          'Tin nhắn có ký tự Unicode (tiếng Việt) → HTTP 400 "Character decoding failed", lộ stack trace Java',
      },
    },
    async ({ customerCarePage }) => {
      test.fail();
      await customerCarePage.send({
        name: 'Nguyen Van A',
        email: 'a@example.com',
        phone: '0123456789',
        message: 'Tôi cần hỗ trợ về tài khoản.',
      });

      await expect(customerCarePage.confirmationMessage).toBeVisible();
    },
  );
});
