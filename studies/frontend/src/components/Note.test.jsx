import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Note from './Note';
import { MemoryRouter } from 'react-router-dom';

test('renders content', () => {
  const note = {
    id: '1234567890abcdef12345678',
    content: 'Component testing is done with react-testing-library',
    important: true,
  };

  render(
    <MemoryRouter>
      <Note note={note} />
    </MemoryRouter>,
  );

  const element = screen.getByText(
    'Component testing is done with react-testing-library',
  );
  expect(element).toBeDefined();
});

test('clicking the button calls event handler once', async () => {
  const note = {
    id: '1234567890abcdef12345678',
    content: 'Component testing is done with react-testing-library',
    important: true,
  };

  const mockHandler = vi.fn();

  render(
    <MemoryRouter>
      <Note note={note} toggleImportance={mockHandler} />
    </MemoryRouter>,
  );

  const user = userEvent.setup();
  const button = screen.getByText('make not important');
  await user.click(button);

  expect(mockHandler.mock.calls).toHaveLength(1);
});
