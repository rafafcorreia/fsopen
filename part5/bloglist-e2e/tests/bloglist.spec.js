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

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await helper.logIn(page, 'superuser', 'Supersecret123#');
    });

    test('a new blog can be created', async ({ page }) => {
      await page.getByRole('button', { name: 'create new blog' }).click();
      await expect(
        page.getByRole('heading', { name: 'create new' }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: 'cancel' })).toBeVisible();
      await page.getByRole('textbox', { name: 'title' }).fill('Lorem Ipsum');
      await page.getByRole('textbox', { name: 'author' }).fill('John Doe');
      await page
        .getByRole('textbox', { name: 'url' })
        .fill('https://www.lorem-ipsum.test');
      await page.getByRole('button', { name: 'create', exact: true }).click();
      await expect(
        page
          .getByRole('paragraph')
          .filter({ hasText: 'Blog created successfully!' }),
      ).toBeVisible();
      const blogList = page.getByRole('listitem');
      await expect(blogList).toHaveCount(1);
      const savedBlog = blogList.filter({ hasText: 'Lorem Ipsum John Doe' });
      await expect(savedBlog).toBeVisible();
      await expect(
        savedBlog.getByRole('button', { name: 'show' }),
      ).toBeVisible();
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
          .getByRole('listitem')
          .filter({ hasText: 'Test Blog' })
          .filter({ hasText: 'Test Author' });

        await expect(blog).toBeVisible();

        await blog.getByRole('button', { name: 'show' }).click();
        await expect
          .soft(blog.getByText('https://www.test-blog.test'))
          .toBeVisible();
        await expect(blog.getByText(/^Likes: 0\b/)).toBeVisible();
        await blog.getByRole('button', { name: 'like' }).click();
        await expect(blog.getByText(/^Likes: 1\b/)).toBeVisible();
      });

      test('can delete a blog', async ({ page }) => {
        const blogList = page.getByRole('listitem');
        const blog = blogList
          .filter({ hasText: 'A second blog' })
          .filter({ hasText: 'Bar' });

        await expect(blog).toBeVisible();

        await blog.getByRole('button', { name: 'show' }).click();

        page.once('dialog', (dialog) => dialog.accept());
        await blog.getByRole('button', { name: 'remove', exact: true }).click();
        await expect(
          page.getByRole('paragraph').filter({
            hasText: /^Blog "A second blog" removed successfully!$/,
          }),
        ).toBeVisible();
        await expect(blog).not.toBeVisible();

        await expect(blogList).toHaveCount(2);
      });

      test('blogs are sorted by likes in descending order', async ({
        page,
      }) => {
        const blogList = page.getByRole('listitem');
        const blogA = blogList
          .filter({ hasText: 'Test Blog' })
          .filter({ hasText: 'Test Author' });
        const blogB = blogList
          .filter({ hasText: 'A second blog' })
          .filter({ hasText: 'Bar' });
        const blogC = blogList
          .filter({ hasText: 'A third one' })
          .filter({ hasText: 'Test Author' });

        await blogC.getByRole('button', { name: 'show' }).click();
        await blogC.getByRole('button', { name: 'like' }).click();
        await expect(blogC.getByText(/^Likes: 1\b/)).toBeVisible();
        await blogC.getByRole('button', { name: 'like' }).click();
        await expect(blogC.getByText(/^Likes: 2\b/)).toBeVisible();

        await blogA.getByRole('button', { name: 'show' }).click();
        await blogA.getByRole('button', { name: 'like' }).click();
        await expect(blogA.getByText(/^Likes: 1\b/)).toBeVisible();

        await expect(blogList).toHaveText([
          /^A third one Test Author/,
          /^Test Blog Test Author/,
          /^A second blog Bar/,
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
            page
              .getByRole('paragraph')
              .filter({ hasText: /^Foo User logged in/ }),
          ).toBeVisible();
        });

        test('cannot see the delete button', async ({ page }) => {
          const blogList = page.getByRole('listitem');
          const blog = blogList
            .filter({ hasText: 'Test Blog' })
            .filter({ hasText: 'Test Author' });

          await expect(blog).toBeVisible();
          await blog.getByRole('button', { name: 'show' }).click();
          await expect
            .soft(blog.getByText('https://www.test-blog.test'))
            .toBeVisible();
          await expect(
            blog.getByRole('button', { name: 'remove', exact: true }),
          ).not.toBeVisible();
        });
      });
    });
  });
});
