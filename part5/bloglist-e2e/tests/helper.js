const { expect } = require('@playwright/test');

const logIn = async (page, username, password) => {
  await page.getByRole('link', { name: 'login' }).click();
  await page.getByRole('textbox', { name: 'username' }).fill(username);
  await page.getByRole('textbox', { name: 'password' }).fill(password);
  await page.getByRole('button', { name: 'log in' }).click();
};

const createBlog = async (page, title, author, url) => {
  await expect(page.getByRole('heading', { name: /^blogs$/ })).toBeVisible();
  await page.getByRole('link', { name: 'new blog' }).click();
  await page.getByRole('textbox', { name: 'title' }).fill(title);
  await page.getByRole('textbox', { name: 'author' }).fill(author);
  await page.getByRole('textbox', { name: 'url' }).fill(url);
  await page.getByRole('button', { name: 'create', exact: true }).click();
};

module.exports = { logIn, createBlog };
