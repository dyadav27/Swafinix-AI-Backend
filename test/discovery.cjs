const assert = require("node:assert/strict");
const {discover,listings,freeSearch} = require("../src/routes/properties");
const q = {area:"Powai",mode:"rent",bhk:"2",budget:80000};
const one = {title:"2 BHK flat for rent in Powai @ INR 80000/month",url:"https://housing.com/home",content:"INR 90/sqft. Deposit INR 200000"};
async function run(){
  assert.equal(listings([one],q)[0].price,80000);
  assert.equal(listings([one],{...q,budget:79000}).length,0);
  const calls=[];
  const found=await discover(q,"",async (_,key,retry)=>{
    calls.push(retry);
    return retry ? [{...one,url:one.url+"?utm_source=test"}, {...one,url:"https://nobroker.in/flat",title:one.title.replace("80000","72000")}] : [one];
  });
  assert.deepEqual(calls,[false,true]);
  assert.deepEqual(found.results.map(r=>r.price),[72000,80000]);
  const prior=global.fetch;
  global.fetch=async()=>({ok:true,json:async()=>({account:{plan_limit:1000,plan_usage:900,paygo_usage:0}})});
  try { await assert.rejects(freeSearch(q,""),/allowance/); } finally {global.fetch=prior;}
  console.log("PASS discovery, deduplication, hard budget and credit guard");
}
run().catch(e=>{console.error(e);process.exitCode=1});
