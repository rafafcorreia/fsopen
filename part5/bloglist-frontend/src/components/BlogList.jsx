import Blog from './Blog';

const BlogList = ({ blogs, user, updateBlog, removeBlog }) => {
  const sortedBlogsDesc = blogs.toSorted((a, b) => b.likes - a.likes);

  return (
    <div>
      <h2>blogs</h2>
      {/* {notification && showNotification()}
    <Togglable btnLabel="create new blog" ref={togglableRef}>
    <BlogForm createBlog={createBlog} />
    </Togglable> */}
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
  );
};

export default BlogList;
