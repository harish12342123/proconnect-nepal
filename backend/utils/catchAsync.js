// Wraps an async route handler so thrown errors go straight to errorHandler.js
const catchAsync = (fn) => (req, res, next) => {
  fn(req, res, next).catch(next);
};

module.exports = catchAsync;
