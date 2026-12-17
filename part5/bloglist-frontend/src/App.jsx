import { useState, useEffect } from 'react';
import blogService from './services/blogs';
import loginService from './services/login';
import { Link, Routes, Route, useNavigate, useMatch } from 'react-router-dom';
import BlogList from './components/BlogList';
import LoginForm from './components/LoginForm';
import Notification from './components/Notification';
import Blog from './components/Blog';
import BlogForm from './components/BlogForm';
import { Box } from '@mui/material';

let notificationTimer = null;

const App = () => {
  const [blogs, setBlogs] = useState([]);
  const [user, setUser] = useState(null);
  const [notification, setNotification] = useState(null);
  const navigate = useNavigate();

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

  const login = async (credentials) => {
    try {
      const response = await loginService.login(credentials);
      window.localStorage.setItem(
        'loggedInBloglistUser',
        JSON.stringify(response),
      );
      setUser(response);
      blogService.setToken(response.token);
      setUpNotification({
        message: 'Logged in successfully!',
        success: true,
      });
      return true;
    } catch (error) {
      if (error.status === 401) {
        setUpNotification({
          message: 'Wrong username or password',
          success: false,
        });
        return false;
      }

      setUpNotification({
        message: 'Something gone wrong. Please try again in a few moments',
        success: false,
      });
      return false;
    }
  };

  const onSubmitLogout = () => {
    window.localStorage.removeItem('loggedInBloglistUser');
    setUser(null);
    blogService.setToken(null);
    setUpNotification({
      message: 'Logged out successfully!',
      success: true,
    });
    navigate('/');
  };

  const createBlog = async (newBlog) => {
    try {
      const savedBlog = await blogService.create(newBlog);
      setBlogs((current) => current.concat(savedBlog));
      setUpNotification({
        message: 'Blog created successfully!',
        success: true,
      });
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
      return true;
    } catch (error) {
      console.log(error);
      setUpNotification({
        message: 'Something gone wrong. Please try again in a few moments',
        success: false,
      });
      return false;
    }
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

  const linkStyle = {
    padding: '5px',
  };

  const matchBlog = useMatch('/blogs/:id');
  const blog = matchBlog
    ? blogs.find((b) => b.id === matchBlog.params.id)
    : null;

  return (
    <Box sx={{ margin: 2 }}>
      <div>
        <Link style={linkStyle} to="/">
          blogs
        </Link>
        {!user && (
          <Link style={linkStyle} to="/login">
            login
          </Link>
        )}
        {user && (
          <>
            <Link style={linkStyle} to={'/create'}>
              new blog
            </Link>
            <button onClick={onSubmitLogout}>logout</button>
          </>
        )}
      </div>
      {notification && <Notification notification={notification} />}
      <Routes>
        <Route path="/login" element={<LoginForm login={login} />} />
        <Route path="/" element={<BlogList blogs={blogs} />} />
        <Route
          path="/blogs/:id"
          element={
            <Blog
              blog={blog}
              user={user}
              updateBlog={updateBlog}
              removeBlog={removeBlog}
            />
          }
        />
        <Route path="/create" element={<BlogForm createBlog={createBlog} />} />
      </Routes>
    </Box>
  );
};

export default App;
