import { useNavigate } from 'react-router-dom';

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
    <>
      <h2>
        {blog.author}: {blog.title}
      </h2>
      <a href={blog.url} target="_blank">
        {blog.url}
      </a>
      <p>
        Likes: {blog.likes}{' '}
        {user && <button onClick={() => handleLike(blog)}>like</button>}
      </p>
      <p>Added by {blog.user.name}</p>
      {user && user.id === blog.user.id && (
        <button onClick={() => handleDelete(blog)}>delete</button>
      )}
    </>
  );
};

export default Blog;
