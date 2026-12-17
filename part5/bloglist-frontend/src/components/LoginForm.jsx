import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Stack, TextField } from '@mui/material';

const LoginForm = ({ login }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const onSubmitLogin = async (event) => {
    event.preventDefault();
    const credentials = { username, password };
    const isLogged = await login(credentials);
    if (isLogged) {
      setUsername('');
      setPassword('');
      navigate('/');
    }
  };

  return (
    <>
      <h2>log in to application</h2>
      <form onSubmit={onSubmitLogin}>
        <Stack sx={{ alignItems: 'start' }} spacing={1}>
          <TextField
            label="username"
            value={username}
            onChange={({ target }) => setUsername(target.value)}
            variant="standard"
          />
          <TextField
            label="password"
            value={password}
            onChange={({ target }) => setPassword(target.value)}
            variant="standard"
            type="password"
          />
          <Button type="submit" variant="contained">
            log in
          </Button>
        </Stack>
      </form>
    </>
  );
};

export default LoginForm;
