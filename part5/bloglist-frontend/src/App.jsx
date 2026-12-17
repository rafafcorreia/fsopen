import { useState, useEffect } from 'react';
import blogService from './services/blogs';
import loginService from './services/login';
import { Link, Routes, Route, useNavigate, useMatch } from 'react-router-dom';
import BlogList from './components/BlogList';
import LoginForm from './components/LoginForm';
import Notification from './components/Notification';
import Blog from './components/Blog';
import BlogForm from './components/BlogForm';
import { Box, AppBar, Toolbar, Button, Typography } from '@mui/material';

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
        text: 'Logged in successfully!',
        type: 'success',
      });
      return true;
    } catch (error) {
      if (error.status === 401) {
        setUpNotification({
          text: 'Wrong username or password',
          type: 'error',
        });
        return false;
      }

      setUpNotification({
        text: 'Something gone wrong. Please try again in a few moments',
        type: 'error',
      });
      return false;
    }
  };

  const onSubmitLogout = () => {
    window.localStorage.removeItem('loggedInBloglistUser');
    setUser(null);
    blogService.setToken(null);
    setUpNotification({
      text: 'Logged out successfully!',
      type: 'success',
    });
    navigate('/');
  };

  const createBlog = async (newBlog) => {
    try {
      const savedBlog = await blogService.create(newBlog);
      setBlogs((current) => current.concat(savedBlog));
      setUpNotification({
        text: 'Blog created successfully!',
        type: 'success',
      });
      return true;
    } catch (error) {
      if (error.status === 400) {
        setUpNotification({
          text: 'Title and URL are required',
          type: 'error',
        });
        return false;
      }
      if (error.status === 401) {
        setUpNotification({
          text: 'Session expired. Please log in again before proceeding',
          type: 'error',
        });
        window.localStorage.removeItem('loggedInBloglistUser');
        blogService.setToken(null);
        setUser(null);
        return false;
      }
      console.log(error);
      setUpNotification({
        text: 'Something gone wrong. Please try again in a few moments',
        type: 'error',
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
        text: 'Something gone wrong. Please try again in a few moments',
        type: 'error',
      });
    }
  };

  const removeBlog = async (blog) => {
    try {
      await blogService.remove(blog);
      setBlogs((current) => current.filter((b) => b.id !== blog.id));
      setUpNotification({
        text: `Blog "${blog.title}" removed successfully!`,
        type: 'success',
      });
      return true;
    } catch (error) {
      console.log(error);
      setUpNotification({
        text: 'Something gone wrong. Please try again in a few moments',
        type: 'error',
      });
      return false;
    }
  };

  const setUpNotification = ({ text, type }) => {
    if (notificationTimer) {
      clearTimeout(notificationTimer);
    }
    setNotification({ text, type });
    notificationTimer = setTimeout(() => {
      setNotification(null);
    }, 5_000);
  };

  const matchBlog = useMatch('/blogs/:id');
  const blog = matchBlog
    ? blogs.find((b) => b.id === matchBlog.params.id)
    : null;

  return (
    <Box
      sx={{
        margin: { xs: 0, sm: 2 },
        width: { xs: 1, sm: 0.75, lg: 0.5 },
        justifySelf: 'center',
      }}
    >
      <AppBar position="static">
        <Toolbar
          variant="dense"
          sx={{
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="h1" sx={{ fontSize: '1.5em' }}>
            Bloglist App
          </Typography>

          <Box>
            <Button color="inherit" component={Link} to="/">
              blogs
            </Button>
            {!user && (
              <Button color="inherit" component={Link} to="/login">
                login
              </Button>
            )}
            {user && (
              <>
                <Button color="inherit" component={Link} to="/create">
                  new blog
                </Button>
                <Button color="inherit" onClick={onSubmitLogout}>
                  logout
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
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
