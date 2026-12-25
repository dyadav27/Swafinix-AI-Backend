const logger = require("../utils/logger");

const qualificationService = {
  async calculateScore(lead) {
    try {
      let score = 0;
      if (lead.budget > 500000) score += 40;
      else if (lead.budget > 200000) score += 20;
      if (
        lead.location &&
        ["urban", "suburban"].includes(lead.location.toLowerCase())
      )
        score += 30;
      if (lead.timeline && lead.timeline.toLowerCase() === "within 6 months")
        score += 30;
      return Math.min(score, 100);
    } catch (error) {
      logger.error("Qualification score calculation error:", error);
      throw new Error("Failed to calculate qualification score");
    }
  },
};

module.exports = qualificationService;
