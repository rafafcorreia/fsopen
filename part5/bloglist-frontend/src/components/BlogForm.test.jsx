import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import BlogForm from './BlogForm';
import { MemoryRouter } from 'react-router-dom';

describe('<BlogForm />', () => {
  test('create blog with valid input', async () => {
    const expectedTitle = 'Lorem Ipsum';
    const expectedAuthor = 'John Doe';
    const expectedUrl = 'https://www.test-url.test';

    const mockedHandler = vi.fn().mockResolvedValue(true);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <BlogForm createBlog={mockedHandler} />
      </MemoryRouter>,
    );

    const titleInput = screen.getByRole('textbox', { name: /title/ });
    const authorInput = screen.getByRole('textbox', { name: /author/ });
    const urlInput = screen.getByRole('textbox', { name: /url/ });
    const submitButton = screen.getByRole('button', { name: 'create' });

    await user.type(titleInput, expectedTitle);
    await user.type(authorInput, expectedAuthor);
    await user.type(urlInput, expectedUrl);
    await user.click(submitButton);

    expect.soft(mockedHandler).toHaveBeenCalledTimes(1);
    expect.soft(mockedHandler).toHaveBeenCalledWith({
      title: expectedTitle,
      author: expectedAuthor,
      url: expectedUrl,
    });
  });
});
