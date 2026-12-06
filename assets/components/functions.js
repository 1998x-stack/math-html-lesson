(function(root){
"use strict";const M=typeof module==="object"&&module.exports?require("./core.js"):root.MathLesson;
function inDomain(x,intervals){return M.finite(x)&&intervals.some(d=>(d.loClosed?x>=d.lo:x>d.lo)&&(d.hiClosed?x<=d.hi:x<d.hi))}
function validateIntervals(intervals){if(!Array.isArray(intervals)||!intervals.length||intervals.some(d=>typeof d.lo!=="number"||typeof d.hi!=="number"||!(d.lo<d.hi)||!M.finite(d.lo)&&d.loClosed||!M.finite(d.hi)&&d.hiClosed))throw RangeError("invalid intervals");for(let i=1;i<intervals.length;i++)if(intervals[i].lo<intervals[i-1].hi||intervals[i].lo===intervals[i-1].hi&&intervals[i].loClosed&&intervals[i-1].hiClosed)throw RangeError("overlapping intervals")}
function sampledPaths(fn,intervals,xlim,ylim,steps=400){validateIntervals(intervals);if(typeof fn!=="function"||!Number.isInteger(steps)||steps<20||steps>4000||!xlim.every(M.finite)||!ylim.every(M.finite)||xlim[0]>=xlim[1]||ylim[0]>=ylim[1])throw RangeError("invalid plot");let result=[];
for(const d of intervals){let lo=Math.max(d.lo,xlim[0]),hi=Math.min(d.hi,xlim[1]);if(!(lo<hi))continue;let path=[];const flush=()=>{if(path.length>1)result.push(path);path=[]};for(let i=0;i<=steps;i++){let x=i===steps?hi:lo+(hi-lo)*i/steps;if(!inDomain(x,[d])){flush();continue}let y=fn(x);if(!M.finite(y)||y<ylim[0]||y>ylim[1]){flush();continue}if(path.length&&Math.abs(y-path[path.length-1][1])>(ylim[1]-ylim[0])*.45)flush();path.push([x,y])}flush()}return result}
function graph({curves,xlim=[-5,5],ylim=[-4,4],points=[],guides=[],label="函数图像"}){let v=M.axes(xlim,ylim),b=v.body,m=v.map;const [lt,rb]=v.rect;let plot="";
for(const g of guides){plot+=M.line(m(g.a),m(g.b),g.color||"#d97706",2,true)}
for(const c of curves){for(const path of sampledPaths(c.fn,c.intervals,xlim,ylim,c.steps||400)){plot+='<polyline points="'+path.map(p=>m(p).map(M.fmt).join(",")).join(" ")+'" fill="none" stroke="'+M.esc(c.color||"#2563eb")+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'}}
for(const p of points){if(p.xy[0]<xlim[0]||p.xy[0]>xlim[1]||p.xy[1]<ylim[0]||p.xy[1]>ylim[1])continue;let q=m(p.xy);plot+=M.circle(q,5,p.color||"#d97706",Boolean(p.open));if(p.label)plot+=M.text(M.add(q,p.offset||[10,-12]),p.label,p.color||"#263b50","start",14)}
return M.svg(b+'<svg x="'+M.fmt(lt[0])+'" y="'+M.fmt(lt[1])+'" width="'+M.fmt(rb[0]-lt[0])+'" height="'+M.fmt(rb[1]-lt[1])+'" viewBox="'+[lt[0],lt[1],rb[0]-lt[0],rb[1]-lt[1]].map(M.fmt).join(" ")+'" overflow="hidden">'+plot+'</svg>',label)}
const all=[{lo:-Infinity,hi:Infinity}];
function parabola(a,h,k){[a,h,k].forEach(M.num);if(a===0)throw RangeError("a cannot be zero");return {fn:x=>a*(x-h)**2+k,intervals:all}}
function parabolaRoots(a,h,k){parabola(a,h,k);let d=-k/a;if(d<0)return [];if(d===0)return [h];let r=Math.sqrt(d);return [h-r,h+r]}
function reciprocal(h,k){M.num(h);M.num(k);return {fn:x=>x===h?NaN:1/(x-h)+k,intervals:[{lo:-Infinity,hi:h},{lo:h,hi:Infinity}]}}
function piecewiseExample(){return {fn:x=>x<0?x+1:x*x,intervals:[{lo:-Infinity,hi:0},{lo:0,loClosed:true,hi:Infinity}]}}
const api={inDomain,validateIntervals,sampledPaths,graph,all,parabola,parabolaRoots,reciprocal,piecewiseExample};if(typeof module==="object"&&module.exports)module.exports=api;else Object.assign(M,api);
})(typeof globalThis!=="undefined"?globalThis:this);