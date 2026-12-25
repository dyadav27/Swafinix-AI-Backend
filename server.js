require("dotenv").config({ path: ".env.local" });
require("dotenv").config();

const mongoose = require("mongoose"); // ✅ Add this

const app = require("./src/app");
const logger = require("./src/utils/logger");
const { connectDB } = require("./src/config/database");

const PORT = process.env.PORT || 8000;

// Graceful shutdown handler
const gracefulShutdown = async (server) => {
  logger.info("Received shutdown signal. Closing server...");
  try {
    await server.close();
    logger.info("Server closed successfully");
    await mongoose.connection.close();
    logger.info("MongoDB connection closed");
    process.exit(0);
  } catch (error) {
    logger.error("Error during shutdown:", error);
    process.exit(1);
  }
};

async function startServer() {
  try {
    // Connect to MongoDB
    if (!process.env.JWT_SECRET || !process.env.MONGODB_URI)
      throw new Error("Set MONGODB_URI and JWT_SECRET before starting the API.");
    if (process.env.NODE_ENV === "production" && !process.env.MONGODB_URI.startsWith("mongodb+srv://"))
      throw new Error("Production requires the Atlas SRV connection string.");
    await connectDB();
    logger.info("MongoDB connected successfully");

    // Start the server
    const server = app.listen(PORT, () => {
      logger.info(
        `Server is running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`
      );
    });

    // Handle process termination
    process.on("SIGTERM", () => gracefulShutdown(server));
    process.on("SIGINT", () => gracefulShutdown(server));

    // Handle uncaught exceptions
    process.on("uncaughtException", (error) => {
      logger.error("Uncaught Exception:", error);
      gracefulShutdown(server);
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (reason, promise) => {
      logger.error("Unhandled Rejection at:", promise, "reason:", reason);
      gracefulShutdown(server);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

