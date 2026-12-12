const { test, describe, expect, beforeEach } = require('@playwright/test');
const helper = require('./helper');

describe('Note app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset');
    await request.post('/api/users', {
      data: {
        username: 'randomusername',
        name: 'John Smith',
        password: 'supersecret',
      },
    });

    await page.goto('/');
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
    await helper.loginWith(page, 'randomusername', 'supersecret');
    await expect(page.getByText('John Smith logged in')).toBeVisible();
  });

  test('login fails with wrong password', async ({ page }) => {
    await helper.loginWith(page, 'randomusername', 'wrong');
    await expect(page.locator('.error')).toBeVisible();
    await expect(page.locator('.error')).toHaveText(/^wrong credentials$/);

    await Promise.allSettled([
      expect
        .soft(page.getByRole('textbox', { name: 'username' }))
        .toHaveValue('randomusername'),
      expect
        .soft(page.getByRole('textbox', { name: 'password' }))
        .toHaveValue('wrong'),
      expect.soft(page.getByRole('button', { name: 'login' })).toBeVisible(),
      expect
        .soft(page.getByRole('button', { name: 'new note' }))
        .not.toBeVisible(),
      expect.soft(page.getByText('logged in')).not.toBeVisible(),
    ]);
  });

  describe('when logged in', () => {
    beforeEach(async ({ page }) => {
      await helper.loginWith(page, 'randomusername', 'supersecret');
    });

    test('a new note can be created', async ({ page }) => {
      await helper.createNote(page, 'a new test note');
      await expect(
        page.getByRole('listitem').filter({ hasText: /a new test note/ }),
      ).toBeVisible();
    });

    describe('and several notes exists', () => {
      beforeEach(async ({ page }) => {
        await helper.createNote(page, 'first note');
        await helper.createNote(page, 'second note');
        await helper.createNote(page, 'third note');
      });

      test('one of those can be made nonimportant', async ({ page }) => {
        const secondNote = page
          .getByRole('listitem')
          .filter({ hasText: 'second note' });
        await secondNote
          .getByRole('button', { name: /make not important/ })
          .click();
        await expect(
          secondNote.getByRole('button', { name: /make important/ }),
        ).toBeVisible();
      });
    });
  });
});
