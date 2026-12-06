const assert=require('node:assert/strict'),test=require('node:test'),M=require('../assets/components/mathml.js');
test('valid native MathML structures',()=>{for(const a of [['mfrac',['mn','1'],['msqrt',['mn','2']]],['msub',['mi','x'],['mn','1']],['mover',['mi','AB'],['mo','→']],['mtable',['mtr',['mtd',['mn','1']]]]])assert.equal(M.validate(a),true)});
test('reject raw HTML, wrong arity and malformed tables',()=>{for(const a of [['script','x'],['constructor'],['__proto__'],['mfrac',['mn','1']],['mi',''],['mtable',['mi','x']],['mrow','<img>']])assert.throws(()=>M.validate(a),TypeError)});
