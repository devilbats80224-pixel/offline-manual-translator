import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const rows=[
 ['foamtec-33',12,10,'可能無法有效觸及','可以有效觸及'],
 ['foamtec-34',7,6,'可能無法觸及','無法觸及'],
 ['foamtec-30',6,10,'完成後','完成前'],
 ['yale-kla-p7',7,39,'完成初始化後，再','完成初始化前，先'],
 ['rit-asml',7,22,'切勿傾斜','可傾斜'],
 ['rit-asml',7,23,'完成後','完成前'],
 ['asml-cornell-job-programming',13,1,'才可選取','一律選取'],
 ['amat-p5000-rit-teos',8,20,'每沉積 1um','僅沉積 1um']
];
test('actual complete ordinary paraphrases preserve explicitly paired temporal, modality, direction and conditional meanings',()=>{
 const terms=parseGlossary(glossarySeed);
 for(const [id,p,i,yes,no] of rows){const d=packs.find(q=>q.id===id),b=d.body[p-1],s=b.lines[i],t=projectRequiredTerminology(s,b.result[i],terms,{retainHeldReading:true});assert.ok(t.includes(yes),id+' expected current phrasing');assert.ok(printedNumericInvariant(s,t).exact,id+' numbers');assert.ok(exactBrandOrder(s,t),id+' brands');assert.ok(conditionScreen(s,t),id+' genuine semantic condition');assert.equal(conditionScreen(s,t.replace(yes,no)),false,id+' reversed or missing role');}
});

test('same role admits another actual step and alternate controller while retaining modal/ordering protections',()=>{
 const d=packs.find(q=>q.id==='rit-asml'),r=d.body[4],source=r.lines[13],target=r.result[13];
 assert.ok(conditionScreen(source,target));assert.equal(conditionScreen(source,target.replace('不要傾斜','可以傾斜')),false);
 assert.ok(conditionScreen('Wait for the controller to initialize before selecting a menu option.','等待控制器初始化完成後，再選取功能表選項。'));
 assert.equal(conditionScreen('Wait for the controller to initialize before selecting a menu option.','先選取功能表選項，再等待控制器初始化完成。'),false);
 const terms=parseGlossary(glossarySeed);Object.defineProperty(terms,'userKeys',{value:new Set(['may not reach'])});
 const a='In all areas the UltraSOLV® Sponge may not reach, use the UltraSOLV® Swabs.',b='在 UltraSOLV® 海綿無法觸及的所有區域，使用 UltraSOLV® 棉棒。';
 assert.equal(projectRequiredTerminology(a,b,terms).includes('可能無法'),false);
 assert.equal(conditionScreen(a,b),false);
});
