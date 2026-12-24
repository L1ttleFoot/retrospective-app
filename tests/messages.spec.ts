import { test, expect } from '@playwright/test';

test.describe('message actions', () => {

  test.beforeEach(async ({ request, page }) => {

    await page.goto('/');

    const token = await page.evaluate(() => {
      const auth = JSON.parse(localStorage.getItem('auth-storage') || '{}');
      return auth.state?.userData?.token;
    });

    if (token) {
      const response = await request.delete('http://localhost:8080/api/messages/test/cleanup', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      expect(response.ok()).toBeTruthy();
    }
  });

  test('message actions', async ({ browser }) => {

    const adminContext = await browser.newContext();
    const adminPage = await adminContext.newPage();

    const guestContext = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const guestPage = await guestContext.newPage();

    await adminPage.goto(`/?id=${process.env.TEST_BOARD_ID}`);

    await expect(adminPage).toHaveTitle(/Retrospective App/);

    await expect(adminPage.getByText('52')).toBeVisible();

    await adminPage.getByRole('button', { name: 'Добавить сообщение' }).first().click();

    const textarea = adminPage.getByRole('textbox', { name: 'Текст нового сообщения' });

    await textarea.fill('Мое новое сообщение');

    await textarea.press('Enter');

    const message = adminPage.getByText('Мое новое сообщение')

    await expect(message).toBeVisible();

    await guestPage.goto(`/?id=${process.env.TEST_BOARD_ID}`);

    const guestMessage = guestPage.getByText('Мое новое сообщение')

    await expect(guestMessage).toBeVisible();

    const messageItem = adminPage
      .getByText('Мое новое сообщение', { exact: true })
      .locator('..')
      .locator('..');

    const deleteButton = messageItem.getByRole('button', { name: 'Удалить сообщение' });

    await expect(deleteButton).toBeVisible();

    await deleteButton.click();

    await expect(message).not.toBeVisible();

    await expect(guestMessage).not.toBeVisible();
  });
})

