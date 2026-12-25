require("dotenv").config();
const rateLimit = require("express-rate-limit");
const { errorResponse } = require("../utils/responseHandler");

const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  handler: (req, res) => {
    errorResponse(res, "Too many requests, please try again later.", 429);
  },
});

module.exports = rateLimiter;
