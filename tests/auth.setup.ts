import { expect, test as setup } from '@playwright/test';

setup('authenticate', async ({ page }) => {
  await page.goto('/login');

  await page.fill('#login', process.env.TEST_USER_LOGIN!);
  await page.fill('#password', process.env.TEST_USER_PASSWORD!);

  const loginResponse = page.waitForResponse(response => 
    response.url().includes('/api/auth') && response.status() === 200
  );

  await page.getByRole('button', {name: 'Войти', exact: true}).click();
  await loginResponse;

  await page.waitForURL('**/'); 

  await page.getByRole('button', { name: /Меню пользователя/ }).click();
  await expect(page.getByRole('button', { name: 'Выйти' })).toBeVisible();

  await page.context().storageState({ path: 'auth.json' });
});
