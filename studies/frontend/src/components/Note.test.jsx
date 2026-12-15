import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Note from './Note';

test('renders content', () => {
  const notes = [
    {
      content: 'Component testing is done with react-testing-library',
      important: true,
    },
  ];

  render(<Note notes={notes} />);

  const element = screen.getByText(
    'Component testing is done with react-testing-library',
  );
  expect(element).toBeDefined();
});

test('clicking the button calls event handler once', async () => {
  const notes = [
    {
      content: 'Component testing is done with react-testing-library',
      important: true,
    },
  ];

  const mockHandler = vi.fn();

  render(<Note notes={notes} toggleImportance={mockHandler} />);

  const user = userEvent.setup();
  const button = screen.getByText('make not important');
  await user.click(button);

  expect(mockHandler.mock.calls).toHaveLength(1);
});
