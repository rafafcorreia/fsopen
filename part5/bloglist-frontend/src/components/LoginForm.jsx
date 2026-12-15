import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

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
        <div>
          <label>
            username
            <input
              type="text"
              value={username}
              onChange={({ target }) => setUsername(target.value)}
            />
          </label>
        </div>
        <div>
          <label>
            password
            <input
              type="password"
              value={password}
              onChange={({ target }) => setPassword(target.value)}
            />
          </label>
        </div>
        <button type="submit">log in</button>
      </form>
    </>
  );
};

export default LoginForm;
