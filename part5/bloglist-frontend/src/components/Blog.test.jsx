import { expect } from 'vitest';
import Blog from './Blog';
import { render, screen } from '@testing-library/react';

describe('<Blog />', () => {
  const blog = {
    title: 'a test blog',
    author: 'John Doe',
    likes: 0,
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
    expect.soft(element).not.toHaveTextContent(/Likes: 0/);
    expect.soft(element).not.toHaveTextContent('https://test-blog.test');
  });
});
