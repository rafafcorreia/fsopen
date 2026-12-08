import { useState } from 'react';

const Blog = ({ blog }) => {
  const [visible, setVisible] = useState(false);

  const style = {
    padding: '10px',
    border: '2px solid black',
    margin: '10px 5px',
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
            Likes: {blog.likes} <button>like</button>
          </p>
          <p>{blog.user.name}</p>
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
