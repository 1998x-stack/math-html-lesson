"use strict";
// Structural contract checks. Deliberately not a mathematical/pedagogical proof.
function inspect(story, html=null, options={}) {
  const issues=[], seen=new Set(), questions=new Set();
  if(!story || typeof story.title!=="string" || !story.title.trim() || !Array.isArray(story.slides) || !story.slides.length) return ["invalid storyboard"];
  const fields=["id","title","goal","entry","question","visual","exit","teacher"];
  for(const [i,s] of story.slides.entries()){
    const tag="slide "+(i+1);
    if(!s || typeof s!=="object"){issues.push(tag+": invalid object");continue}
    for(const k of fields)if(typeof s[k]!=="string"||!s[k].trim())issues.push(tag+": missing "+k);
    if(seen.has(s.id))issues.push(tag+": duplicate id");
    if(!Array.isArray(s.dependencies))issues.push(tag+": missing dependencies");
    else {
      if(new Set(s.dependencies).size!==s.dependencies.length)issues.push(tag+": duplicate dependency");
      for(const d of s.dependencies)if(!seen.has(d))issues.push(tag+": dependency is not an earlier slide: "+d);
    }
    if(!Array.isArray(s.reveal)||!s.reveal.length||s.reveal.some(x=>typeof x!=="string"||!x.trim()))issues.push(tag+": empty reveal");
    if(typeof s.question==="string"){
      const q=s.question.trim();
      if(questions.has(q))issues.push(tag+": repeated question (review or differentiate the task)");
      questions.add(q);
    }
    for(const k of ["misconception","successCriterion"])if(story.version==="2.5"&&(typeof s[k]!=="string"||!s[k].trim()))issues.push(tag+": missing "+k);
    if(s.visualMode!==undefined&&!["exact","schematic"].includes(s.visualMode))issues.push(tag+": invalid visualMode");
    seen.add(s.id);
  }
  if(options.newDeck && story.slides.at(-1)?.role!=="practice")issues.push("new deck must end with role=practice");
  if(html!==null){
    const titles=[...html.matchAll(/<section\b[^>]*\bdata-title=["']([^"']+)["']/gi)].map(m=>m[1]);
    if(titles.length!==story.slides.length)issues.push("static HTML slide count differs: "+titles.length+" vs "+story.slides.length);
    else titles.forEach((t,i)=>{if(t!==story.slides[i]?.title)issues.push("static HTML title mismatch at slide "+(i+1))});
  }
  return issues;
}
if(typeof module==="object")module.exports={inspect};
if(typeof require==="function"&&require.main===module){
  const fs=require("node:fs");
  const args=process.argv.slice(2), newDeck=args.includes('--new-deck');
  const [file,html]=args.filter(a=>a!=='--new-deck');
  if(!file){console.error("Usage: node scripts/check_storyboard.cjs storyboard.json [static-deck.html] [--new-deck]");process.exit(2)}
  const errors=inspect(JSON.parse(fs.readFileSync(file,"utf8")),html?fs.readFileSync(html,"utf8"):null,{newDeck});
  if(errors.length){console.error(errors.join("\n"));process.exit(1)}
  console.log("Storyboard structure passed (not a mathematical or visual review).");
}
