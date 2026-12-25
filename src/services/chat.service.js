const Chat = require("../models/Chat");
const logger = require("../utils/logger");

const chatService = {
  async saveChat(userId, message, response) {
    try {
      const chat = new Chat({ userId, message, response });
      await chat.save();
      return chat;
    } catch (error) {
      logger.error("Chat save error:", error);
      throw new Error("Failed to save chat");
    }
  },

  async getChatHistory(userId) {
    try {
      return await Chat.find({ userId }).sort({ timestamp: -1 });
    } catch (error) {
      logger.error("Chat history retrieval error:", error);
      throw new Error("Failed to retrieve chat history");
    }
  },
};

module.exports = chatService;
