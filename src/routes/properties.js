const express = require("express");
const { authenticate } = require("../middleware/auth.middleware");
const router = express.Router();
const {router: shortlist, portalSite} = require("./shortlist");
router.use("/saved", shortlist);
const sites = ["housing.com", "99acres.com", "magicbricks.com", "nobroker.in"];

async function search({ area, mode, bhk, budget }, key, retry) {
  const limit = budget >= 1e7 ? budget / 1e7 + " crore" :
    budget >= 1e5 ? budget / 1e5 + " lakh" : budget?.toLocaleString("en-IN");
  const query = retry ? [bhk?.replace("-"," or "), bhk && "BHK", "apartment for", mode==="rent"?"rent":"sale", "in",area,"India", mode==="rent"?"rent /month":"price of Rs"].filter(Boolean).join(" ") : (bhk ? String(bhk).replace("-", " or ") + " BHK " : "") + "flat for " + (mode === "buy" ? "sale" : "rent") +
    " in " + area + " India" + (budget ? " under Rs " + limit : "") + " individual property listing price";
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ query, include_domains: sites, max_results: 20, search_depth: "basic" }),
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error("Tavily HTTP " + response.status);
  return (await response.json()).results || [];
}

function listings(results, { area, bhk, mode, budget }, pages = []) {
  const found = new Map();
  const [low, high = low] = String(bhk || "1-9").split("-").map(Number);
  const bedrooms = new RegExp("\\b[" + low + "-" + high + "][ -]*bhk\\b", "i");
  const local = value => area.toLowerCase().split(/[ ,]+/).every(word => value.includes(word));
  for (const item of results) {
    let url;
    try { url = new URL(item.url); } catch { continue; }
    const site = sites.find(s => url.hostname === s || url.hostname.endsWith("." + s));
    if (!site || url.protocol !== "https:" || url.username || url.password) continue;
    const clean = s => String(s || "").normalize("NFKC").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
    const title = clean(item.title);
    const image = portalSite(item.image) === site ? item.image : "";
    const base = {site, mode, area, url: url.href};
    const text = (title + " " + clean(item.content)).toLowerCase();
    if (!local(text) || (bhk && !bedrooms.test(text))) continue;
    if (!(mode === "rent" ? /\brent(al)?\b/ : /\b(sale|buy|resale)\b/).test(text)) continue;
    const key = url.origin + url.pathname;
    // Prefer an explicit monthly headline over unrelated deposit or sqft amounts.
    const monthly = title.match(/(?:\u20b9|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(k|lakhs?|lacs?)?\s*(?:\/\s*(?:month|mo)|per month)\b/i);
    if (mode === "rent" && monthly && local(title.toLowerCase()) && bedrooms.test(title) &&
        /\brent\b/i.test(title) && !/\b(flats|apartments|properties|starting|from|under|deposit|maintenance|sale|range|onwards)\b/i.test(title) &&
        title.match(/\u20b9|\brs\b|\binr\b/gi)?.length === 1 &&
        title.match(/\b[1-9][ -]*bhk\b/gi)?.length === 1) {
      const price = Math.round(Number(monthly[1].replaceAll(",","")) *
        (monthly[2] ? /^k$/i.test(monthly[2]) ? 1000 : 100000 : 1));
      if (Number.isSafeInteger(price) && price >= 1000 && (!budget || price <= budget) && !found.has(key))
        found.set(key,{...base, price, title:title.slice(0,160), image, detail:clean(item.content).slice(0,280)});
      continue;
    }
    // A portal page can contain several homes. Only quote an explicitly
    // advertised price from a single description, never the page's price range.
    if (mode === "buy") {
      const blocks = String(item.content || "").split(/\n(?=##|[1-9] BHK)/i);
      for (const block of blocks) {
        const snippet = clean(block);
        const offer = snippet.match(/\b(?:price|pricing|cost) of (?:₹|rs\.?)\s*([\d.]+)\s*(cr(?:ore)?|lakh|lac)\b/i);
        if (!offer) continue;
        const context = snippet.slice(0, offer.index).slice(-340);
        if (!local(context.toLowerCase()) || !bedrooms.test(context) ||
            !/\b(flat|apartment)\b/i.test(context) || !/\b(sale|purchase|buy)\b/i.test(context) ||
            /\b(range|starting|onwards|rent)\b/i.test(context)) continue;
        const count = context.match(/\b[1-9][ -]*bhk\b/gi) || [];
        if (count.some(n => n[0] !== count[0][0])) continue;
        const price = Math.round(Number(offer[1]) * (/^cr/i.test(offer[2]) ? 1e7 : 1e5));
        if (!price || (budget && price > budget)) continue;
        const label = count[0] + " apartment in " + area;
        // Different pages can advertise homes at the same price.
        // Keep one price attribution per source page.
        const id = key;
        if (!found.has(id)) found.set(id, {...base, price, title: label, excerpt: true,
          detail: context.replace(/^#+\s*/, "").trim() + " " + offer[0]});
        break;
      }
    }
    if (found.has(key)) continue;
    const prices = [...text.matchAll(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(crores?|cr|lakhs?|lacs?|k)?\b/gi)];
    const match = prices[0];
    const roomCounts = new Set(Array.from(text.matchAll(/\b([1-9])[ -]*bhk\b/gi), m => m[1]));
    if (/\b(flats|properties|apartments|listings|projects|under|below|starting)\b/i.test(title) ||
        roomCounts.size !== 1 || !bedrooms.test(title) ||
        !match || /\b(emi|deposit|per sq|maintenance)\b/i.test(text) ||
        prices.some(p => p[1] !== match[1] || p[2] !== match[2])) {
      if (title && !pages.some(p => p.site === site)) pages.push({ site, title, url: url.href });
      continue;
    }
    if (mode === "rent" && /\/(?:sq|ft)|per square|per day|\/day/i.test(text)) continue;
    const unit = match[2]?.[0];
    const price = Math.round(Number(match[1].replaceAll(",", "")) *
      (unit === "c" ? 1e7 : unit === "l" ? 1e5 : unit === "k" ? 1000 : 1));
    if (!Number.isSafeInteger(price) || (budget && price > budget) || price < (mode === "rent" ? 1000 : 100000)) continue;
    if (!found.has(key)) found.set(key, { ...base, price, title: title.slice(0, 130), image, detail: clean(item.content).slice(0, 280) });
  }
  return [...found.values()].sort((a,b) => a.price - b.price).slice(0, 20);
}

const cache = new Map();
let active = 0;
async function freeSearch(criteria,key,retry) {
  if (active >= 2) throw new Error("Busy");
  active++;
  try {
    const response = await fetch("https://api.tavily.com/usage", {
      headers:{Authorization:"Bearer "+key}, signal:AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error("Usage unavailable");
    const {account} = await response.json();
    if (account?.plan_limit !== 1000 || !Number.isInteger(account.plan_usage) ||
        account.plan_usage >= 900 || account.paygo_usage !== 0)
      throw new Error("Free allowance unavailable");
    return await search(criteria,key,retry);
  } finally { active--; }
}

async function discover(criteria,key,lookup=freeSearch) {
  const raw = await lookup(criteria,key,false);
  const pages = [];
  let results = listings(raw,criteria,pages);
  let expanded = false;
  if (results.length < 3) {
    try {
      const more = await lookup(criteria,key,true);
      results = listings([...raw,...more],criteria,pages);
      expanded = true;
    } catch { /* Preserve first pass if the retry fails. */ }
  }
  return {results,pages,expanded,checkedAt:new Date().toISOString()};
}

router.post("/", authenticate, async (req, res) => {
  const { area, mode, bhk, budget } = req.body;
  if (typeof area !== "string" || !/^[a-z][a-z ,.-]{1,64}$/i.test(area) ||
      !["buy","rent"].includes(mode) || (bhk != null && (!/^[1-9](-[1-9])?$/.test(String(bhk)) ||
        String(bhk)[0] > (String(bhk)[2] || "9"))) ||
      (budget != null && (!Number.isSafeInteger(budget) || budget <= 0))) return res.sendStatus(400);
  const key = process.env.TAVILY_API_KEY;
  if (!key) return res.status(503).json({ code: "SEARCH_NOT_CONFIGURED" });
  try {
    const criteria = {area:area.trim().replace(/ +/g," "),mode,bhk:bhk ? String(bhk) : null,budget:budget || null};
    const id = JSON.stringify(criteria).toLowerCase();
    for (const [k,v] of cache) if (v.expires < Date.now()) cache.delete(k);
    if (!cache.has(id)) {
      if (cache.size >= 100) return res.sendStatus(429);
      const data = discover(criteria,key).catch(err=>{cache.delete(id);throw err;});
      cache.set(id,{data,expires:Date.now()+600000});
    }
    res.json(await cache.get(id).data);
  } catch { res.sendStatus(502); }
});
module.exports = { router, listings, search, discover, freeSearch };
