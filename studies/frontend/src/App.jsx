import { useEffect, useState } from 'react';
import notesService from './services/notes';
import Footer from './components/Footer';
import NoteForm from './components/NoteForm';
import { Routes, Route, Link, useMatch } from 'react-router-dom';
import NoteList from './components/NoteList';
import Home from './components/Home';
import Note from './components/Note';
import Notification from './components/Notification';
import { Container, AppBar, Toolbar, Button } from '@mui/material';

const App = () => {
  const [notes, setNotes] = useState([]);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    (async () => {
      const initialNotes = await notesService.getAll();
      setNotes(initialNotes);
    })();
  }, []);

  const addNote = async (newNote) => {
    try {
      const savedNote = await notesService.create(newNote);
      setNotes((currentNotes) => currentNotes.concat(savedNote));
      setNotification({
        text: `Note '${savedNote.content}' added!`,
        type: 'success',
      });
      setTimeout(() => {
        setNotification(null);
      }, 5_000);
    } catch (error) {
      if (error.status === 401) {
        setNotification({
          text: 'Invalid session. Please log in again before proceeding',
          type: 'error',
        });
        setTimeout(() => {
          setNotification(null);
        }, 5_000);
        return;
      }

      setNotification({
        text: 'Something gone wrong. Please try again in a few moments',
        type: 'error',
      });
      setTimeout(() => {
        setNotification(null);
      }, 5_000);
    }
  };

  const toggleImportance = async (id) => {
    try {
      const note = notes.find((n) => n.id === id);
      const changedNote = { ...note, important: !note.important };
      const updatedNote = await notesService.update(changedNote);
      setNotes((notes) =>
        notes.map((note) => (note.id === id ? updatedNote : note)),
      );
    } catch (error) {
      console.log(error);
      if (error.status === 404) {
        setNotification({
          text: `Note '${note.content}' was already removed from server`,
          type: 'error',
        });
        setTimeout(() => {
          setNotification(null);
        }, 5_000);
        return;
      }
      setNotification({
        text: 'Something gone wrong. Please try again in a few moments',
        type: 'error',
      });
      setTimeout(() => {
        setNotification(null);
      }, 5_000);
      // setNotes(notes.filter((note) => note.id !== id));
    }
  };

  const deleteNote = async (id) => {
    await notesService.remove(id);
    setNotes((current) => current.filter((n) => n.id !== id));
  };

  const match = useMatch('/notes/:id');
  const note = match ? notes.find((n) => n.id === match.params.id) : null;

  const style = { '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' } };

  return (
    <Container>
      <AppBar position="static">
        <Toolbar>
          <Button color="inherit" component={Link} to="/" sx={style}>
            home
          </Button>
          <Button color="inherit" component={Link} to="/notes" sx={style}>
            notes
          </Button>
          <Button color="inherit" component={Link} to="/create" sx={style}>
            new note
          </Button>
        </Toolbar>
      </AppBar>
      <Notification notification={notification} />
      <Routes>
        <Route
          path="/notes/:id"
          element={
            <Note
              note={note}
              toggleImportance={toggleImportance}
              deleteNote={deleteNote}
            />
          }
        />
        <Route
          path="/notes"
          element={<NoteList notes={notes} setNotification={setNotification} />}
        />
        <Route path="/create" element={<NoteForm addNote={addNote} />} />
        <Route path="/" element={<Home />} />
      </Routes>
      <Footer />
    </Container>
  );
};

export default App;
