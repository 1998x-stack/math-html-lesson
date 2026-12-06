const assert=require("node:assert/strict"),P=require("../assets/components/probability.js");
let rows=P.draws(3,2);assert.deepEqual(rows.map(r=>P.label(r.p)),["3/10","3/10","3/10","1/10"]);
assert.equal(P.label(P.conditional(rows,r=>r.first===0,r=>r.first!==r.second)),"1/2");assert.equal(P.conditional(rows,()=>true,()=>false),null);
for(let r=0;r<=6;r++)for(let b=0;b<=6;b++)for(let rep of [false,true])if(r+b>=(rep?1:2)){let a=P.draws(r,b,rep);assert.equal(P.label(P.event(a,()=>true)),"1");for(let i of [0,1]){let z=a.filter(x=>x.first===i);if(z.length)assert.equal(P.label(z.reduce((s,x)=>P.plus(s,x.p2),P.fraction(0))),"1")}}
for(let n=0;n<=12;n++)for(let p of [0,25,50,75,100]){assert.equal(P.label(P.binomial(n,p).reduce((s,x)=>P.plus(s,x.p),P.fraction(0))),"1");assert.doesNotMatch(P.pmf(n,p),/NaN|Infinity/)}
assert.equal(P.label(P.event(P.draws(3,2,true),r=>r.first===0&&r.second===0)),"9/25");assert.doesNotMatch(P.tree(3,2),/NaN|Infinity/);console.log("probability checks passed");