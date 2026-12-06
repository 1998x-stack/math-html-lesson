(function(root){
"use strict";const M=typeof module==="object"&&module.exports?require("./core.js"):root.MathLesson;
function planeFoot(p,q,n){p=M.vector(p);q=M.vector(q);n=M.vector(n);return M.sub(p,M.project(M.sub(p,q),n))}
function pointPlaneDistance(p,q,n){return M.norm(M.sub(p,planeFoot(p,q,n)))}
function linePlaneAngle(v,n){v=M.vector(v);n=M.vector(n);let den=M.norm(v)*M.norm(n);if(!den)throw new RangeError("nonzero direction and normal required");return Math.asin(M.clamp(Math.abs(M.dot(v,n))/den,0,1))*180/Math.PI}
function planeAngle(n,m){n=M.vector(n);m=M.vector(m);let den=M.norm(n)*M.norm(m);if(!den)throw new RangeError("nonzero normals required");return Math.acos(M.clamp(Math.abs(M.dot(n,m))/den,0,1))*180/Math.PI}
function lineDistance(p,u,q,v){p=M.vector(p);q=M.vector(q);u=M.vector(u);v=M.vector(v);if(!M.norm(u)||!M.norm(v))throw new RangeError("zero direction");let c=M.cross(u,v),d=M.sub(q,p);return M.norm(c)<1e-12*M.norm(u)*M.norm(v)?M.norm(M.sub(d,M.project(d,u))):Math.abs(M.dot(d,c))/M.norm(c)}
function closestOnSegment(p,a,b){p=M.vector(p);a=M.vector(a);b=M.vector(b);const d=M.sub(b,a),den=M.dot(d,d),t=den?M.clamp(M.dot(M.sub(p,a),d)/den,0,1):0,q=M.add(a,M.scale(d,t));return {t,q,distance:M.norm(M.sub(p,q))}}
function camera(azimuth=35,elevation=22){M.num(azimuth);M.num(elevation);const a=azimuth*Math.PI/180,e=elevation*Math.PI/180;return p=>{let [x,y,z]=M.sub(M.vector(p),[.5,.5,.5]);let u=x*Math.cos(a)-y*Math.sin(a),v=x*Math.sin(a)+y*Math.cos(a);return [320+155*u,178+155*(v*Math.sin(e)-z*Math.cos(e))]}}
const vertices=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
function cubeScene({azimuth=35,elevation=22,kind="projection",t=.6}={}){
 const map=camera(azimuth,elevation),P=(p)=>map(p),seg=(a,b,c,w=3,d=false)=>M.line(P(a),P(b),c,w,d),mark=(p,label,c="#2563eb",offset=[8,-8])=>M.circle(P(p),4,c)+M.text(M.add(P(p),offset),label,c,"start",15);
 function face(ps,c){return '<polygon points="'+ps.map(p=>P(p).map(M.fmt).join(",")).join(" ")+'" fill="'+M.esc(c)+'" fill-opacity=".15" stroke="'+M.esc(c)+'" stroke-width="1.5"/>'}
 let b=face(vertices.slice(0,4),"#15803d");if(kind==="planes")b+=face([vertices[0],vertices[1],vertices[6],vertices[7]],"#d97706");
 // Wireframe is intentional: all edges are visible. Dashes denote auxiliary lines, not occlusion.
 for(const [i,j] of edges)b+=seg(vertices[i],vertices[j],"#8c9bab",1.7);
 if(kind==="projection"){if(!M.finite(t)||t<0||t>1)throw new RangeError("t in [0,1]");let p=[t,t,t],h=planeFoot(p,[0,0,0],[0,0,1]);b+=seg(vertices[0],vertices[6],"#2563eb",3)+seg(vertices[0],vertices[2],"#15803d",3)+seg(p,h,"#d97706",3,true)+mark(p,"P","#2563eb")+mark(h,"H","#d97706")+mark(vertices[0],"A","#263b50",[-18,16])+mark(vertices[6],"G");}
 else if(kind==="planes"){b+=seg(vertices[0],vertices[1],"#263b50",4)+seg(vertices[0],vertices[3],"#15803d",3)+seg(vertices[0],vertices[7],"#d97706",3)+mark(vertices[0],"A","#263b50",[-18,18])+mark(vertices[3],"D","#15803d")+mark(vertices[7],"H","#d97706");}
 else if(kind==="skew"){b+=seg(vertices[0],vertices[1],"#2563eb",4)+seg(vertices[3],vertices[7],"#15803d",4)+seg(vertices[0],vertices[3],"#d97706",4,true)+mark(vertices[0],"A","#263b50",[-18,15])+mark(vertices[3],"D","#d97706")+mark(vertices[1],"B")+mark(vertices[7],"H","#15803d");}
 else if(kind==="segment"){if(!M.finite(t)||t<0||t>1)throw new RangeError("t in [0,1]");let p=[t,0,0],q=[.5,1,1];b+=seg(vertices[0],vertices[1],"#15803d",4)+seg(p,q,"#2563eb",3)+seg([.5,0,0],q,"#d97706",2,true)+mark(p,"P")+mark(q,"Q")+mark([.5,0,0],"H","#d97706");}
 else throw new RangeError("unknown scene");
 return M.svg(b,"可旋转的单位正方体线框；颜色区分数学对象");
}
const api={planeFoot,pointPlaneDistance,linePlaneAngle,planeAngle,lineDistance,closestOnSegment,camera,cubeScene};if(typeof module==="object"&&module.exports)module.exports=api;else Object.assign(M,api);
})(typeof globalThis!=="undefined"?globalThis:this);