const Lead = require("../models/Lead");
const User = require("../models/User");
const Joi = require("joi");

const schema = Joi.object({
  share: Joi.valid(true).required(),
  session: Joi.string().guid().required(),
  intent: Joi.string().valid("Buy","Rent","Sell").required(),
  area: Joi.string().trim().min(2).max(64).required(),
  city: Joi.string().trim().max(64).allow(""),
  bedrooms: Joi.string().pattern(/^[1-9](-[1-9])?$/).allow(""),
  budget: Joi.number().integer().min(1000).max(10000000000).allow(null),
  timeline: Joi.string().valid("Within 3 months","Within 6 months","Within a year","Later","Unspecified").required(),
  amenities: Joi.array().items(Joi.string().valid("Gym","Security","Parking","Pool","Play area","Lift")).unique().max(6).required(),
  allowFollowUp: Joi.boolean().required()
});

module.exports = async (req,res,next) => {
  const {value:v,error} = schema.validate(req.body,{convert:false});
  if (error) return res.status(400).json({message:"Check your preferences and sharing consent."});
  try {
    const user = await User.findById(req.user.id).select("name email");
    if (!user) return res.sendStatus(401);
    const identity = {voiceSession: user.id + ":" + v.session};
    const budget = v.budget ? "₹" + v.budget.toLocaleString("en-IN") + (v.intent === "Rent" ? "/month" : "") : "Unspecified";
    const score = v.allowFollowUp && v.timeline === "Within 3 months" && v.budget ? "Hot" :
      v.allowFollowUp || (v.budget && v.timeline !== "Unspecified") ? "Warm" : "Cold";
    const voiceSummary = [v.intent, v.bedrooms && v.bedrooms + " BHK", v.area, budget, v.timeline,
      ...v.amenities].filter(Boolean).join(" · ");
    const doc = {...identity, voiceSummary, score, budget, intent:v.intent, location:v.area, city:v.city || "",
      allowFollowUp:v.allowFollowUp, status:v.allowFollowUp ? "Pending" : "No follow-up",
      name:v.allowFollowUp ? user.name : "Voice enquiry", email:v.allowFollowUp ? user.email : ""};
    const lead = await Lead.findOneAndUpdate(identity,{$setOnInsert:doc},{upsert:true,new:true,runValidators:true});
    res.json({summary:lead.voiceSummary,allowFollowUp:lead.allowFollowUp});
  } catch (e) {next(e);}
};
