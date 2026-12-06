/* Explicit, safe MathML AST. No expression guessing or runtime TeX parser. */
(function(root){
'use strict';
const NS='http://www.w3.org/1998/Math/MathML';
const tokens=new Set(['mi','mn','mo','mtext']);
const arity={mrow:[1,100],mfrac:[2,2],msup:[2,2],msub:[2,2],msubsup:[3,3],msqrt:[1,1],mroot:[2,2],mover:[2,2],munder:[2,2],munderover:[3,3],mtable:[1,100],mtr:[1,100],mtd:[1,100]};
function validate(n,depth=0){
 if(depth>32||!Array.isArray(n)||typeof n[0]!=='string')throw TypeError('invalid MathML node');
 const [tag,...args]=n;
 if(tokens.has(tag)){if(args.length!==1||typeof args[0]!=='string'||!args[0].trim())throw TypeError('invalid token');return true}
 const a=Object.prototype.hasOwnProperty.call(arity,tag)?arity[tag]:null;if(!a||args.length<a[0]||args.length>a[1])throw TypeError('invalid MathML tag or arity: '+tag);
 if(tag==='mtable'&&args.some(x=>x?.[0]!=='mtr')||tag==='mtr'&&args.some(x=>x?.[0]!=='mtd'))throw TypeError('invalid table nesting');
 args.forEach(c=>validate(c,depth+1));return true;
}
function build(doc,n){const [tag,...args]=n,e=doc.createElementNS(NS,tag);if(tokens.has(tag)){e.textContent=args[0];if(tag==='mi'&&args[0].length>1)e.setAttribute('mathvariant','normal')}else args.forEach(c=>e.append(build(doc,c)));return e}
function render(el,value){if(typeof value==='string'||typeof value==='number'){el.textContent=String(value);return el}if(!Array.isArray(value))throw TypeError('rich text must be a string or array');const frag=el.ownerDocument.createDocumentFragment();for(const part of value){if(typeof part==='string'){frag.append(el.ownerDocument.createTextNode(part));continue}if(!part||typeof part.label!=='string'||!part.label.trim())throw TypeError('math label required');validate(part.math);const m=el.ownerDocument.createElementNS(NS,'math');m.setAttribute('display',part.block?'block':'inline');m.setAttribute('aria-label',part.label);m.append(build(el.ownerDocument,part.math));frag.append(m)}el.replaceChildren(frag);return el}
const api={NS,validate,render};
if(typeof module==='object'&&module.exports)module.exports=api;else root.MathLessonMath=api;
})(typeof globalThis!=='undefined'?globalThis:this);
