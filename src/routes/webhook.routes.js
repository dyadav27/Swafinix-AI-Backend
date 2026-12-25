const express = require("express");
const { handleVapiWebhook } = require("../webhooks/vapi.webhook");

const router = express.Router();

/**
 * POST /api/webhook/vapi
 * This endpoint is called by Vapi when events happen during a call
 * (e.g., speech transcript updates, call status changes).
 * It will send the transcript to Gemini and return the AI response to Vapi.
 */
router.post("/vapi", handleVapiWebhook);

module.exports = router;
