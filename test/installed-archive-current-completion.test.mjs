import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
test('actual source-derived complete archive survives legacy generic image counts and context numeric flags without any new paint or Save authority',async()=>{
 for(const [id,number] of [['foamtec-29',2],['foamtec-29',7],['tel-rie-pc',9],['foamtec-33',4],['foamtec-21',2],['foamtec-21',1],['foamtec-21',8],['foamtec-16',2],['foamtec-16',4],['foamtec-16',5],['foamtec-16',6],['foamtec-16',7]]){
  const p=packs.find(x=>x.id===id),d=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=d.body[number-1],image=d.images[number-1];let live=true;
  const f=await readBundledCompletedVisualFrame(d,number,{current:()=>live,body,image}),q=readVerifiedInstalledVisualArchive(f,{page:number,body,image});assert.ok(q?.current(),id+' '+number);
  assert.equal(q.bodyMembers.length+q.concealedOrdinals.length,body.lines.length);assert.deepEqual(q.evidence.bodySearchCovered,q.bodyMembers.slice().sort((a,b)=>a-b));assert.deepEqual(q.evidence.concealedBodyOrdinals,q.concealedOrdinals);assert.equal(q.graphicRows,image.imageReview.labels);if(id==='foamtec-16'){assert.equal(q.graphicRows,0);assert.equal(image.imageReview.graphicSourceUnknown,0);assert.equal(q.evidence.imageReadingHeld.length,0);assert.ok(image.result[0].includes('已核對圖像來源'));}assert.equal(q.saveAuthority,false);assert.equal(q.paintAuthority,false);
  assert.equal(readVerifiedInstalledVisualArchive({...f},{page:number,body,image}),null);assert.equal(readVerifiedInstalledVisualArchive(f,{page:number,body:structuredClone(body),image}),null);assert.equal(readVerifiedInstalledVisualArchive(f,{page:number+1,body,image}),null);
  const original=f.after[0];f.after[0]^=1;assert.equal(readVerifiedInstalledVisualArchive(f,{page:number,body,image}),null);f.after[0]=original;assert.equal(readVerifiedInstalledVisualArchive(f,{page:number,body,image}),null);
 }
});
