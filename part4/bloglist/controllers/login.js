const loginRouter = require('express').Router();
const bcrypt = require('bcrypt');
const User = require('../models/user');
const jwt = require('jsonwebtoken');

loginRouter.post('/', async (request, response) => {
  const { username, password } = request.body;

  if (typeof username !== 'string' || typeof password !== 'string') {
    return response
      .status(401)
      .json({ error: 'username and password must be strings' });
  }

  if (!username.trim() || !password.trim()) {
    return response
      .status(401)
      .json({ error: 'username and password are required' });
  }

  const user = await User.findOne({ username });
  const isPasswordCorrect =
    user === null ? false : await bcrypt.compare(password, user.passwordHash);

  if (!user || !isPasswordCorrect) {
    return response
      .status(401)
      .json({ error: 'username or password are invalid' });
  }

  const userForToken = {
    username: user.username,
    id: user.id,
  };

  const token = jwt.sign(userForToken, process.env.SECRET, {
    expiresIn: 60 * 60,
  });

  response.status(200).json({
    token,
    username: user.username,
    name: user.name,
    blogs: user.blogs,
    id: user.id,
  });
});

module.exports = loginRouter;
