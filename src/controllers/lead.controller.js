const Lead = require("../models/Lead");

// GET /api/leads?intent=&budget=&city=
exports.getLeads = async (req, res) => {
  try {
    const { intent, budget, city } = req.query;
    const filter = {};
    if (intent) filter.intent = intent;
    if (budget) filter.budget = budget;
    if (city) filter.city = city;

    const leads = await Lead.find(filter).sort({ date: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/leads
exports.createLead = async (req, res) => {
  try {
    const leadData = fields(req.body);
    const lead = new Lead(leadData);
    await lead.save();
    res.status(201).json(lead);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.deleteLead = async (req, res) => {
  try {
    const leadId = req.params.id;
    const lead = await Lead.findByIdAndDelete(leadId);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};const editable = ["name","phone","email","location","budget","score","status","intent","city","date"];
function fields(body) {
  return Object.fromEntries(editable.filter(key => typeof body[key] === "string")
    .map(key => [key, body[key].trim()]));
}
exports.updateLead = async (req, res) => {
  try {
    const changes = fields(req.body);
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.sendStatus(404);
    if (lead.voiceSummary && !lead.allowFollowUp && changes.status && changes.status !== lead.status)
      return res.status(400).json({error:"Follow-up was not requested."});
    lead.set(changes);
    await lead.save();
    res.json(lead);
  } catch { res.sendStatus(400); }
};
