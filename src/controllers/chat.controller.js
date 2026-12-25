require("dotenv").config();
const Chat = require("../models/Chat");
const geminiService = require("../services/geminiAI.service");
const { errorResponse, successResponse } = require("../utils/responseHandler");
const logger = require("../utils/logger");

// Send a message and save it to the DB
const sendMessage = async (req, res) => {
  try {
    const userId = req.user.id; // from auth.middleware
    const { message } = req.body;

    if (!message) {
      return errorResponse(res, "Message is required", 400);
    }


    // Get AI response from Gemini
    const aiResponse = await geminiService.generateResponse(message);

    // Save chat in DB
    const chat = await Chat.create({
      userId,
      message,
      response: aiResponse,
    });

    logger.info(`Chat saved for user ${userId}, Chat ID: ${chat._id}`);

    return successResponse(
      res,
      { message, response: aiResponse },
      "Message processed successfully"
    );
  } catch (error) {
    logger.error("Chat error:", error);
    return errorResponse(res, "Failed to process message", 500);
  }
};

// Get all chats for a user
const getChatHistory = async (req, res) => {
  try {
    const userId = req.user.id; // from auth.middleware

    const chats = await Chat.find({ userId }).sort({ createdAt: -1 });

    return successResponse(res, chats, "Chat history retrieved successfully");
  } catch (error) {
    logger.error("Chat history error:", error);
    return errorResponse(res, "Failed to retrieve chat history", 500);
  }
};

module.exports = { sendMessage, getChatHistory };
