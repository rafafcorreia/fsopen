import { expect, test, vi } from 'vitest';
import Blog from './Blog';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

describe('<Blog />', () => {
  const blog = {
    title: 'a test blog',
    author: 'John Doe',
    likes: 7,
    url: 'https://test-blog.test',
    user: {
      id: '123',
      name: 'test user',
    },
  };

  const user = {
    id: '123',
    name: 'test user',
  };

  test('displays only title and author by default', () => {
    render(<Blog blog={blog} user={user} />);

    const element = screen.getByRole('listitem');
    expect.soft(element).toHaveTextContent('a test blog');
    expect.soft(element).toHaveTextContent('John Doe');
    expect.soft(element).not.toHaveTextContent(/Likes: 7/);
    expect.soft(element).not.toHaveTextContent('https://test-blog.test');
  });

  test('url and likes are displayed when the show button is clicked', async () => {
    render(<Blog blog={blog} user={user} />);
    const u = userEvent.setup();

    const element = screen.getByRole('listitem');
    const button = screen.getByRole('button', { name: 'show' });
    await u.click(button);
    expect.soft(element).toHaveTextContent('a test blog');
    expect.soft(element).toHaveTextContent('John Doe');
    expect.soft(element).toHaveTextContent(/Likes: 7/);
    expect.soft(element).toHaveTextContent('https://test-blog.test');
  });

  test('url and likes are hidden when the hide button is clicked', async () => {
    render(<Blog blog={blog} user={user} />);
    const u = userEvent.setup();

    const element = screen.getByRole('listitem');
    const showButton = screen.getByRole('button', { name: 'show' });
    await u.click(showButton);
    const hideButton = screen.getByRole('button', { name: 'hide' });
    await u.click(hideButton);
    expect.soft(element).toHaveTextContent('a test blog');
    expect.soft(element).toHaveTextContent('John Doe');
    expect.soft(element).not.toHaveTextContent(/Likes: 7/);
    expect.soft(element).not.toHaveTextContent('https://test-blog.test');
  });

  test('event handler is called twice if like button is clicked twice', async () => {
    const mockedHandler = vi.fn();
    render(<Blog blog={blog} user={user} updateBlog={mockedHandler} />);
    const u = userEvent.setup();

    const showButton = screen.getByRole('button', { name: 'show' });
    await u.click(showButton);
    const likeButton = screen.getByRole('button', { name: 'like' });
    await u.click(likeButton);
    await u.click(likeButton);

    expect.soft(mockedHandler).toHaveBeenCalledTimes(2);
  });
});
