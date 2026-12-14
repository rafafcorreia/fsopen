const { test, describe, beforeEach, expect } = require('@playwright/test');

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset');
    await request.post('/api/users', {
      data: {
        username: 'superuser',
        name: 'Admin',
        password: 'Supersecret123#',
      },
    });
    await page.goto('/');
  });

  test('login form is shown', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'log in to application' }),
    ).toBeVisible();

    await Promise.all([
      expect
        .soft(page.getByRole('textbox', { name: 'username' }))
        .toBeVisible(),
      expect
        .soft(page.getByRole('textbox', { name: 'password' }))
        .toBeVisible(),
      expect.soft(page.getByRole('button', { name: 'log in' })).toBeVisible(),
    ]);
  });

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      const usernameInput = page.getByRole('textbox', { name: 'username' });
      const passwordInput = page.getByRole('textbox', { name: 'password' });
      const loginButton = page.getByRole('button', { name: 'log in' });

      await usernameInput.fill('superuser');
      await passwordInput.fill('Supersecret123#');
      await loginButton.click();

      await expect
        .soft(
          page
            .getByRole('paragraph')
            .filter({ hasText: 'Logged in successfully!' }),
        )
        .toBeVisible();

      await Promise.all([
        expect
          .soft(page.getByRole('heading', { name: 'log in to application' }))
          .not.toBeVisible(),
        expect.soft(usernameInput).not.toBeVisible(),
        expect.soft(passwordInput).not.toBeVisible(),
        expect.soft(loginButton).not.toBeVisible(),
        expect.soft(page.getByRole('heading', { name: 'blogs' })).toBeVisible(),
        expect
          .soft(
            page.getByRole('paragraph').filter({ hasText: /Admin logged in/ }),
          )
          .toBeVisible(),
        expect.soft(page.getByRole('button', { name: 'logout' })).toBeVisible(),
        expect
          .soft(page.getByRole('button', { name: 'create new blog' }))
          .toBeVisible(),
      ]);
    });

    test('fails with wrong credentials', async ({ page }) => {
      const usernameInput = page.getByRole('textbox', { name: 'username' });
      const passwordInput = page.getByRole('textbox', { name: 'password' });
      const loginButton = page.getByRole('button', { name: 'log in' });

      await usernameInput.fill('superuser');
      await passwordInput.fill('wrongpassword');
      await loginButton.click();

      await expect
        .soft(
          page
            .getByRole('paragraph')
            .filter({ hasText: 'Wrong username or password' }),
        )
        .toBeVisible();

      await Promise.all([
        expect
          .soft(page.getByRole('heading', { name: 'log in to application' }))
          .toBeVisible(),
        expect.soft(usernameInput).toBeVisible(),
        expect.soft(passwordInput).toBeVisible(),
        expect.soft(loginButton).toBeVisible(),
        expect.soft(usernameInput).toHaveValue('superuser'),
        expect.soft(passwordInput).toHaveValue('wrongpassword'),
      ]);
    });
  });
});
