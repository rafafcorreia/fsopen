import { useEffect, useState } from 'react';
import notesService from './services/notes';
import NoteForm from './components/NoteForm';
import { Routes, Route, Link, useMatch } from 'react-router-dom';
import NoteList from './components/NoteList';
import Home from './components/Home';
import Note from './components/Note';
import Notification from './components/Notification';
import styled from 'styled-components';

const Page = styled.div`
  padding: 1em;
  background: papayawhip;
`;

const Navigation = styled.div`
  background: BurlyWood;
  padding: 1em;
`;

const Footer = styled.div`
  background: Chocolate;
  padding: 1em;
  margin-top: 1em;
`;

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

  const match = useMatch('/notes/:id');
  const note = match ? notes.find((n) => n.id === match.params.id) : null;

  return (
    <Page>
      <Notification message={errorMessage} />
      <Navigation>
        <Link style={padding} to="/">
          home
        </Link>
        <Link style={padding} to="/notes">
          notes
        </Link>
        <Link style={padding} to="/create">
          new note
        </Link>
      </Navigation>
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
          element={<NoteList notes={notes} setErrorMessage={setErrorMessage} />}
        />
        <Route path="/create" element={<NoteForm addNote={addNote} />} />
        <Route path="/" element={<Home />} />
      </Routes>
      <Footer>
        Note app, Department of Computer Science, University of Helsinki 2026
      </Footer>
    </Page>
  );
};

export default App;
