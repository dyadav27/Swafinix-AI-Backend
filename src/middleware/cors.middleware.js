require("dotenv").config();
s;
const cors = require("cors");

const corsOptions = {
  origin: "http://localhost:8080", // Frontend port
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

module.exports = cors(corsOptions);
