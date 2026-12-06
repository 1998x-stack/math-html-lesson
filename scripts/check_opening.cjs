"use strict";
// Declaration-only gate. Actual screenshot and math review remain mandatory.
function inspectOpening(story){
 const x=story?.opening,issues=[],str=v=>typeof v==="string"&&v.trim().length>0,arr=v=>Array.isArray(v)&&v.every(str)&&new Set(v).size===v.length;
 if(!x||typeof x!=="object")return ["missing opening contract"];
 if(typeof x.visualRequired!=="boolean")issues.push("visualRequired must be boolean");
 if(!["exact","schematic","none"].includes(x.mode))issues.push("invalid mode");
 if(!str(x.target)||!str(x.reason))issues.push("missing target or reason");
 if(x.answerHidden!==true)issues.push("answerHidden must be true");
 if(!arr(x.objects)||!arr(x.relations))issues.push("invalid objects/relations");
 if(x.visualRequired===true&&(x.mode==="none"||!x.objects?.length||!x.relations?.length))issues.push("visual required: missing objects, relations or figure mode");
 if(x.visualRequired===false&&x.mode!=="none")issues.push("nonvisual declaration must use none");
 return issues;
}
module.exports={inspectOpening};
if(require.main===module){const fs=require("node:fs");const p=process.argv[2];if(!p){console.error("usage: node scripts/check_opening.cjs storyboard.json");process.exit(2)}const e=inspectOpening(JSON.parse(fs.readFileSync(p,"utf8")));if(e.length){console.error(e.join("\n"));process.exit(1)}console.log("Opening declaration passed; actual default-frame review required.");}
