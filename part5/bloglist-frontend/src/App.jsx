import { useState, useEffect, useRef } from 'react';
import Blog from './components/Blog';
import blogService from './services/blogs';
import loginService from './services/login';
import Togglable from './components/Togglable';
import BlogForm from './components/BlogForm';

let notificationTimer = null;

const App = () => {
  const [blogs, setBlogs] = useState([]);
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [notification, setNotification] = useState(null);

  const togglableRef = useRef();

  const sortedBlogsDesc = blogs.toSorted((a, b) => b.likes - a.likes);

  useEffect(() => {
    blogService.getAll().then((blogs) => setBlogs(blogs));
  }, []);

  useEffect(() => {
    const loggedInUser = window.localStorage.getItem('loggedInBloglistUser');
    if (loggedInUser) {
      const userJSON = JSON.parse(loggedInUser);
      setUser(userJSON);
      blogService.setToken(userJSON.token);
    }
  }, []);

  const onSubmitLogin = async (event) => {
    event.preventDefault();
    const credentials = { username, password };
    try {
      const response = await loginService.login(credentials);
      window.localStorage.setItem(
        'loggedInBloglistUser',
        JSON.stringify(response),
      );
      setUsername('');
      setPassword('');
      setUser(response);
      blogService.setToken(response.token);
      setUpNotification({
        message: 'Logged in successfully!',
        success: true,
      });
    } catch (error) {
      if (error.status === 401) {
        setUpNotification({
          message: 'Wrong username or password',
          success: false,
        });
        return;
      }

      setUpNotification({
        message: 'Something gone wrong. Please try again in a few moments',
        success: false,
      });
    }
  };

  const onSubmitLogout = () => {
    window.localStorage.removeItem('loggedInBloglistUser');
    setUser(null);
    setUpNotification({
      message: 'Logged out successfully!',
      success: true,
    });
  };

  const loginForm = () => {
    return (
      <>
        <h2>log in to application</h2>
        {notification && showNotification()}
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

  const createBlog = async (newBlog) => {
    try {
      const savedBlog = await blogService.create(newBlog);
      setBlogs((current) => current.concat(savedBlog));
      setUpNotification({
        message: 'Blog created successfully!',
        success: true,
      });
      togglableRef.current.hide();
      return true;
    } catch (error) {
      if (error.status === 400) {
        setUpNotification({
          message: 'Title and URL are required',
          success: false,
        });
        return false;
      }
      if (error.status === 401) {
        setUpNotification({
          message: 'Session expired. Please log in again before proceeding',
          success: false,
        });
        window.localStorage.removeItem('loggedInBloglistUser');
        blogService.setToken(null);
        setUser(null);
        return false;
      }
      console.log(error);
      setUpNotification({
        message: 'Something gone wrong. Please try again in a few moments',
        success: false,
      });
      return false;
    }
  };

  const updateBlog = async (changedBlog) => {
    try {
      const updatedBlog = await blogService.update(changedBlog);
      setBlogs((current) =>
        current.map((blog) =>
          blog.id === updatedBlog.id
            ? { ...updatedBlog, user: blog.user }
            : blog,
        ),
      );
    } catch (error) {
      console.log(error);
      setUpNotification({
        message: 'Something gone wrong. Please try again in a few moments',
        success: false,
      });
    }
  };

  const removeBlog = async (blog) => {
    try {
      await blogService.remove(blog);
      setBlogs((current) => current.filter((b) => b.id !== blog.id));
      setUpNotification({
        message: `Blog "${blog.title}" removed successfully!`,
        success: true,
      });
    } catch (error) {
      console.log(error);
      setUpNotification({
        message: 'Something gone wrong. Please try again in a few moments',
        success: false,
      });
    }
  };

  const showNotification = () => {
    const { message, success } = notification;
    let style;

    const successStyle = {
      color: 'green',
      fontSize: '1.5rem',
      padding: '1rem 0.5rem',
      backgroundColor: 'lightgrey',
      border: '4px solid green',
      borderRadius: '5px',
    };

    const errorStyle = {
      color: 'red',
      fontSize: '1.5rem',
      padding: '1rem 0.5rem',
      backgroundColor: 'lightgrey',
      border: '4px solid red',
      borderRadius: '5px',
    };

    if (success) {
      style = successStyle;
    } else {
      style = errorStyle;
    }

    return <p style={style}>{message}</p>;
  };

  const setUpNotification = ({ message, success }) => {
    if (notificationTimer) {
      clearTimeout(notificationTimer);
    }
    setNotification({ message, success });
    notificationTimer = setTimeout(() => {
      setNotification(null);
    }, 5_000);
  };

  return (
    <>
      {!user && loginForm()}
      {user && (
        <div>
          <h2>blogs</h2>
          {notification && showNotification()}
          <p>
            {user.name} logged in
            <button onClick={onSubmitLogout}>logout</button>
          </p>
          <Togglable btnLabel="create new blog" ref={togglableRef}>
            <BlogForm createBlog={createBlog} />
          </Togglable>
          <ul style={{ margin: 0, padding: 0, listStyleType: 'none' }}>
            {sortedBlogsDesc.map((blog) => (
              <Blog
                key={blog.id}
                blog={blog}
                updateBlog={updateBlog}
                user={user}
                removeBlog={removeBlog}
              />
            ))}
          </ul>
        </div>
      )}
    </>
  );
};

export default App;
