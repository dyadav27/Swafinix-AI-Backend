const mongoose = require("mongoose");

const callSchema = new mongoose.Schema({
  leadId: { type: mongoose.Schema.Types.ObjectId, ref: "Lead", required: true },
  phoneNumber: { type: String, required: true },
  callId: { type: String, required: true },
  status: {
    type: String,
    enum: ["initiated", "completed", "failed"],
    default: "initiated",
  },
  transcript: { type: String },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Call", callSchema);
