const Lead = require("../models/Lead");
const QualificationScore = require("../models/QualificationScore");
const logger = require("../utils/logger");

const analyticsService = {
  async getLeadAnalytics() {
    try {
      const totalLeads = await Lead.countDocuments();
      const qualifiedLeads = await QualificationScore.countDocuments({
        score: { $gte: 70 },
      });
      const avgScore = await QualificationScore.aggregate([
        { $group: { _id: null, avgScore: { $avg: "$score" } } },
      ]);
      return {
        totalLeads,
        qualifiedLeads,
        averageScore: avgScore[0]?.avgScore || 0,
      };
    } catch (error) {
      logger.error("Analytics error:", error);
      throw new Error("Failed to retrieve analytics");
    }
  },
};

module.exports = analyticsService;
