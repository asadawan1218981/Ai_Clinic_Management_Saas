const logger = require('../../../utils/logger');
const { sendError } = require('../../../utils/response');

const errorHandler = (err, req, res, next) => {
  logger.error(`[Error] ${err.message}`, { stack: err.stack, path: req.path, method: req.method });

  const statusCode = err.statusCode || res.statusCode === 200 ? 500 : res.statusCode;
  const message = err.message || 'Internal Server Error';

  // Handle specific MongoDB errors
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(val => val.message);
    return sendError(res, 400, 'Validation Error', errors);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendError(res, 400, `Duplicate field value entered for: ${field}`);
  }

  if (err.name === 'CastError') {
    return sendError(res, 404, `Resource not found. Invalid: ${err.path}`);
  }

  sendError(res, statusCode, message, process.env.NODE_ENV === 'production' ? null : err.stack);
};

const notFoundHandler = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

module.exports = {
  errorHandler,
  notFoundHandler
};
