require("dotenv").config();
const axios = require("axios");

const vapiConfig = {
  baseUrl: process.env.VAPI_BASE_URL || "https://api.vapi.ai/v1",
  headers: {
    Authorization: `Bearer ${process.env.VAPI_API_KEY}`,
    "Content-Type": "application/json",
  },
  webhookSecret: process.env.VAPI_WEBHOOK_SECRET || "",

  async initiateCall(phoneNumber, leadId) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/call`,
        {
          phoneNumber,
          assistant: {
            model: "custom",
            instructions:
              "Qualify real estate leads by asking about budget, location preferences, and timeline.",
            metadata: { leadId },
          },
        },
        { headers: this.headers }
      );
      return response.data;
    } catch (error) {
      throw new Error(`Vapi call initiation failed: ${error.message}`);
    }
  },
};

module.exports = vapiConfig;
