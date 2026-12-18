import { faker } from '@faker-js/faker';
import { test, expect } from '../../src/fixtures';
import { RequiredProfileField } from '../../src/pages/UpdateProfilePage';

/** Test sửa thông tin user → mỗi test đăng ký user riêng, không đụng vào user dùng chung. */
test.describe('Update Contact Info', () => {
  test.beforeEach(async ({ newCustomer, updateProfilePage }) => {
    expect(newCustomer.customerId).toMatch(/^\d+$/);
    await updateProfilePage.goto();
  });

  test('TC57 - Cập nhật địa chỉ và số điện thoại thành công', async ({
    updateProfilePage,
    newCustomer,
    customersApi,
  }) => {
    const city = faker.location.city();
    const phone = faker.string.numeric(10);

    await updateProfilePage.updateProfile({ city, phone });

    await expect(updateProfilePage.resultTitle).toBeVisible();
    const customer = await customersApi.getCustomer(newCustomer.customerId);
    expect(customer.address.city).toBe(city);
    expect(customer.phoneNumber).toBe(phone);

    // Mở lại trang: form phải hiện dữ liệu mới
    await updateProfilePage.goto();
    await expect(updateProfilePage.inputs.city).toHaveValue(city);
    await expect(updateProfilePage.inputs.phone).toHaveValue(phone);
  });

  test('TC58 - Xóa trắng các trường bắt buộc', async ({
    updateProfilePage,
    newCustomer,
    customersApi,
  }) => {
    const required: Record<RequiredProfileField, string> = {
      firstName: 'First name is required.',
      lastName: 'Last name is required.',
      street: 'Address is required.',
      city: 'City is required.',
      state: 'State is required.',
      zipCode: 'Zip Code is required.',
    };
    const fields = Object.keys(required) as RequiredProfileField[];

    await updateProfilePage.fillForm(Object.fromEntries(fields.map((field) => [field, ''])));
    await updateProfilePage.updateButton.click();

    for (const field of fields) {
      await expect(updateProfilePage.requiredErrors[field]).toHaveText(required[field]);
    }
    await expect(updateProfilePage.resultTitle).toBeHidden();
    expect((await customersApi.getCustomer(newCustomer.customerId)).firstName).toBe(
      newCustomer.firstName,
    );
  });
});
