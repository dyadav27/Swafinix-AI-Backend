require("dotenv").config();
const jwt = require("jsonwebtoken");
const { errorResponse } = require("../utils/responseHandler");
const logger = require("../utils/logger");

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return errorResponse(res, "No token provided", 401);
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    logger.error("Auth error:", error);
    errorResponse(res, "Invalid token", 401);
  }
};

module.exports = { authenticate };
