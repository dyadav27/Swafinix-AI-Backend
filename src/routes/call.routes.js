const express = require("express");
const {
  initiateCall,
  getCallHistory,
} = require("../controllers/call.controller");
const { authenticate } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validation.middleware");
const { validators } = require("../utils/validators");

const router = express.Router();

router.post(
  "/initiate",
  authenticate,
  validate(validators.callSchema),
  initiateCall
);
router.get("/history/:userId", authenticate, getCallHistory);

module.exports = router;
