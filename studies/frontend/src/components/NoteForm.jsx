import { useState } from 'react';

const NoteForm = ({ addNote }) => {
  const [newNote, setNewNote] = useState('');

  const handleNoteChange = (event) => {
    setNewNote(event.target.value);
  };

  const handleNewNoteSubmit = (event) => {
    event.preventDefault();
    addNote({ content: newNote, important: true }).then(() => {
      setNewNote('');
    });
  };

  return (
    <>
      <h2>Create a new note</h2>
      <form onSubmit={handleNewNoteSubmit}>
        <input
          value={newNote}
          onChange={handleNoteChange}
          placeholder="content..."
        />
        <button type="submit">Save</button>
      </form>
    </>
  );
};

export default NoteForm;
