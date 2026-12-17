const { test, describe, beforeEach, expect } = require('@playwright/test');
const helper = require('./helper');

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset', { failOnStatusCode: true });
    await request.post('/api/users', {
      data: {
        username: 'superuser',
        name: 'Admin',
        password: 'Supersecret123#',
      },
      failOnStatusCode: true,
    });
    await page.goto('/');
  });

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      const loginLink = page.getByRole('link', { name: 'login' });
      await loginLink.click();

      await expect(page).toHaveURL(/\/login$/);
      const loginHeading = page.getByRole('heading', {
        name: 'log in to application',
      });
      const usernameInput = page.getByRole('textbox', { name: 'username' });
      const passwordInput = page.getByRole('textbox', { name: 'password' });
      const loginButton = page.getByRole('button', { name: 'log in' });

      await expect(loginHeading).toBeVisible();
      await usernameInput.fill('superuser');
      await passwordInput.fill('Supersecret123#');
      await loginButton.click();

      await expect
        .soft(
          page
            .getByRole('alert')
            .filter({ hasText: 'Logged in successfully!' }),
        )
        .toBeVisible();

      await expect(page).toHaveURL(/\/$/);
      await Promise.all([
        expect.soft(loginLink).not.toBeVisible(),
        expect.soft(loginHeading).not.toBeVisible(),
        expect.soft(usernameInput).not.toBeVisible(),
        expect.soft(passwordInput).not.toBeVisible(),
        expect.soft(loginButton).not.toBeVisible(),
        expect.soft(page.getByRole('heading', { name: 'blogs' })).toBeVisible(),
        expect.soft(page.getByRole('button', { name: 'logout' })).toBeVisible(),
        expect.soft(page.getByRole('link', { name: 'new blog' })).toBeVisible(),
      ]);
    });

    test('fails with wrong credentials', async ({ page }) => {
      const loginLink = page.getByRole('link', { name: 'login' });
      await loginLink.click();

      await expect(page).toHaveURL(/\/login$/);
      const loginHeading = page.getByRole('heading', {
        name: 'log in to application',
      });
      const usernameInput = page.getByRole('textbox', { name: 'username' });
      const passwordInput = page.getByRole('textbox', { name: 'password' });
      const loginButton = page.getByRole('button', { name: 'log in' });

      await expect(loginHeading).toBeVisible();
      await usernameInput.fill('superuser');
      await passwordInput.fill('wrongpassword');
      await loginButton.click();

      await expect
        .soft(
          page
            .getByRole('alert')
            .filter({ hasText: 'Wrong username or password' }),
        )
        .toBeVisible();

      await Promise.all([
        expect.soft(page).toHaveURL(/\/login$/),
        expect.soft(loginLink).toBeVisible(),
        expect.soft(loginHeading).toBeVisible(),
        expect.soft(usernameInput).toBeVisible(),
        expect.soft(passwordInput).toBeVisible(),
        expect.soft(loginButton).toBeVisible(),
        expect.soft(usernameInput).toHaveValue('superuser'),
        expect.soft(passwordInput).toHaveValue('wrongpassword'),
      ]);
    });
  });

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await helper.logIn(page, 'superuser', 'Supersecret123#');
    });

    test('a new blog can be created', async ({ page }) => {
      await page.getByRole('link', { name: 'new blog' }).click();
      await expect(page).toHaveURL(/\/create$/);
      await expect(
        page.getByRole('heading', { name: 'create new' }),
      ).toBeVisible();
      await page.getByRole('textbox', { name: 'title' }).fill('Lorem Ipsum');
      await page.getByRole('textbox', { name: 'author' }).fill('John Doe');
      await page
        .getByRole('textbox', { name: 'url' })
        .fill('https://www.lorem-ipsum.test');
      await page.getByRole('button', { name: 'create', exact: true }).click();
      await expect(
        page
          .getByRole('alert')
          .filter({ hasText: 'Blog created successfully!' }),
      ).toBeVisible();

      await expect(page).toHaveURL(/\/$/);

      const blogList = page.getByRole('listitem');
      await expect(blogList).toHaveCount(1);
      const savedBlog = blogList.filter({
        hasText: /^Lorem Ipsum by John Doe$/,
      });
      await expect(savedBlog).toBeVisible();
    });

    describe('and with blogs stored already', () => {
      beforeEach(async ({ page }) => {
        await helper.createBlog(
          page,
          'Test Blog',
          'Test Author',
          'https://www.test-blog.test',
        );

        await helper.createBlog(
          page,
          'A second blog',
          'Bar',
          'https://www.second-blog.test',
        );

        await helper.createBlog(
          page,
          'A third one',
          'Test Author',
          'https://www.third-blog.test',
        );
      });

      test('can like a blog', async ({ page }) => {
        const blog = page
          .getByRole('link')
          .filter({ hasText: /^Test Blog by Test Author$/ });

        await expect(blog).toBeVisible();
        await blog.click();

        await expect(page).toHaveURL(/\/blogs\/\w+$/);
        await expect(page.getByRole('heading', { level: 2 })).toHaveText(
          /^Test Blog$/,
        );
        await expect(page.getByRole('heading', { level: 3 })).toHaveText(
          /^by Test Author$/,
        );
        await expect(page.getByText(/^0 likes$/)).toBeVisible();
        await page.getByRole('button', { name: 'like' }).click();
        await expect(page.getByText(/^1 likes$/)).toBeVisible();
      });

      test('can delete a blog', async ({ page }) => {
        const blogList = page.getByRole('listitem');
        const blog = blogList.getByRole('link', {
          name: /^A second blog by Bar$/,
        });

        await expect(blog).toBeVisible();
        await blog.click();
        await expect(page).toHaveURL(/\/blogs\/\w+$/);

        page.once('dialog', (dialog) => dialog.accept());
        await page.getByRole('button', { name: 'delete', exact: true }).click();
        await expect(
          page.getByRole('alert').filter({
            hasText: /^Blog "A second blog" removed successfully!$/,
          }),
        ).toBeVisible();

        await expect(page).toHaveURL(/\/$/);
        await expect(blog).not.toBeVisible();
        await expect(blogList).toHaveCount(2);
      });

      test('blogs are sorted by likes in descending order', async ({
        page,
      }) => {
        const blogList = page.getByRole('listitem');
        const blogA = blogList.filter({
          hasText: /^Test Blog by Test Author$/,
        });
        const blogC = blogList.filter({
          hasText: /^A third one by Test Author$/,
        });

        await blogC.getByRole('link').click();
        await page.getByRole('button', { name: 'like' }).click();
        await expect(page.getByText(/^1 likes$/)).toBeVisible();
        await page.getByRole('button', { name: 'like' }).click();
        await expect(page.getByText(/^2 likes$/)).toBeVisible();
        await page.getByRole('link', { name: 'blogs' }).click();

        await blogA.getByRole('link').click();
        await page.getByRole('button', { name: 'like' }).click();
        await expect(page.getByText(/^1 likes$/)).toBeVisible();
        await page.getByRole('link', { name: 'blogs' }).click();

        await expect(blogList).toHaveText([
          /^A third one by Test Author$/,
          /^Test Blog by Test Author$/,
          /^A second blog by Bar$/,
        ]);
      });

      describe('when logged in as another user', () => {
        beforeEach(async ({ page, request }) => {
          await request.post('/api/users', {
            data: {
              username: 'foo',
              name: 'Foo User',
              password: 'Supersecret234#',
            },
            failOnStatusCode: true,
          });

          await page.getByRole('button', { name: 'logout' }).click();
          await helper.logIn(page, 'foo', 'Supersecret234#');
          await expect(
            page.getByRole('button', { name: 'logout' }),
          ).toBeVisible();
          await expect(page).toHaveURL(/\/$/);
        });

        test('cannot see the delete button', async ({ page }) => {
          const blogList = page.getByRole('listitem');
          const blog = blogList.filter({
            hasText: /^Test Blog by Test Author$/,
          });

          await expect(blog).toBeVisible();
          await blog.getByRole('link').click();

          await expect(
            page.getByRole('heading', { name: /^Test Blog$/ }),
          ).toBeVisible();
          await expect(
            page.getByRole('heading', { name: /^by Test Author$/ }),
          ).toBeVisible();
          await expect(
            page.getByRole('button', { name: 'delete', exact: true }),
          ).not.toBeVisible();
        });
      });
    });
  });
});
