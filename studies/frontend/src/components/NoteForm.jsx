import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const NoteForm = ({ addNote }) => {
  const [newNote, setNewNote] = useState('');
  const navigate = useNavigate();

  const handleNoteChange = (event) => {
    setNewNote(event.target.value);
  };

  const handleNewNoteSubmit = async (event) => {
    event.preventDefault();
    await addNote({ content: newNote, important: true });
    navigate('/notes');
    setNewNote('');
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
