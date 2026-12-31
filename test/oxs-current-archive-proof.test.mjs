import test from 'node:test';import assert from 'node:assert/strict';
import {oxsOrdinaryArchiveLane,readCurrentOxsArchive,verifyOxsArchivePairs,verifyOxsMountedFrame} from './oxs-current-archive-proof.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const p=packs.find(x=>x.id==='tel-oxs-appnote');
test('exact current ordinary archive routes only exact OXS, correct safety note and actual retained frame pixels',async()=>{
 assert.equal(oxsOrdinaryArchiveLane('raster-oxs-ordinary',p.rawSHA),true);
 assert.equal(oxsOrdinaryArchiveLane('raster-oxs-sop',p.rawSHA),false);
 assert.equal(oxsOrdinaryArchiveLane('raster-oxs-ordinary','0'.repeat(64)),false);
 const a=await readCurrentOxsArchive({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages});
 const pairs=rows=>Object.fromEntries(rows.map((r,i)=>[i+1,{source:r.lines,target:r.result}]));
 assert.equal(verifyOxsArchivePairs(pairs(a.body),a.body,'body'),73);assert.equal(verifyOxsArchivePairs(pairs(a.images),a.images,'image'),19);
 const current=pairs(a.images);current[3]={...current[3],target:current[3].target.slice()};current[3].target[3]='設備已能源隔離上鎖（EQUIPMENT LOCKED OUT）';assert.equal(verifyOxsArchivePairs(current,a.images,'image'),19);
 const old=pairs(a.images);old[3]={...old[3],target:old[3].target.slice()};old[3].target[3]='設備已上鎖';
 assert.throws(()=>verifyOxsArchivePairs(old,a.images,'image'),/exact archive current reading/);
 const f=a.frames[2].f,actual={before:Buffer.from(f.before).toString('base64'),after:Buffer.from(f.after).toString('base64')};
 assert.deepEqual(await verifyOxsMountedFrame(a,actual,3),{protectedRows:9,rows:14});
 await assert.rejects(verifyOxsMountedFrame(a,{before:actual.before,after:actual.before},3),/actual archived mounted PNG changed/);
});
