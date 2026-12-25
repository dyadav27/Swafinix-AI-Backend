// src/config/gemini.js
require("dotenv").config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Export Gemini config
const geminiConfig = {
  model: genAI?.getGenerativeModel({ model: "gemini-2.5-flash" }),
  config: {
    temperature: 0.7,
    maxOutputTokens: 1000,
  },
};

module.exports = geminiConfig;
