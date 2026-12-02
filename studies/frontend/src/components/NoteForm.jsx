import notesService from '../services/notes';
import { useState } from 'react';

const NoteForm = ({ onCreateNote }) => {
  const [newNote, setNewNote] = useState('a new note...');

  const handleNoteChange = (event) => {
    setNewNote(event.target.value);
  };

  const addNote = (event) => {
    event.preventDefault();
    const noteObject = { content: newNote, important: Math.random() < 0.5 };

    notesService.create(noteObject).then((newNote) => {
      onCreateNote(newNote);
      setNewNote('');
    });
  };

  return (
    <form onSubmit={addNote}>
      <input value={newNote} onChange={handleNoteChange} />
      <button type="submit">Save</button>
    </form>
  );
};

export default NoteForm;
