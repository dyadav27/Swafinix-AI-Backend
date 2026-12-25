const express = require("express");
const router = express.Router();
const leadController = require("../controllers/lead.controller");
const { authenticate } = require("../middleware/auth.middleware");
const User = require("../models/User");

router.use(authenticate);
router.post("/voice", require("../controllers/voiceLead"));
router.use(async (req, res, next) => {
  try {
    const admin = await User.exists({ _id: req.user.id, type: "Admin" });
    if (!admin) return res.sendStatus(403);
    next();
  } catch (error) { next(error); }
});
router.get("/", leadController.getLeads);
router.post("/", leadController.createLead);
router.put("/:id", leadController.updateLead);
router.delete("/:id", leadController.deleteLead);
module.exports = router;
