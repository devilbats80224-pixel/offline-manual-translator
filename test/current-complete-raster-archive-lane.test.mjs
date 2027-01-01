import test from 'node:test';
import assert from 'node:assert/strict';
import {currentCompleteRasterArchiveLane,readCurrentCompleteRasterArchive,verifyCurrentCompleteRasterPairs,previousImageClaimObservation,verifyCurrentCompleteRasterMountedFrame} from './current-complete-raster-archive-proof.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
test('ordinary and authenticated SOP entries use the same independently approved current raster readings, not obsolete historical target spelling',async()=>{
 const editions=[['pecvd','amat-p5000-arizona-pecvd'],['uic','uic-kla-p7'],['utah','kla-tencor-utah'],['yale','yale-kla-p7'],['arizona','kla-arizona-p15']];
 for(const [lane,id] of editions){const p=packs.find(x=>x.id===id);assert.ok(p);assert.equal(currentCompleteRasterArchiveLane('raster-'+lane+'-ordinary',p.rawSHA),true);assert.equal(currentCompleteRasterArchiveLane('raster-'+lane+'-sop',p.rawSHA),true);assert.equal(currentCompleteRasterArchiveLane('raster-'+lane+'-sop','0'.repeat(64)),false);}
 const p=packs.find(x=>x.id==='kla-arizona-p15'),a=await readCurrentCompleteRasterArchive({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages});
 assert.equal(a.frames.length,8);assert.equal(a.frames[5].f.current(),true);
 const actual=Object.fromEntries(a.images.map((q,i)=>[i+1,{source:q.lines,target:q.result}]));
 const expected=a.images[5].lines.flatMap((s,i)=>s==='Teach Scan Length'?[a.images[5].result[i]]:[]);assert.ok(expected.includes('設定掃描長度'));
 const old=[{page:6,source:'Teach Scan Length',target:'設定掃描長度（Teach Scan Length）'}];assert.equal(previousImageClaimObservation(actual,old).obsoleteOrChanged,1);
 assert.equal(verifyCurrentCompleteRasterPairs(actual,a.images,'image'),a.images.reduce((n,p)=>n+p.lines.length,0));
 const changed=structuredClone(actual),i=changed[6].source.indexOf('Teach Scan Length');changed[6].target[i]='錯誤';assert.throws(()=>verifyCurrentCompleteRasterPairs(changed,a.images,'image'),/archive exact current reading/);
 assert.equal(currentCompleteRasterArchiveLane('raster-unknown-sop',p.rawSHA),false);
});

// TEOS independently approved the entire composed photograph, not the old
// individual strip wording. All actual current rows and original pixels stay
// mandatory on both browser entries; a substituted historical target fails.
test('TEOS current HOT BOX owner preserves photographs and exact approved current reading',async()=>{
 const p=packs.find(x=>x.id==='amat-p5000-rit-teos');
 for(const lane of ['raster-teos-ordinary','raster-teos-sop']){assert.equal(currentCompleteRasterArchiveLane(lane,p.rawSHA),true);assert.equal(currentCompleteRasterArchiveLane(lane,'0'.repeat(64)),false);}
 const a=await readCurrentCompleteRasterArchive({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages});
 assert.equal(a.frames.length,8);assert.equal(a.searchRows,191);assert.equal(a.protectedRows,5);
 const actual=Object.fromEntries(a.images.map((q,i)=>[i+1,{source:q.lines,target:q.result}]));
 assert.deepEqual(actual[4],{source:['HOT BOX 55°C','Hot Box Reset Button'],target:['熱箱 55°C','熱箱重設按鈕']});
 assert.equal(previousImageClaimObservation(actual,[{page:4,source:'Hot Box Reset Button',target:'熱箱重設按鈕（Hot Box Reset Button）'}]).obsoleteOrChanged,1);
 assert.equal(verifyCurrentCompleteRasterPairs(actual,a.images,'image'),9);
 const body=Object.fromEntries(a.body.map((q,i)=>[i+1,{source:q.lines,target:q.result}]));assert.equal(verifyCurrentCompleteRasterPairs(body,a.body,'body'),203);
 const wrong=structuredClone(actual);wrong[4].target[1]='熱箱重設按鈕（Hot Box Reset Button）';assert.throws(()=>verifyCurrentCompleteRasterPairs(wrong,a.images,'image'),/archive exact current reading/);
 wrong[4].target[1]='熱箱啟動按鈕';assert.throws(()=>verifyCurrentCompleteRasterPairs(wrong,a.images,'image'),/archive exact current reading/);
 for(const {f} of a.frames){const mounted={before:Buffer.from(f.before).toString('base64'),after:Buffer.from(f.after).toString('base64')};assert.deepEqual(await verifyCurrentCompleteRasterMountedFrame(a,mounted,f.page),{rows:f.rows.length,protectedRows:a.frames[f.page-1].owners.length});}
 const f=a.frames[3].f;await assert.rejects(()=>verifyCurrentCompleteRasterMountedFrame(a,{before:Buffer.from(f.before).toString('base64'),after:Buffer.from(f.before).toString('base64')},4),/actual mounted source\/target archive frame changed/);
});
