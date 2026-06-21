// Catches anything thrown in controllers and sends a clean response instead of a stack trace
const errorHandler = (err, req, res, next) => {
  console.error(err.message);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong on our end';

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'That id does not look right';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }

  // Duplicate key (e.g. email already used)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `That ${field} is already registered`;
  }

  res.status(statusCode).json({ message });
};

const notFound = (req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} doesn't exist` });
};

module.exports = { errorHandler, notFound };
