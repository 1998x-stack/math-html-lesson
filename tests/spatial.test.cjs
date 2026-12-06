const assert=require("node:assert/strict"),S=require("../assets/components/spatial.js");
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
assert.deepEqual(S.planeFoot([1,2,3],[0,0,0],[0,0,2]),[1,2,0]);
close(S.pointPlaneDistance([1,2,3],[0,0,0],[0,0,-2]),3);
close(S.linePlaneAngle([1,1,1],[0,0,1]),35.264389682754654);
close(S.linePlaneAngle([1,0,0],[0,0,1]),0);
close(S.linePlaneAngle([0,0,1],[0,0,1]),90);
close(S.planeAngle([0,0,1],[0,-1,1]),45);
close(S.lineDistance([0,0,0],[1,0,0],[0,1,0],[0,0,1]),1);
close(S.lineDistance([0,0,0],[1,0,0],[0,1,0],[2,0,0]),1);
close(S.lineDistance([0,0,0],[1,0,0],[0,0,0],[0,1,0]),0);
assert.deepEqual(S.closestOnSegment([2,1,0],[0,0,0],[1,0,0]).q,[1,0,0]);
assert.deepEqual(S.closestOnSegment([2,1,0],[0,0,0],[0,0,0]).q,[0,0,0]);
for(const kind of ["projection","planes","skew","segment"])for(const azimuth of [-180,0,90,180]){const svg=S.cubeScene({kind,azimuth,t:.5});assert.match(svg,/^<svg/);assert.doesNotMatch(svg,/NaN|Infinity/)}
assert.throws(()=>S.linePlaneAngle([0,0,0],[0,0,1]),RangeError);console.log("spatial checks passed");
