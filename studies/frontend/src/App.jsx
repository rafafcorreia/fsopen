import { useEffect, useState } from 'react';
import notesService from './services/notes';
import Footer from './components/Footer';
import NoteForm from './components/NoteForm';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import NoteList from './components/NoteList';
import Home from './components/Home';

const App = () => {
  const [notes, setNotes] = useState([]);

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

  const padding = {
    padding: 5,
  };

  return (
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
        <Route path="/notes" element={<NoteList notes={notes} />} />
        <Route path="/create" element={<NoteForm addNote={addNote} />} />
        <Route path="/" element={<Home />} />
      </Routes>
      <Footer />
    </Router>
  );
};

export default App;
