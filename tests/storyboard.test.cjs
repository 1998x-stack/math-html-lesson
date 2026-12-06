const assert=require("node:assert/strict"),test=require("node:test"),{inspect}=require("../scripts/check_storyboard.cjs");
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const fresh=()=>JSON.parse(read("examples/grass-storyboard.json"));
test("14 revised pages align with archived HTML",()=>assert.deepEqual(inspect(fresh(),read("assets/examples/grass/lesson.html")),[]));
test("reject missing goal",()=>{const s=fresh();s.slides[0].goal="";assert.ok(inspect(s).some(x=>x.includes("missing goal")))});
test("reject future dependency",()=>{const s=fresh();s.slides[0].dependencies=[s.slides[1].id];assert.ok(inspect(s).some(x=>x.includes("earlier slide")))});
test("reject duplicate id",()=>{const s=fresh();s.slides[1].id=s.slides[0].id;assert.ok(inspect(s).some(x=>x.includes("duplicate id")))});
test("reject generic repeated question",()=>{const s=fresh();s.slides[1].question=s.slides[0].question;assert.ok(inspect(s).some(x=>x.includes("repeated question")))});
test("reject count mismatch",()=>{const s=fresh();s.slides.pop();assert.ok(inspect(s,read("assets/examples/grass/lesson.html")).some(x=>x.includes("slide count")))});
test("reject title mismatch",()=>{const s=fresh();s.slides[0].title="wrong";assert.ok(inspect(s,read("assets/examples/grass/lesson.html")).some(x=>x.includes("title mismatch")))});
test("reject absent pedagogical criterion",()=>{const s=fresh();delete s.slides[0].successCriterion;assert.ok(inspect(s).some(x=>x.includes("missing successCriterion")))});

test("new-deck practice gate rejects legacy summary when requested",()=>assert.ok(inspect(fresh(),null,{newDeck:true}).some(x=>x.includes("role=practice"))));
test("new-deck practice gate accepts explicitly marked final exercise",()=>{const s=fresh();s.slides.at(-1).role="practice";assert.deepEqual(inspect(s,null,{newDeck:true}),[])});
