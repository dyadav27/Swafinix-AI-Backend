const express = require("express");
const {
  sendMessage,
  getChatHistory,
} = require("../controllers/chat.controller");
const { authenticate } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validation.middleware");
const { validators } = require("../utils/validators");

const router = express.Router();

// Send a message to Gemini and save it
router.post(
  "/message",
  authenticate,
  validate(validators.chatSchema),
  sendMessage
);

// Get chat history for the authenticated user
router.get("/history", authenticate, getChatHistory);

module.exports = router;
