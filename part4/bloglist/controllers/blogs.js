const blogsRouter = require('express').Router();
const Blog = require('../models/blog');
const middleware = require('../utils/middleware');

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', {
    username: 1,
    name: 1,
    id: 1,
  });
  response.json(blogs);
});

blogsRouter.post('/', middleware.userExtractor, async (request, response) => {
  const { title, url, author, likes } = request.body;
  const user = request.user;

  if (!title || !url) {
    return response.status(400).json({ error: 'title and url are required' });
  }

  const blog = new Blog({
    title,
    author,
    url,
    likes,
    user: user.id,
  });

  const savedBlog = await blog.save();
  user.blogs = user.blogs.concat(savedBlog.id);
  await user.save();

  await savedBlog.populate('user', 'username name');

  response.status(201).json(savedBlog);
});

blogsRouter.put('/:id', async (request, response) => {
  const { title, author, url, likes, user } = request.body;

  const currentBlog = await Blog.findById(request.params.id);

  if (!currentBlog) {
    return response.status(404).end();
  }

  currentBlog.title = title ?? currentBlog.title;
  currentBlog.author = author ?? currentBlog.author;
  currentBlog.url = url ?? currentBlog.url;
  currentBlog.likes = likes ?? currentBlog.likes;
  currentBlog.user = user ?? currentBlog.user;

  const updatedBlog = await currentBlog.save();
  response.status(200).json(updatedBlog);
});

blogsRouter.delete(
  '/:id',
  middleware.userExtractor,
  async (request, response) => {
    const user = request.user;
    const targetBlog = await Blog.findById(request.params.id);

    if (!(targetBlog && targetBlog.user)) {
      return response.status(404).end();
    }

    if (!(user.id.toString() === targetBlog.user.toString())) {
      return response.status(404).end();
    }

    const deletedBlog = await Blog.findByIdAndDelete(request.params.id);

    if (!deletedBlog) {
      return response.status(404).end();
    }

    user.blogs = user.blogs.filter((b) => b.toString() !== deletedBlog.id);
    await user.save();

    response.status(204).end();
  },
);

module.exports = blogsRouter;
