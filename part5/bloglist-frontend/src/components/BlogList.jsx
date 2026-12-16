import { Link } from 'react-router-dom';

const BlogList = ({ blogs }) => {
  const sortedBlogsDesc = blogs.toSorted((a, b) => b.likes - a.likes);

  const style = {
    margin: '10px 5px',
  };

  return (
    <div>
      <h1>blogs</h1>
      <ul style={{ margin: '0 10px', padding: 0 }}>
        {sortedBlogsDesc.map((blog) => (
          <li key={blog.id} style={style}>
            <Link to={`/blogs/${blog.id}`}>
              {blog.title} by {blog.author}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BlogList;
