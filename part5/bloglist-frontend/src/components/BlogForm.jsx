import { Button, Stack, TextField } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [url, setUrl] = useState('');
  const navigate = useNavigate();

  const onSubmitNewBlog = async (event) => {
    event.preventDefault();
    const isCreated = await createBlog({
      title,
      author,
      url,
    });
    if (!isCreated) return;

    navigate('/');
    setTitle('');
    setAuthor('');
    setUrl('');
  };

  return (
    <>
      <h2>create new</h2>
      <form onSubmit={onSubmitNewBlog}>
        <Stack
          spacing={1}
          sx={{ alignItems: 'start', width: { xs: 1, sm: 1 / 2, md: 1 / 4 } }}
        >
          <TextField
            label="title"
            value={title}
            onChange={({ target }) => setTitle(target.value)}
            fullWidth
          />
          <TextField
            label="author"
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
            fullWidth
          />
          <TextField
            label="url"
            value={url}
            onChange={({ target }) => setUrl(target.value)}
            fullWidth
          />
          <Button type="submit" variant="contained">
            create
          </Button>
        </Stack>
      </form>
    </>
  );
};

export default BlogForm;
