import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {renderText,verifySavedProcedure,parseGlossary,glossarySeed} from '../src/core.mjs';
const cases=[['foamtec-22',14,'> 4 小時'],['foamtec-22',16,'2 小時'],['foamtec-28',15,'1 小時'],['foamtec-28',17,'<1 小時']];
test('actual publisher durations remove only redundant typed unit while preserving printed quantity and operator',()=>{
 for(const [id,i,expected] of cases){const b=packs.find(p=>p.id===id).body[0],source=b.lines[i],old=b.result[i],r=projectRequiredTerminology(source,old);assert.ok(r.includes(expected),id+' '+i);assert.doesNotMatch(r,/hours?（小時）/iu);assert.ok(printedNumericInvariant(source,r).exact);assert.equal(projectRequiredTerminology(source,r),r);}
 const b=packs.find(p=>p.id==='foamtec-22').body[0],source=b.lines[13]+' '+b.lines[14],old=b.result[13]+b.result[14];assert.ok(projectRequiredTerminology(source,old).includes('> 4 小時'));
});
test('depth-clean role shares actual AMAT and LAM maintenance title context, not unrelated super-clean name',async()=>{
 for(const [id,i] of [['foamtec-31',5],['foamtec-18',4]]){const b=packs.find(p=>p.id===id).body[0],s=b.lines[i],terms=parseGlossary(glossarySeed),ctx={nativePageLines:b.lines,maintenanceContext:true};assert.equal(readApprovedDomainRelation(s,b.lines),'深度清潔');assert.equal((await renderText(s,terms,()=>assert.fail('no provider'),ctx)).text,'深度清潔');assert.equal(await verifySavedProcedure(s,'深度清潔',terms,ctx),true);assert.equal(readApprovedDomainRelation(s,[s]),null);}
});
test('printed IDs, quoted controls, unmatched quantities and explicit user terms remain unchanged',()=>{
 const target='作業時間 4 hours（小時）。';
 for(const s of ['Model 4 hours','Select “4 hours”','Label: 4 hours','Wait 5 hours','Wait 4 hours; wait 4 hours'])assert.equal(projectRequiredTerminology(s,target),target,s);
 assert.equal(projectRequiredTerminology('Wait > 4 hours','作業時間 < 4 hours（小時）。'),'作業時間 < 4 hours（小時）。');
 const terms=new Map([['hours','時數']]);Object.defineProperty(terms,'userKeys',{value:new Set(['hours'])});assert.equal(projectRequiredTerminology('Wait 4 hours',target,terms),target);
 assert.equal(projectRequiredTerminology('Wait 4.5 hours','等待 4.5 hours（小時）。'),'等待 4.5 小時。');
 const b=packs.find(p=>p.id==='foamtec-31').body[0],wrong=b.lines.slice();wrong[7]=wrong[7].replace('LAM 9600','LAM 9999');
 assert.equal(readApprovedDomainRelation(b.lines[5],wrong),null);
});


test('physical figure source removes only a redundant generic translated component spelling, not a printed UI control',()=>{
 const pack=packs.find(x=>x.id==='foamtec-07').body[6];const terms=parseGlossary(glossarySeed);for(const i of [9,10]){const source=pack.lines[i],old=pack.result[i],next=projectRequiredTerminology(source,old,terms,{nativePageLines:pack.lines});assert.notEqual(next,old);assert.doesNotMatch(next,/slit valve|Degas chamber/iu);assert.ok(printedNumericInvariant(source,next).exact);}
 const s='Fig 7: Click the Degas Chamber button',t='圖 7：點選除氣腔室（Degas Chamber）按鈕';assert.equal(projectRequiredTerminology(s,t,terms,{nativePageLines:[s]}),t);
});
