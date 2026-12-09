import { useState } from 'react';

const Blog = ({ blog, updateBlog, removeBlog, user }) => {
  const [visible, setVisible] = useState(false);

  const style = {
    padding: '10px',
    border: '2px solid black',
    margin: '10px 5px',
  };

  const handleLike = (blog) => {
    const changedBlog = { ...blog, user: blog.user.id, likes: blog.likes + 1 };
    updateBlog(changedBlog);
  };

  const handleDelete = (blog) => {
    const canRemove = window.confirm(
      `Remove blog "${blog.title}" by ${blog.author}?`,
    );
    if (canRemove) removeBlog(blog);
  };

  return (
    <div style={style}>
      {visible && (
        <>
          <p>
            {blog.title} {blog.author}
            <button onClick={() => setVisible(false)}>hide</button>
          </p>
          <p>{blog.url}</p>
          <p>
            Likes: {blog.likes}{' '}
            <button onClick={() => handleLike(blog)}>like</button>
          </p>
          <p>{blog.user.name}</p>
          {user && user.id === blog.user.id && (
            <button onClick={() => handleDelete(blog)}>remove</button>
          )}
        </>
      )}
      {!visible && (
        <>
          <p>
            {blog.title} {blog.author}
            <button onClick={() => setVisible(true)}>show</button>
          </p>
        </>
      )}
    </div>
  );
};

export default Blog;
