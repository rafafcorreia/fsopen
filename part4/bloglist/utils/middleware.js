const logger = require('./logger');

const errorHandler = (error, request, response, next) => {
  logger.error(error.message);

  if (
    error.name === 'MongoServerError' &&
    error.message.includes('E11000 duplicate key error collection')
  ) {
    return response.status(400).json({ error: 'username is already in use' });
  }
  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }
  if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({ error: error.message })
  }

  next(error);
};

const tokenExtractor = (request, response, next) => {
  const token = request.header('Authorization')
  if (token && token.startsWith('Bearer ')) {
    request.token = token.replace('Bearer ', '');
  }
  next()
}

module.exports = { errorHandler, tokenExtractor };
