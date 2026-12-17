import { useEffect, useState } from 'react';
import notesService from '../services/notes';
import LoginForm from './LoginForm';
import Togglable from './Togglable';
import { Link } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';

const NoteList = ({ notes, setNotification }) => {
  const [showAll, setShowAll] = useState(true);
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
      {!user && (
        <Togglable buttonLabel="log in">
          <LoginForm setUser={setUser} setNotification={setNotification} />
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
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>content</TableCell>
              <TableCell>user</TableCell>
              <TableCell>important</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {notesToShow.map((note) => (
              <TableRow key={note.id}>
                <TableCell>
                  <Link to={`/notes/${note.id}`}>{note.content}</Link>
                </TableCell>
                <TableCell>{note.user.name}</TableCell>
                <TableCell>{note.important ? 'yes' : ''}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
};

export default NoteList;
