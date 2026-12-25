const Call = require("../models/Call");
const chatService = require("../services/chat.service");
const vapiService = require("../services/vapi.service");
const geminiService = require("../services/geminiAI.service");
const logger = require("../utils/logger");
const { errorResponse, successResponse } = require("../utils/responseHandler");

/**
 * Handle incoming Vapi webhook events
 * @route POST /api/webhook/vapi
 */
const handleVapiWebhook = async (req, res) => {
  try {
    const { callId, transcript, status, leadId } = req.body;
    logger.info(`Incoming Vapi webhook: ${JSON.stringify(req.body)}`);

    if (!callId || !status) {
      return errorResponse(res, "Invalid webhook data", 400);
    }

    // 1️⃣ Update or save call details in DB
    await Call.findOneAndUpdate(
      { callId },
      { status, transcript, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    // 2️⃣ If transcript exists, process with Gemini
    if (transcript && transcript.trim().length > 0) {
      logger.info(`Processing transcript with Gemini: "${transcript}"`);
      const aiResponse = await geminiService.generateResponse(transcript);

      logger.info(`Gemini response: "${aiResponse}"`);

      // 3️⃣ Send Gemini's reply back to the live Vapi call
      await vapiService.sendMessageToVapi(callId, aiResponse);

      // 4️⃣ Save transcript & AI reply to chat history (if leadId provided)
      if (leadId) {
        await chatService.saveChat(
          leadId,
          transcript,
          "User (call transcript)"
        );
        await chatService.saveChat(leadId, aiResponse, "AI");
      }
    }

    successResponse(res, { callId, status }, "Webhook processed successfully");
  } catch (error) {
    logger.error("Vapi webhook error:", error);
    errorResponse(res, "Failed to process Vapi webhook", 500);
  }
};

module.exports = { handleVapiWebhook };
