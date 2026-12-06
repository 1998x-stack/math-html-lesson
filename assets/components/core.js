(function(root){
"use strict";
const finite=x=>typeof x==="number"&&Number.isFinite(x);
const num=x=>{if(!finite(x))throw new TypeError("finite number required");return x};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=x=>Number(num(x).toFixed(5)).toString();
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),scale=(a,k)=>a.map(x=>x*k);
function vector(a,n=3){if(!Array.isArray(a)||a.length!==n||!a.every(finite))throw new TypeError("invalid vector");return a.slice()}
function dot(a,b){if(!Array.isArray(a)||a.length!==b.length||!a.every(finite)||!b.every(finite))throw new TypeError("invalid vectors");return a.reduce((s,x,i)=>s+x*b[i],0)}
const norm=a=>Math.hypot(...a);
function cross(a,b){a=vector(a);b=vector(b);return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function project(a,b){const den=dot(b,b);if(den===0)throw new RangeError("zero direction");return scale(b,dot(a,b)/den)}
function svg(body,label,w=640,h=360){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+num(w)+' '+num(h)+'" role="img" aria-label="'+esc(label)+'" class="math-svg">'+body+'</svg>'}
function line(a,b,color="#64748b",width=2,dash=false){return '<line x1="'+fmt(a[0])+'" y1="'+fmt(a[1])+'" x2="'+fmt(b[0])+'" y2="'+fmt(b[1])+'" stroke="'+esc(color)+'" stroke-width="'+num(width)+'" stroke-linecap="round"'+(dash?' stroke-dasharray="6 5"':'')+'/>'}
function text(p,s,color="#263b50",anchor="middle",size=16){return '<text x="'+fmt(p[0])+'" y="'+fmt(p[1])+'" fill="'+esc(color)+'" text-anchor="'+esc(anchor)+'" font-size="'+num(size)+'" font-family="system-ui,sans-serif">'+esc(s)+'</text>'}
function circle(p,r=4,color="#2563eb",open=false){return '<circle cx="'+fmt(p[0])+'" cy="'+fmt(p[1])+'" r="'+num(r)+'" fill="'+(open?"#fff":esc(color))+'" stroke="'+esc(color)+'" stroke-width="2"/>'}
function arrow(a,b,color="#2563eb"){const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);if(n<1e-8)return circle(a,3,color);const u=[dx/n,dy/n],v=[-u[1],u[0]],p=sub(b,scale(u,10));return line(a,b,color,3)+line(b,add(p,scale(v,5)),color,3)+line(b,sub(p,scale(v,5)),color,3)}
function axes(xlim,ylim,w=640,h=360,pad=42){
 if(![...xlim,...ylim,w,h,pad].every(finite)||xlim[1]<=xlim[0]||ylim[1]<=ylim[0]||w<=2*pad||h<=2*pad)throw new RangeError("invalid viewport");
 // Equal unit scales keep angles and geometric shape honest.
 const k=Math.min((w-2*pad)/(xlim[1]-xlim[0]),(h-2*pad)/(ylim[1]-ylim[0]));
 const cx=(xlim[0]+xlim[1])/2,cy=(ylim[0]+ylim[1])/2;
 const map=([x,y])=>[w/2+(x-cx)*k,h/2-(y-cy)*k];
 let body="";
 if(ylim[0]<=0&&ylim[1]>=0)body+=arrow(map([xlim[0],0]),map([xlim[1],0]),"#94a3b8")+text(add(map([xlim[1],0]),[12,18]),"x");
 if(xlim[0]<=0&&xlim[1]>=0)body+=arrow(map([0,ylim[0]]),map([0,ylim[1]]),"#94a3b8")+text(add(map([0,ylim[1]]),[-14,-4]),"y");
 for(let x=Math.ceil(xlim[0]);x<=xlim[1]&&xlim[1]-xlim[0]<=24;x++)if(x!==0&&ylim[0]<=0&&ylim[1]>=0){let p=map([x,0]);body+=line(add(p,[0,-3]),add(p,[0,3]))+text(add(p,[0,17]),x,"#64748b","middle",12)}
 for(let y=Math.ceil(ylim[0]);y<=ylim[1]&&ylim[1]-ylim[0]<=24;y++)if(y!==0&&xlim[0]<=0&&xlim[1]>=0){let p=map([0,y]);body+=line(add(p,[-3,0]),add(p,[3,0]))+text(add(p,[-12,4]),y,"#64748b","end",12)}
 return {map,body,k,w,h,rect:[map([xlim[0],ylim[1]]),map([xlim[1],ylim[0]])]};
}
const api={finite,num,clamp,esc,fmt,vector,add,sub,scale,dot,norm,cross,project,svg,line,text,circle,arrow,axes};
if(typeof module==="object"&&module.exports)module.exports=api;else root.MathLesson=api;
})(typeof globalThis!=="undefined"?globalThis:this);