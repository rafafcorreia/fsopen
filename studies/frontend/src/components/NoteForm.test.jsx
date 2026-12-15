import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NoteForm from './NoteForm';
import { MemoryRouter } from 'react-router-dom';

test('<NoteForm /> calls onSubmit with entered input', async () => {
  const addNote = vi.fn().mockResolvedValue(undefined);
  const user = userEvent.setup();

  render(
    <MemoryRouter>
      <NoteForm addNote={addNote} />
    </MemoryRouter>,
  );

  const input = screen.getByPlaceholderText('content...');
  const sendButton = screen.getByText('Save');

  await user.type(input, 'testing a form...');
  await user.click(sendButton);

  expect(addNote.mock.calls).toHaveLength(1);
  expect(addNote.mock.calls[0][0].content).toBe('testing a form...');
});
