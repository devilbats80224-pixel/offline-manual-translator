import test from 'node:test';import assert from'node:assert/strict';
import packs from '../src/public-draft-result-pack.json'with{type:'json'};
import{readCurrentFo10Archive,verifyFo10MountedCover}from'./current-foam10-archive-proof.mjs';
import{verifyReconstructedPrimaryRows,verifyReconstructedSupplementalRows}from'./public-reconstructed-reading-roles.mjs';
const p=packs.find(x=>x.id==='foamtec-10'),args={sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages};
test('current Fo10 exact archive primary replaces former fragmented cover, still checks actual source and graphic rows',async()=>{
 const a=await readCurrentFo10Archive(args),b=await readCurrentFo10Archive({...args,sop:true});
 assert.equal(a.roles.members,66);assert.equal(b.roles.members,70);assert.equal(a.roles.primary.length,66);
 const body=Object.fromEntries(a.frames.map(({f,body})=>[f.page,{source:body.lines,target:body.result}]));
 assert.equal(verifyReconstructedPrimaryRows(a.roles,body),66);assert.equal(verifyReconstructedSupplementalRows(a.roles,[]),0);
 assert.throws(()=>verifyReconstructedPrimaryRows(a.roles,{...body,1:{source:body[1].source,target:body[1].target.map((x,i)=>i===1?'錯誤中文':x)}}),/exact primary/);
 assert.deepEqual(b.roles.supplemental.map(g=>[g.page,g.members.length]),[[2,1],[5,1],[7,2]]);
 assert.throws(()=>verifyReconstructedSupplementalRows(b.roles,[]),/exact source-only card count/);
 const {f}=a.frames[0],actual={before:Buffer.from(f.before).toString('base64'),after:Buffer.from(f.after).toString('base64')};
 assert.deepEqual(await verifyFo10MountedCover(a,actual),{rows:31,protectedRows:6});
 await assert.rejects(verifyFo10MountedCover(a,{...actual,after:actual.before}),/exact current Fo10 mounted cover/);await assert.rejects(readCurrentFo10Archive({...args,bytes:1}),/exact Fo10 original identity/);
});
