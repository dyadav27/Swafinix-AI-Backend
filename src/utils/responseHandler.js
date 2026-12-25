const successResponse = (res, data, message, status = 200) => {
  res.status(status).json({
    success: true,
    message,
    data,
  });
};

const errorResponse = (res, message, status = 500) => {
  res.status(status).json({
    success: false,
    message,
    error: true,
  });
};

module.exports = { successResponse, errorResponse };
