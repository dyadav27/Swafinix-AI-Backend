const mongoose = require("mongoose");
const { authenticate } = require("../middleware/auth.middleware");
const router = require("express").Router();
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, required: true },
  url: String, title: String, price: Number, site: String, excerpt: Boolean,
  mode: String, area: String, detail: String, image: String
}, { timestamps: true });
schema.index({owner: 1, url: 1, price: 1, title: 1}, {unique:true});
const Saved = mongoose.model("SavedProperty", schema);

function portalSite(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.username || u.password) return;
    return ["housing.com", "99acres.com", "magicbricks.com", "nobroker.in"]
      .find(domain => u.hostname === domain || u.hostname.endsWith("." + domain));
  } catch { return; }
}

router.use(authenticate);
router.get("/", async (req,res,next) => {
  try {
    res.json(await Saved.find({owner:req.user.id}).select("-owner -__v").sort({createdAt:-1}).lean());
  } catch (e) { next(e); }
});
router.post("/", async (req,res,next) => {
  const {url,title,price,mode,area,detail,image,excerpt} = req.body;
  const site = portalSite(url);
  if (!site || typeof url !== "string" || url.length > 2048 || !Number.isSafeInteger(price) || price <= 0 ||
      !["buy","rent"].includes(mode) || ![title,area].every(s => typeof s === "string" && s.length && s.length <= 160))
    return res.sendStatus(400);
  const identity = {owner:req.user.id,url,title,price};
  try {
    const saved = await Saved.findOneAndUpdate(identity, {$setOnInsert:{
      ...identity, site, mode, area, excerpt: !!excerpt,
      detail: typeof detail === "string" ? detail.slice(0,360) : "",
      image: typeof image === "string" && image.length <= 2048 && portalSite(image) === site ? image : ""
    }}, {new:true,upsert:true}).select("-owner -__v");
    res.json(saved);
  } catch (e) { next(e); }
});
router.delete("/:id", async (req,res,next) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(400);
  try {
    const deleted = await Saved.deleteOne({_id:req.params.id,owner:req.user.id});
    res.sendStatus(deleted.deletedCount ? 204 : 404);
  } catch (e) { next(e); }
});
module.exports = {router, portalSite, Saved};
