import { useEffect, useState } from 'react';
import notesService from '../services/notes';
import Notification from './Notification';
import LoginForm from './LoginForm';
import Togglable from './Togglable';
import { Link } from 'react-router-dom';

const NoteList = ({ notes }) => {
  const [showAll, setShowAll] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [user, setUser] = useState(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedNoteAppUser');
    return loggedUserJSON ? JSON.parse(loggedUserJSON) : null;
  });

  useEffect(() => {
    notesService.setToken(user?.token ?? null);
  }, [user]);

  const notesToShow = showAll ? notes : notes.filter((note) => note.important);

  const handleLogout = () => {
    localStorage.removeItem('loggedNoteAppUser');
    setUser(null);
  };

  return (
    <div>
      <h1>Notes</h1>
      <Notification message={errorMessage} />

      {!user && (
        <Togglable buttonLabel="log in">
          <LoginForm setUser={setUser} setErrorMessage={setErrorMessage} />
        </Togglable>
      )}
      {user && (
        <>
          <p>{user.name} logged in</p>
          <button onClick={handleLogout}>logout</button>
        </>
      )}

      <div>
        <button onClick={() => setShowAll(!showAll)}>
          show {showAll ? 'important' : 'all'}
        </button>
      </div>
      <ul>
        {notesToShow.map((note) => (
          <li key={note.id}>
            <Link to={`/notes/${note.id}`}>{note.content}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NoteList;
