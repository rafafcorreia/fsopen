const logger = require('./logger');
const User = require('../models/user');
const jwt = require('jsonwebtoken');

const errorHandler = (error, request, response, next) => {
  logger.error(error.message);

  if (
    error.name === 'MongoServerError' &&
    error.message.includes('E11000 duplicate key error collection')
  ) {
    return response.status(400).json({ error: 'username is already in use' });
  }
  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message });
  }
  if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({ error: error.message });
  }
  if (error.name === 'TokenExpiredError') {
    return response.status(401).json({ error: error.message });
  }

  next(error);
};

const tokenExtractor = (request, response, next) => {
  const token = request.header('Authorization');
  if (token && token.startsWith('Bearer ')) {
    request.token = token.replace('Bearer ', '');
  }
  next();
};

const userExtractor = async (request, response, next) => {
  if (!request.token) {
    return response.status(401).json({ error: 'Bearer token is required' });
  }

  const decodedToken = jwt.verify(request.token, process.env.SECRET);

  if (!decodedToken.id) {
    return response.status(401).json({ error: 'invalid token' });
  }

  const user = await User.findById(decodedToken.id);

  if (!user) {
    return response
      .status(401)
      .json({
        error:
          'current session is invalid. Please login again before continuing',
      });
  }

  request.user = user;
  next();
};

module.exports = { errorHandler, tokenExtractor, userExtractor };
