const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema({
  voiceSession: {type:String, unique:true, sparse:true, select:false},
  voiceSummary: String,
  allowFollowUp: Boolean,
  name: String,
  email: String,
  phone: String,
  location: String,
  budget: String,
  score: { type: String, enum: ["Hot", "Warm", "Cold"], default: "Cold" },
  date: { type: Date, default: Date.now },
  status: { type: String, default: "Pending" },
  intent: { type: String, enum: ["Buy", "Sell", "Rent"] },
  city: String,
});

const Lead = mongoose.model("Lead", leadSchema);

module.exports = Lead;
