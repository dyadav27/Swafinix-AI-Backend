require("dotenv").config();
const QualificationScore = require("../models/QualificationScore");
const { qualificationService } = require("../services/qualification.service");
const { errorResponse, successResponse } = require("../utils/responseHandler");
const logger = require("../utils/logger");

const updateQualification = async (req, res) => {
  try {
    const { leadId, criteria } = req.body;
    const score = await qualificationService.calculateScore({
      _id: leadId,
      ...criteria,
    });
    const qualification = await QualificationScore.findOneAndUpdate(
      { leadId },
      { score, updatedAt: new Date() },
      { new: true, upsert: true }
    );
    successResponse(res, qualification, "Qualification score updated");
  } catch (error) {
    logger.error("Qualification update error:", error);
    errorResponse(res, "Failed to update qualification score", 500);
  }
};

module.exports = { updateQualification };
