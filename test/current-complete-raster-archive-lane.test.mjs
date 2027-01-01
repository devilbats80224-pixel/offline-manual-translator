import test from 'node:test';
import assert from 'node:assert/strict';
import {currentCompleteRasterArchiveLane,readCurrentCompleteRasterArchive,verifyCurrentCompleteRasterPairs,previousImageClaimObservation} from './current-complete-raster-archive-proof.mjs';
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
