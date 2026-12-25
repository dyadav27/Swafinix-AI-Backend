require("dotenv").config();
const Call = require("../models/Call");
const { vapiService } = require("../services/vapi.service");
const { errorResponse, successResponse } = require("../utils/responseHandler");
const logger = require("../utils/logger");

const initiateCall = async (req, res) => {
  try {
    const { phoneNumber, leadId } = req.body;
    const callData = await vapiService.initiateCall(phoneNumber, leadId);
    const call = new Call({
      leadId,
      phoneNumber,
      callId: callData.id,
      status: "initiated",
    });
    await call.save();
    successResponse(res, call, "Call initiated");
  } catch (error) {
    logger.error("Call initiation error:", error);
    errorResponse(res, "Failed to initiate call", 500);
  }
};

const getCallHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const calls = await Call.find({ userId }).sort({ timestamp: -1 });
    successResponse(res, calls, "Call history retrieved");
  } catch (error) {
    logger.error("Call history error:", error);
    errorResponse(res, "Failed to retrieve call history", 500);
  }
};

module.exports = { initiateCall, getCallHistory };
