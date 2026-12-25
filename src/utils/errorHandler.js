const logger = require("./logger");

const errorHandler = (err, req, res, next) => {
  logger.error(`Error: ${err.message}`, { stack: err.stack });
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: true,
  });
};

module.exports = errorHandler;
