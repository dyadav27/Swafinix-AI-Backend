const express = require("express");
const {
  register,
  login,
  googleAuth,
} = require("../controllers/auth.controller");
const { validate } = require("../middleware/validation.middleware");
const { validators } = require("../utils/validators");

const router = express.Router();

router.post("/register", validate(validators.registerSchema), register);
router.post("/login", validate(validators.loginSchema), login);
router.post("/google", googleAuth); // ✅ Now correctly passes the function

module.exports = router;
