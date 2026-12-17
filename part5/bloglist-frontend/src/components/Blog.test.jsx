import Blog from './Blog';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

describe('<Blog />', () => {
  const blog = {
    title: 'a test blog',
    author: 'John Doe',
    likes: 7,
    url: 'https://www.test-blog.test',
    user: {
      id: '123',
      name: 'test user',
    },
  };

  const user = {
    id: '123',
    name: 'test user',
  };

  // eslint-disable-next-line
  test("all content and interactions are displayed when authenticated as the blog's user", () => {
    render(
      <MemoryRouter>
        <Blog blog={blog} user={user} />
      </MemoryRouter>,
    );

    expect
      .soft(screen.getByRole('heading', { name: /^a test blog$/ }))
      .toBeVisible();
    expect
      .soft(screen.getByRole('heading', { name: /^by John Doe$/ }))
      .toBeVisible();
    expect
      .soft(screen.getByRole('link'))
      .toHaveTextContent(/^https:\/\/www.test-blog.test$/);
    expect
      .soft(screen.getByRole('link'))
      .toHaveAttribute('href', 'https://www.test-blog.test');
    expect.soft(screen.getByText(/^7 likes$/)).toBeVisible();
    expect.soft(screen.getByRole('button', { name: 'like' })).toBeVisible();
    expect.soft(screen.getByRole('button', { name: 'like' })).toBeEnabled();
    expect.soft(screen.getByText(/^Added by test user$/)).toBeVisible();
    expect.soft(screen.getByRole('button', { name: 'delete' })).toBeVisible();
    expect.soft(screen.getByRole('button', { name: 'delete' })).toBeEnabled();
  });

  // eslint-disable-next-line
  test("delete button is not displayed when not authenticated as the blog's user", () => {
    const user = {
      id: '124',
      name: 'another test user',
    };

    render(
      <MemoryRouter>
        <Blog blog={blog} user={user} />
      </MemoryRouter>,
    );

    expect
      .soft(screen.getByRole('heading', { name: /^a test blog$/ }))
      .toBeVisible();
    expect
      .soft(screen.getByRole('heading', { name: /^by John Doe$/ }))
      .toBeVisible();
    expect
      .soft(screen.getByRole('link'))
      .toHaveTextContent(/^https:\/\/www.test-blog.test$/);
    expect
      .soft(screen.getByRole('link'))
      .toHaveAttribute('href', 'https://www.test-blog.test');
    expect.soft(screen.getByText(/^7 likes$/)).toBeVisible();
    expect.soft(screen.getByRole('button', { name: 'like' })).toBeVisible();
    expect.soft(screen.getByRole('button', { name: 'like' })).toBeEnabled();
    expect.soft(screen.getByText(/^Added by test user$/)).toBeVisible();
    expect.soft(screen.queryByRole('button', { name: 'delete' })).toBe(null);
  });

  test('like and delete buttons are not displayed when not authenticated', () => {
    render(
      <MemoryRouter>
        <Blog blog={blog} user={null} />
      </MemoryRouter>,
    );

    expect
      .soft(screen.getByRole('heading', { name: /^a test blog$/ }))
      .toBeVisible();
    expect
      .soft(screen.getByRole('heading', { name: /^by John Doe$/ }))
      .toBeVisible();
    expect
      .soft(screen.getByRole('link'))
      .toHaveTextContent(/^https:\/\/www.test-blog.test$/);
    expect
      .soft(screen.getByRole('link'))
      .toHaveAttribute('href', 'https://www.test-blog.test');
    expect.soft(screen.getByText(/^7 likes$/)).toBeVisible();
    expect.soft(screen.getByText(/^Added by test user$/)).toBeVisible();
    expect.soft(screen.queryByRole('button', { name: 'like' })).toBe(null);
    expect.soft(screen.queryByRole('button', { name: 'delete' })).toBe(null);
  });

  test('event handler is called twice if like button is clicked twice', async () => {
    const mockedHandler = vi.fn();
    render(
      <MemoryRouter>
        <Blog blog={blog} user={user} updateBlog={mockedHandler} />
      </MemoryRouter>,
    );
    const u = userEvent.setup();

    const likeButton = screen.getByRole('button', { name: 'like' });
    await u.click(likeButton);
    await u.click(likeButton);

    expect.soft(mockedHandler).toHaveBeenCalledTimes(2);
  });
});
