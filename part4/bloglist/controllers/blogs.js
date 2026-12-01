const blogsRouter = require('express').Router();
const Blog = require('../models/blog');
const User = require('../models/user')
const jwt = require('jsonwebtoken')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1, id: 1 });
  response.json(blogs);
});

blogsRouter.post('/', async (request, response) => {
  const { title, url, author, likes } = request.body;

  if (!request.token) {
    return response.status(401).json({ error: 'Bearer token is required' })
  }

  const decodedToken = jwt.verify(request.token, process.env.SECRET)

  if (!decodedToken.id) {
    return response.status(401).json({ error: 'invalid token' })
  }

  const user = await User.findById(decodedToken.id);

  if (!user) {
    return response.status(401).json({ error: 'current session is invalid. Please login again before continuing' })
  }


  if (!title || !url) {
    return response.status(400).json({ error: 'title and url are required' });
  }

  const blog = new Blog({
    title,
    author,
    url,
    likes,
    user: user.id
  });

  const savedBlog = await blog.save();
  user.blogs = user.blogs.concat(savedBlog.id);
  await user.save()
  response.status(201).json(savedBlog);
});

blogsRouter.put('/:id', async (request, response) => {
  const { title, author, url, likes } = request.body;

  const currentBlog = await Blog.findById(request.params.id);

  if (!currentBlog) {
    return response.status(404).end();
  }

  currentBlog.title = title ?? currentBlog.title;
  currentBlog.author = author ?? currentBlog.author;
  currentBlog.url = url ?? currentBlog.url;
  currentBlog.likes = likes ?? currentBlog.likes;

  const updatedBlog = await currentBlog.save();
  response.status(200).json(updatedBlog);
});

blogsRouter.delete('/:id', async (request, response) => {
  if (!request.token) {
    return response.status(401).json( { error: 'Bearer token is required' } )
  }

  const decodedToken = jwt.verify(request.token, process.env.SECRET);

  if (!decodedToken.id) {
    return response.status(401).json( { error: 'invalid token' } )
  }

  const targetBlog = await Blog.findById(request.params.id)

  if (!(targetBlog && targetBlog.user)) {
    return response.status(404).end();
  }

  if (!(decodedToken.id.toString() === targetBlog.user.toString())) {
    return response.status(404).end();
  }

  const deletedBlog = await Blog.findByIdAndDelete(request.params.id);

  if (!deletedBlog) {
    return response.status(404).end();
  }

  const user = await User.findById(deletedBlog.user)
  user.blogs = user.blogs.filter(b => b.toString() !== deletedBlog.id)
  await user.save()

  response.status(204).end();
});

module.exports = blogsRouter;
