const test=require('node:test'),assert=require('node:assert/strict'),{inspectOpening}=require('../scripts/check_opening.cjs');
const valid=()=>({opening:{visualRequired:true,mode:'exact',objects:['双曲线','A','B','M','N','l'],relations:['A、B在曲线上','M、N在l上'],target:'求b',reason:'完整情境',answerHidden:true}});
test('valid visual declaration',()=>assert.deepEqual(inspectOpening(valid()),[]));
test('missing opening',()=>assert.ok(inspectOpening({}).length));
test('missing objects',()=>{let x=valid();x.opening.objects=[];assert.ok(inspectOpening(x).length)});
test('missing relation',()=>{let x=valid();x.opening.relations=[];assert.ok(inspectOpening(x).length)});
test('answer leak declaration',()=>{let x=valid();x.opening.answerHidden=false;assert.ok(inspectOpening(x).length)});
test('explicit nonvisual',()=>{let x=valid();Object.assign(x.opening,{visualRequired:false,mode:'none',objects:[],relations:[],reason:'纯代数结构化式子足够'});assert.deepEqual(inspectOpening(x),[])});
