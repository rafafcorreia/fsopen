import { useNavigate } from 'react-router-dom';
import { Button, Link, Stack, Typography } from '@mui/material';

const Blog = ({ blog, updateBlog, removeBlog, user }) => {
  const navigate = useNavigate();

  if (!blog) return null;

  const handleLike = (blog) => {
    const changedBlog = { ...blog, user: blog.user.id, likes: blog.likes + 1 };
    updateBlog(changedBlog);
  };

  const handleDelete = async (blog) => {
    const canRemove = window.confirm(
      `Remove blog "${blog.title}" by ${blog.author}?`,
    );
    if (!canRemove) return;
    const isDeleted = await removeBlog(blog);
    if (!isDeleted) return;
    navigate('/');
  };

  return (
    <Stack sx={{ marginTop: 2 }}>
      <Typography variant="h2" sx={{ fontSize: '2rem', fontWeight: 'bold' }}>
        {blog.title}
      </Typography>
      <Typography variant="h3" sx={{ fontSize: '1rem', color: 'grey' }}>
        by {blog.author}
      </Typography>
      <Link href={blog.url} target="_blank" sx={{ fontSize: '1rem' }}>
        {blog.url}
      </Link>
      <Typography variant="body1" sx={{ fontSize: '1rem' }}>
        Added by {blog.user.name}
      </Typography>

      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
          {blog.likes} likes
        </Typography>
        {user && (
          <Button variant="outlined" onClick={() => handleLike(blog)}>
            like
          </Button>
        )}
        {user && user.id === blog.user.id && (
          <Button
            variant="outlined"
            color="error"
            onClick={() => handleDelete(blog)}
          >
            delete
          </Button>
        )}
      </Stack>
    </Stack>
  );
};

export default Blog;
