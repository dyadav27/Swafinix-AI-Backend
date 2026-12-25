require("dotenv").config();
const { vapi } = require("../config");
const logger = require("../utils/logger");
const fetch = require("node-fetch"); // install if not already

const VAPI_BASE_URL = vapi.baseUrl;

const vapiService = {
  async initiateCall(phoneNumber, leadId) {
    try {
      const response = await fetch(`${VAPI_BASE_URL}/calls`, {
        method: "POST",
        headers: vapi.headers,
        body: JSON.stringify({ phoneNumber, leadId }),
      });
      return await response.json();
    } catch (error) {
      logger.error("Vapi service error:", error);
      throw new Error("Failed to initiate Vapi call");
    }
  },

  async saveCallTranscript(callId, transcript) {
    try {
      const response = await fetch(
        `${VAPI_BASE_URL}/calls/${callId}/transcript`,
        {
          method: "POST",
          headers: vapi.headers,
          body: JSON.stringify({ transcript }),
        }
      );
      if (!response.ok) {
        throw new Error(`Failed to save transcript: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      logger.error("Vapi transcript save error:", error);
      throw new Error("Failed to save call transcript");
    }
  },

  async sendMessageToVapi(callId, text) {
    try {
      const response = await fetch(
        `${VAPI_BASE_URL}/calls/${callId}/messages`,
        {
          method: "POST",
          headers: vapi.headers,
          body: JSON.stringify({ text }),
        }
      );
      if (!response.ok) {
        throw new Error(
          `Failed to send message to Vapi: ${response.statusText}`
        );
      }
      return await response.json();
    } catch (error) {
      logger.error("Vapi send message error:", error);
      throw new Error("Failed to send message to Vapi");
    }
  },
};

module.exports = vapiService;
