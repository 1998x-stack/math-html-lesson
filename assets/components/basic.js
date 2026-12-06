(function(root){
"use strict";const M=typeof module==="object"&&module.exports?require("./core.js"):root.MathLesson;
function segmentBars(rows,{width=640,height=360}={}){
 if(!Array.isArray(rows)||!rows.length||rows.length>6)throw new RangeError("1–6 rows");
 let max=Math.max(...rows.map(r=>r.parts.reduce((s,p)=>s+M.num(p.value),0)));if(!(max>0)||rows.some(r=>r.parts.some(p=>p.value<0)))throw new RangeError("nonnegative bars with positive max");
 let body="",k=(width-140)/max,dy=(height-30)/rows.length;
 rows.forEach((r,i)=>{let y=22+i*dy,x=110;body+=M.text([100,y+20],r.label,"#263b50","end",14);r.parts.forEach(p=>{let w=p.value*k;body+='<rect x="'+M.fmt(x)+'" y="'+y+'" width="'+M.fmt(w)+'" height="32" rx="2" fill="'+M.esc(p.color||"#86bfa7")+'"/>';if(w>30)body+=M.text([x+w/2,y+21],p.label??p.value,"#17332a","middle",13);x+=w})});return M.svg(body,"按共同尺度绘制的线段图",width,height);
}
function movingPoint(a,b,t){a=M.vector(a,2);b=M.vector(b,2);if(!M.finite(t)||t<0||t>1)throw new RangeError("t in [0,1]");return M.add(a,M.scale(M.sub(b,a),t))}
function triangle(a,b,c,t=.5){a=M.vector(a,2);b=M.vector(b,2);c=M.vector(c,2);let p=movingPoint(b,c,t),xs=[a[0],b[0],c[0]],ys=[a[1],b[1],c[1]],v=M.axes([Math.min(...xs)-1,Math.max(...xs)+1],[Math.min(...ys)-1,Math.max(...ys)+1]);const m=v.map;let body=v.body+M.line(m(a),m(b),"#2563eb",3)+M.line(m(b),m(c),"#2563eb",3)+M.line(m(c),m(a),"#2563eb",3)+M.line(m(a),m(p),"#d97706",2,true);[["A",a],["B",b],["C",c],["P",p]].forEach(([l,q])=>{body+=M.circle(m(q))+M.text(M.add(m(q),[10,-10]),l)});return M.svg(body,"三角形与边上的动点P")}
function decomposition(a,b){a=M.vector(a,2);b=M.vector(b,2);const p=M.project(a,b),r=M.sub(a,p),lim=Math.max(2,...a.map(Math.abs),...p.map(Math.abs),...b.map(Math.abs))+1,v=M.axes([-lim,lim],[-lim,lim]);const m=v.map,o=m([0,0]);return {parallel:p,perpendicular:r,svg:M.svg(v.body+M.arrow(o,m(a),"#2563eb")+M.arrow(o,m(p),"#15803d")+M.arrow(m(p),m(a),"#d97706")+M.line(m(p),m(a),"#d97706",2,true)+M.text(M.add(m(a),[8,-10]),"a")+M.text(M.add(m(p),[8,18]),"投影"),"向量正交分解")}}
const api={segmentBars,movingPoint,triangle,decomposition};if(typeof module==="object"&&module.exports)module.exports=api;else Object.assign(M,api);
})(typeof globalThis!=="undefined"?globalThis:this);