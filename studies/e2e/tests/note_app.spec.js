const { test, describe, expect, beforeEach } = require('@playwright/test');

describe('Note app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3001/api/testing/reset');
    await request.post('http://localhost:3001/api/users', {
      data: {
        username: 'randomusername',
        name: 'John Smith',
        password: 'supersecret',
      },
    });

    await page.goto('http://localhost:5173');
  });

  test('front page can be opened', async ({ page }) => {
    const locator = page.getByText('Notes');
    await expect(locator).toBeVisible();
    await expect(
      page.getByText(
        'Note app, Department of Computer Science, University of Helsinki 2025',
      ),
    ).toBeVisible();
  });

  test('user can log in', async ({ page }) => {
    await page.getByRole('button', { name: 'log in' }).click();
    await page.getByLabel('username').fill('randomusername');
    await page.getByLabel('password').fill('supersecret');
    await page.getByRole('button', { name: 'login' }).click();
    await expect(page.getByText('John Smith logged in')).toBeVisible();
  });

  describe('when logged in', () => {
    beforeEach(async ({ page }) => {
      await page.getByRole('button', { name: 'log in' }).click();
      await page.getByLabel('username').fill('randomusername');
      await page.getByLabel('password').fill('supersecret');
      await page.getByRole('button', { name: 'login' }).click();
    });

    test('a new note can be created', async ({ page }) => {
      await page.getByRole('button', { name: 'new note' }).click();
      await expect
        .soft(page.getByRole('heading', { name: 'Create a new note' }))
        .toBeVisible();
      await page
        .getByRole('textbox', { name: 'content' })
        .fill('a new test note');
      await page.getByRole('button', { name: 'Save' }).click();
      await expect(
        page.getByRole('listitem').filter({ hasText: /a new test note/ }),
      ).toBeVisible();
    });
  });
});
