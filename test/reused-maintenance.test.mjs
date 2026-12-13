import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';

const newManual=[
 ['Place a hazardous waste bag beside the chamber so the HT4754 UltraSOLV® sponge and Diamond ScrubPAD can be rinsed with DI water.',
  /危害廢棄物袋.*腔室旁.*去離子水.*HT4754.*鑽石研磨墊/u],
 ['Insert the HT1732 UltraSOLV® swab into the center hole of the Degas Heater Assembly to keep moisture out of the heater (See Fig 9).',
  /HT1732.*拭子.*除氣加熱器總成.*中央孔.*避免水分.*圖 9/u],
 ['Using DI water, lightly dampen UltraSOLV® sponge and HT4536D 360 grit diamond ScrubPAD. Ensure items are only lightly dampened and not dripping with DI water (See Fig 6).',
  /去離子水.*海綿.*HT4536D.*360 號鑽石研磨墊.*不可滴水.*圖 6/u],
];
test('reviewed maintenance wording transfers to a new manual without a model call',async()=>{
 const terms=new Map();
 for(const [s,wanted] of newManual){
  let called=0;const p=await renderText(s,terms,async()=>{called++;return s;},{maintenanceContext:true});
  assert.equal(called,0,s);
  assert.equal(p.verifiedProcedure,true,s);
  assert.match(p.text,wanted);
  assert.ok(await verifySavedProcedure(s,p.text,terms,{maintenanceContext:true}));
 }
});
test('do not silently reuse a procedure after a critical value, chemical or condition changes',async()=>{
 for(const s of [newManual[0][0].replace('DI water','IPA'),newManual[1][0].replace('HT1732','HT1750'),newManual[2][0].replace('360','600'),newManual[2][0].replace('and not dripping','and dripping')]){
  const p=await renderText(s,new Map(),async()=>s,{maintenanceContext:true});
  assert.notEqual(p.verifiedProcedure,true,s);
 }
});
test('translation starts from verified wording; does not boot the model until new text needs it',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const importBlock=app.split('async function addFiles')[1].split('async function runBatch')[0];
 assert.doesNotMatch(importBlock,/await prepareEngine\(/);
 assert.match(app,/await renderText\(part,terms,x=>translateOnDemand\(x/);
 assert.match(app,/保留英文，尚未校對/);
});

test('verified corpus terms follow equipment and exact SKU instead of spilling into other manuals',async()=>{
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const docs=(...names)=>[{units:names.map(text=>({text}))}];
 const correctly=reviewedCorpusTerms(docs('AMAT 5500 TxZ Chamber PM','heater well'));
 assert.equal(correctly.get('heater well'),'加熱器凹槽');
 const outside=reviewedCorpusTerms(docs('AMAT Endura Degas Chamber PM','heater well'));
 assert.equal(outside.has('heater well'),false);
 const lam=reviewedCorpusTerms(docs('LAM 4520 Oxide Etch','Foamtec'));
 assert.match(lam.get('ht4580dw-5'),/研磨帶/u);
 assert.equal(lam.has('ht4580dw'),false);
 assert.equal(reviewedCorpusTerms(docs('LAM 4520XLE Oxide Etch','Foamtec')).has('ht4580dw-5'),false);
 assert.equal(reviewedCorpusTerms(docs('KLA Tencor P-7 Profiler')).get('stylus'),'觸針');
 assert.equal(reviewedCorpusTerms(docs('ASML Stepper 3 Operating Procedures')).get('barc'),'底部抗反射塗層');
 assert.equal(reviewedCorpusTerms(docs('ASML PAS5500 Operating Procedures')).get('barc'),'底部抗反射塗層');
 assert.equal(reviewedCorpusTerms(docs('TEL UNITY 2 DRM Chamber')).get('ceramic focus ring'),'陶瓷聚焦環');
});

test('reference-only models, different wafer sizes and suffixes do not import scoped supplies',async()=>{
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs');
 const doc=(...units)=>[{units:units.map(text=>({text}))}];
 assert.equal(reviewedCorpusTerms(doc('AMAT P5000 Chamber PM','Related equipment only: LAM 4520')).size,0);
 assert.equal(reviewedCorpusTerms(doc('300 MM AMAT HDP Chamber PM')).size,0);
 assert.equal(reviewedCorpusTerms(doc('LAM 4520-XLE Oxide Etch Chamber')).size,0);
 assert.ok(reviewedCorpusTerms(doc('AMAT 200MM HDP Chamber PM')).has('ht4536d-10-1'));
 assert.ok(reviewedCorpusTerms(doc('AMAT 5500 TxZ Chamber PM')).has('heater well'));
});
