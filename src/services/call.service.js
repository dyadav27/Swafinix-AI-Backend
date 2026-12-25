const Call = require("../models/Call");
const logger = require("../utils/logger");

const callService = {
  async saveCall(leadId, phoneNumber, callId, status, transcript = "") {
    try {
      const call = new Call({
        leadId,
        phoneNumber,
        callId,
        status,
        transcript,
      });
      await call.save();
      return call;
    } catch (error) {
      logger.error("Call save error:", error);
      throw new Error("Failed to save call");
    }
  },

  async updateCallStatus(callId, status, transcript = "") {
    try {
      return await Call.findOneAndUpdate(
        { callId },
        { status, transcript, updatedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      logger.error("Call update error:", error);
      throw new Error("Failed to update call status");
    }
  },
};

module.exports = callService;
