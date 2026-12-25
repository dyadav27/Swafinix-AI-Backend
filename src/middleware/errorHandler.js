require("dotenv").config();
const logger = require("../utils/logger");
const { errorResponse } = require("../utils/responseHandler");

const errorHandler = (err, req, res, next) => {
  // Log the error with stack trace for debugging
  logger.error(`Error: ${err.message}`, {
    stack: err.stack,
    method: req.method,
    url: req.url,
    ip: req.ip,
  });

  // Determine status code based on error type
  const statusCode = err.statusCode || 500;

  // Send standardized error response
  errorResponse(res, statusCode >= 500 ? "Internal server error" : "Invalid request", statusCode);
};

module.exports = errorHandler;
