import { useEffect, useState } from 'react';
import notesService from './services/notes';
import Footer from './components/Footer';
import NoteForm from './components/NoteForm';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import NoteList from './components/NoteList';
import Home from './components/Home';
import Note from './components/Note';
import Notification from './components/Notification';

const App = () => {
  const [notes, setNotes] = useState([]);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    (async () => {
      const initialNotes = await notesService.getAll();
      setNotes(initialNotes);
    })();
  }, []);

  const addNote = async (newNote) => {
    const savedNote = await notesService.create(newNote);
    setNotes((currentNotes) => currentNotes.concat(savedNote));
  };

  const toggleImportance = (id) => {
    const note = notes.find((n) => n.id === id);
    const changedNote = { ...note, important: !note.important };

    notesService
      .update(changedNote)
      // .then((updatedNote) => {
      //   setNotes((notes) =>
      //     notes.map((note) => (note.id === id ? updatedNote : note)),
      //   );
      // })
      .catch((error) => {
        console.log(error);
        setErrorMessage(
          `Note '${note.content}' was already removed from server`,
        );
        setTimeout(() => {
          setErrorMessage('');
        }, 5_000);
        // setNotes(notes.filter((note) => note.id !== id));
      });
  };

  const deleteNote = async (id) => {
    await notesService.remove(id);
    setNotes((current) => current.filter((n) => n.id !== id));
  };

  const padding = {
    padding: 5,
  };

  return (
    <>
      <Notification message={errorMessage} />
      <Router>
        <div>
          <Link style={padding} to="/">
            home
          </Link>
          <Link style={padding} to="/notes">
            notes
          </Link>
          <Link style={padding} to="/create">
            new note
          </Link>
        </div>
        <Routes>
          <Route
            path="/notes/:id"
            element={
              <Note
                notes={notes}
                toggleImportance={toggleImportance}
                deleteNote={deleteNote}
              />
            }
          />
          <Route
            path="/notes"
            element={
              <NoteList notes={notes} setErrorMessage={setErrorMessage} />
            }
          />
          <Route path="/create" element={<NoteForm addNote={addNote} />} />
          <Route path="/" element={<Home />} />
        </Routes>
        <Footer />
      </Router>
    </>
  );
};

export default App;
