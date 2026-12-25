require("dotenv").config();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const admin = require("firebase-admin");
const User = require("../models/User");
const { errorResponse, successResponse } = require("../utils/responseHandler");
const logger = require("../utils/logger");

// Initialize Firebase Admin with env vars
if (!admin.apps.length && process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    }),
  });
}

// Helper: Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
};

// ================= REGISTER =================
const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return errorResponse(res, "User already exists", 400);
    }

    user = new User({
      email,
      password, // User pre-save hook hashes this once
      name,
      type: "User",
    });

    await user.save();

    const token = generateToken(user._id);

    successResponse(
      res,
      {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          type: user.type,
        },
        token,
      },
      "User registered successfully"
    );
  } catch (error) {
    logger.error("Register error:", error);
    errorResponse(res, "Registration failed", 500);
  }
};

// ================= LOGIN ================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return errorResponse(res, "Invalid credentials", 401);
    }

    const token = generateToken(user._id);

    successResponse(
      res,
      {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          type: user.type,
        },
        token,
      },
      "Login successful"
    );
  } catch (error) {
    logger.error("Login error:", error);
    errorResponse(res, "Login failed", 500);
  }
};

// ================= GOOGLE AUTH =================
const googleAuth = async (req, res) => {
  try {
    const { token } = req.body; // Firebase ID token from frontend

    if (!token) {
      return errorResponse(res, "Firebase token missing", 400);
    }

    // Verify Firebase token
    if (!admin.apps.length) return errorResponse(res, "Google sign-in is not configured", 503);
    const decodedToken = await admin.auth().verifyIdToken(token);
    const email = decodedToken.email;
    const name = decodedToken.name || email.split("@")[0];

    // Check if user exists
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        email,
        name,
        password: await bcrypt.hash(Math.random().toString(36).slice(-8), 10),
        type: "User",
      });
      await user.save();
    }

    // Create JWT
    const jwtToken = generateToken(user._id);

    successResponse(
      res,
      {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          type: user.type,
        },
        token: jwtToken,
      },
      "Google login successful"
    );
  } catch (error) {
    logger.error("Google Auth error:", error);
    errorResponse(res, "Google authentication failed", 500);
  }
};

module.exports = { register, login, googleAuth };
