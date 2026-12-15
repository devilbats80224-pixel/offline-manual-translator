import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import {detectCorrectionScope} from '../src/translation-memory.mjs';
const same=detectCorrectionScope([{units:[{text:'AMAT P5000 PE-CVD SOP'}]}],'fab');
const other=detectCorrectionScope([{units:[{text:'P5000 Chamber A TEOS SOP'}]}],'fab');
const source='Once the etch is complete, transfer the wafers back into the cassette.';
const translation='蝕刻完成後，將這些晶圓移回晶圓盒。';
const proposal={scope:same,source,translation,page:1,unit:0};
const proof=async(a,b)=>a===source&&b===translation;
test('the end-of-document flow must write a separate reusable library',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/await learnFinishedJob\(job\)/u);
});
test('a completed validated sentence is stored without English source or a manual file',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 const saved=await m.learnFinishedTranslations([], [proposal],{completed:true,verify:proof});
 assert.equal(saved.length,1);
 const snapshot=m.serializeAutomaticMemory(saved);
 assert.ok(!snapshot.includes(source));
 assert.ok(!snapshot.includes('.pdf'));
 const loaded=m.readAutomaticMemory(snapshot);
 assert.equal(await m.getAutomaticTranslation(loaded,same,source,proof),translation);
 assert.equal(await m.getAutomaticTranslation(loaded,other,source,proof),null);
 assert.equal(await m.getAutomaticTranslation(loaded,same,source.replace('complete','not complete'),proof),null);
 assert.equal(await m.getAutomaticTranslation(loaded,same,source,async()=>false),null);
});
test('drafts, unfinished work, general scope, invalid stored content and conflicts never become trusted',async()=>{
 const m=await import('../src/automatic-translation-memory.mjs');
 assert.deepEqual(await m.learnFinishedTranslations([], [proposal],{completed:false,verify:proof}),[]);
 assert.deepEqual(await m.learnFinishedTranslations([], [{...proposal,scope:'fab'},proposal],{completed:true,verify:async()=>false}),[]);
 const one=await m.learnFinishedTranslations([], [proposal],{completed:true,verify:proof});
 const conflicting={...proposal,translation:'先把晶圓盒取出。'};
 const now=await m.learnFinishedTranslations(one,[conflicting],{completed:true,verify:async()=>true});
 assert.equal(await m.getAutomaticTranslation(now,same,source,proof),null);
 assert.deepEqual(m.readAutomaticMemory('{"version":1,"rows":[{"key":"x","translation":"malformed"}]}'),[]);
});
