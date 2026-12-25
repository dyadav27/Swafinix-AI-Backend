require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/auth.routes");
const chatRoutes = require("./routes/chat.routes");
const callRoutes = require("./routes/call.routes");
const leadRoutes = require("./routes/lead.routes");
const webhookRoutes = require("./routes/webhook.routes");

const errorHandler = require("./middleware/errorHandler");
const rateLimiter = require("./middleware/rateLimiter.middleware");
const logger = require("./utils/logger");

const app = express();

// ----------------------
// Middleware
// ----------------------
app.use(helmet());

app.use(
  cors({
    origin: process.env.NODE_ENV === "production"
      ? (process.env.FRONTEND_URL || "https://swafinix.vercel.app").split(",").map(url => url.trim())
      : ["https://swafinix.vercel.app", "http://localhost:8080"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  morgan("combined", {
    stream: { write: (message) => logger.info(message.trim()) },
  })
);

if (process.env.RENDER === "true") app.set("trust proxy", 1);
app.get("/ready", (req, res) => {
  const connected = require("mongoose").connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ ready: connected });
});
app.use(rateLimiter);

// ----------------------
// Routes
// ----------------------
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
if (process.env.NODE_ENV !== "production") app.use("/api/call", callRoutes);
app.use("/api/lead", leadRoutes);
app.use("/api/properties", require("./routes/properties").router);

// Vapi → Gemini webhook endpoint
if (process.env.NODE_ENV !== "production") app.use("/api/webhook", webhookRoutes);

// ----------------------
// Health check
// ----------------------
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
  });
});

// ----------------------
// Error handling
// ----------------------
app.use(errorHandler);

module.exports = app;
