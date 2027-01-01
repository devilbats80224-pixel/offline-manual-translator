import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {ordinaryRequiredBodyRepairPlan,applyOrdinaryRequiredBodyRepairs} from '../src/ordinary-visual-completion.mjs';
import {renderText} from '../src/core.mjs';
const edition='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899',p=packs.find(x=>x.rawSHA===edition),old='ROPS 平平列';
const lines=p.body[4].lines,ids=lines.flatMap((s,i)=>s==='RPS'?[i]:[]);
test('actual printed RPS diagram labels preserve exact acronym and repair historical wrong current reading before paint',async()=>{
 assert.deepEqual(ids,[17,20]);const body={lines:lines.slice(),result:lines.map((s,i)=>ids.includes(i)?old:s),unresolved:lines.map(()=>false)},terms=new Map();
 const target=projectRequiredTerminology('RPS',old,terms,{nativePageLines:lines,retainHeldReading:true});assert.equal(target,'RPS');
 assert.deepEqual(ordinaryRequiredBodyRepairPlan({body,terms}).map(r=>[r.ordinal,r.target]),ids.map(i=>[i,'RPS']));
 const role=i=>({documentDigest:edition,sourcePage:5,sourceOrdinal:i,nativePageLines:lines,maintenanceContext:true});
 for(const i of ids){assert.ok(printedLiteralPolicy('RPS',role(i)).approved);const reading=await renderText('RPS',terms,()=>assert.fail('exact RPS label tried model'),role(i));assert.equal(reading.text,'RPS');assert.equal(printedLiteralPolicy('RPS',{...role(i),documentDigest:'a'.repeat(64)}).approved,false);}
 assert.equal(printedLiteralPolicy('RPS',{}).approved,false);
 for(const other of [['Internal','RPS','outlet'],lines.map((s,i)=>i===16?'External':s),lines.map((s,i)=>i===8?'Translate RPS now.':s)]){assert.equal(projectRequiredTerminology('RPS',old,terms,{nativePageLines:other}),old);}
 assert.equal(projectRequiredTerminology('RPS label text',old,terms,{nativePageLines:lines}),old);
 const custom=new Map([['RPS','custom']]);custom.userKeys=new Set(['RPS']);assert.equal(projectRequiredTerminology('RPS',old,custom,{nativePageLines:lines}),old);assert.equal(ordinaryRequiredBodyRepairPlan({body,terms:custom}).length,0);
 // No original PDF access: parse independently owned synthetic physical
 // source rows with the exact printed source text, not any prior target ink.
 const view={rotation:0,width:1000,height:1000,transform:[1,0,0,-1,0,1000],viewBox:[0,0,1000,1000]};
 const raw={items:lines.map((str,i)=>({str,dir:'ltr',transform:[12,0,0,12,20+(i%2)*50,970-i*38],width:Math.min(800,str.length*4),height:12,fontName:'f1',hasEOL:true}))};
 const {section}=await extractNativePdfPageText({pg:{rotate:0},raw,view,p:5,OPS:{}});assert.deepEqual(section.units.map(u=>u.orig),lines);
 for(const i of ids)section.units[i].put(old);
 assert.deepEqual(applyOrdinaryRequiredBodyRepairs({body,section,terms,current:()=>true}).map(r=>r.ordinal),ids);
 assert.ok(ids.every(i=>body.result[i]==='RPS'&&section.units[i].tr==='RPS'));assert.equal(applyOrdinaryRequiredBodyRepairs({body,section,terms,current:()=>true}).length,0);
});
