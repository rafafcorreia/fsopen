import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField, Button } from '@mui/material';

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
        <TextField
          label="note content"
          value={newNote}
          onChange={handleNoteChange}
        />
        <div>
          <Button type="submit" variant="contained" style={{ marginTop: 10 }}>
            save
          </Button>
        </div>
      </form>
    </>
  );
};

export default NoteForm;
