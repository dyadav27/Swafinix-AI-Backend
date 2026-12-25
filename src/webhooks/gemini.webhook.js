const logger = require("../utils/logger");
const { errorResponse, successResponse } = require("../utils/responseHandler");

const handleGeminiWebhook = async (req, res) => {
  try {
    const { event, data } = req.body;
    logger.info(`Gemini webhook received: ${event}`, data);
    // Placeholder for handling Gemini-specific webhook events
    successResponse(res, { event }, "Gemini webhook processed");
  } catch (error) {
    logger.error("Gemini webhook error:", error);
    errorResponse(res, "Failed to process Gemini webhook", 500);
  }
};

module.exports = { handleGeminiWebhook };
