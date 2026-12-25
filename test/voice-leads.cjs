const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const express = require("express");
const jwt = require("jsonwebtoken");
const {once} = require("node:events");
const User = require("../src/models/User");
const Lead = require("../src/models/Lead");
process.env.JWT_SECRET = crypto.randomUUID();
const { listings, router: properties } = require("../src/routes/properties");
const app = express();
app.use(express.json());
app.use("/lead/properties",properties);
app.use("/lead",require("../src/routes/lead.routes"));

async function run() {
  await mongoose.connect("mongodb://127.0.0.1:27017/swafinix_test_" + crypto.randomUUID().replaceAll("-",""));
  const server = app.listen(0,"127.0.0.1");
  try {
    await once(server,"listening");
    await Lead.init();
    const create = async type => {
      const user = await User.create({name:type,type,email:type.toLowerCase()+"@example.com",password:crypto.randomUUID()});
      return jwt.sign({id:user.id},process.env.JWT_SECRET);
    };
    const admin = await create("Admin"), user = await create("User");
    const request = (token, path="", method="GET", body) => fetch("http://127.0.0.1:"+server.address().port+"/lead"+path,{
      method,headers:{authorization:token?"Bearer "+token:"","content-type":"application/json"},body:JSON.stringify(body)
    });
    assert.equal((await request()).status,401);
    assert.equal((await request(user)).status,403);
    const added = await (await request(admin,"","POST",{name:"Example",email:"example@example.com"})).json();
    assert.ok(added._id);
    assert.equal((await request(user,"/"+added._id,"DELETE")).status,403);
    const edited = await (await request(admin,"/"+added._id,"PUT",{location:"Pune"})).json();
    assert.equal(edited.location,"Pune");
    assert.equal((await request(admin,"/"+added._id,"DELETE")).status,200);
    console.log("PASS: admin access, create, update, delete and user isolation");
    const query = {area:"Ghatkopar",mode:"buy",bhk:"1-2",budget:30000000};
    const listing = {title:"Flats in Ghatkopar for sale",url:"https://www.magicbricks.com/example",
      content:"2 BHK flat for sale in Ghatkopar West available at price of ₹1.25 Cr (₹20,000/sqft)"};
    const cards = listings([listing, listing, {...listing,url:"https://fakehousing.com/example"}],query);
    assert.equal(cards.length,1);
    assert.equal(cards[0].price,12500000);
    assert.equal(listings([listing],{...query,budget:10000000}).length,0);
    assert.equal(listings([listing],{...query,bhk:"3"}).length,0);
    assert.equal(listings([listing],{...query,bhk:null,budget:null}).length,1);
    const single = {...listing,title:"2 BHK for sale in Ghatkopar",content:"2 BHK flat for sale in Ghatkopar available at price of ₹1.25 Cr"};
    assert.equal(listings([single],query).length,1);
    assert.equal(listings([single,{...single,url:single.url+"?ref=duplicate"}],query).length,1);
    assert.equal(listings([single,{...single,url:"https://housing.com/other"}],query).length,2);
    assert.equal(listings([{...single,content:"1 BHK and 2 BHK flat for sale in Ghatkopar available at price of ₹1.25 Cr"}],query).length,0);
    console.log("PASS: same-price homes, duplicate excerpts, conflicting bedroom counts");
    const saved = "/properties/saved";
    for (let i=0;i<2;i++) assert.equal((await request(user,saved,"POST",cards[0])).status,200);
    const homes = await (await request(user,saved)).json();
    assert.equal(homes.length,1);
    assert.equal((await (await request(admin,saved)).json()).length,0);
    assert.equal((await request(admin,saved+"/"+homes[0]._id,"DELETE")).status,404);
    assert.equal((await request(user,saved+"/"+homes[0]._id,"DELETE")).status,204);
    console.log("PASS: price, BHK, optional filters, duplicate removal and private saved homes");
    const draft = {session:crypto.randomUUID(),area:"Ghatkopar",city:"Mumbai",intent:"Buy",bedrooms:"1-2",
      timeline:"Within a year",amenities:["Security","Gym"],budget:30000000,allowFollowUp:false};
    const send = data => request(user,"/voice","POST",data);
    assert.equal((await send(draft)).status,400);
    draft.share=true;
    assert.equal((await send({...draft,transcript:"private"})).status,400);
    assert.equal((await send(draft)).status,200);
    assert.equal((await send(draft)).status,200);
    const leads = await (await request(admin)).json();
    assert.equal(leads.length,1);
    assert.equal(leads[0].email,"");
    assert.equal(leads[0].voiceSession,undefined);
    assert.equal(leads[0].status,"No follow-up");
    assert.match(leads[0].voiceSummary,/Gym/);
    assert.equal((await request(admin,"/"+leads[0]._id,"PUT",{status:"Contacted"})).status,400);
    assert.equal((await send({...draft,session:crypto.randomUUID(),timeline:"Within 3 months",allowFollowUp:true})).status,200);
    const hot = await Lead.findOne({score:"Hot"});
    assert.equal(hot.email,"user@example.com");
    console.log("PASS: consent, summary, deduplication, no-contact, qualification");
  } finally {
    server.close();
    if (/^swafinix_test_[a-f0-9]{32}$/.test(mongoose.connection.name)) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}
run().catch(e=>{console.error(e.message);process.exitCode=1});
