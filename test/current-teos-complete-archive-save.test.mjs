import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readReviewedAcceptedCallbackBatchPage} from '../src/retained-accepted-callback-batch.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {composeCurrentVisualDraftPdf} from '../src/visual-draft-pdf.mjs';
import {PDFDocument} from 'pdf-lib';
const H=x=>createHash('sha256').update(x).digest('hex');
test('all eight actual TEOS archive pages compose into one exact source-scoped visual PDF without re-rendering any original',async()=>{
 const pack=packs.find(x=>x.id==='amat-p5000-rit-teos'),prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
 assert.deepEqual(prior.completedFramePages,[1,2,3,4,5,6,7,8]);
 const proof=readReviewedAcceptedCallbackBatchPage(pack,7);assert.ok(proof);assert.equal(proof.record.actualCaptureSHA,'e498bda5de045ff7ee76ff57cbda093db4f8ce6e033053ddf475875ec116c477');assert.equal(proof.record.exteriorDelta,0);assert.equal(proof.record.actualChangedPixels,174263);assert.match(proof.body.result[18],/配方旁的執行.*等待製程完成/);
 const frames=[];for(let page=1;page<=8;page++){
  const body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,current:()=>true});
  assert.ok(f?.current());assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.sourceOnly,true);assert.equal(f.saveAuthority,false);assert.equal(f.paintAuthority,false);
  if(page===7){assert.equal(H(f.before),'d09092f0d244a82715650454826ff37a68f394c7268f983bfae8a792cc5bc6d9');assert.equal(H(f.after),'0f6e449c159c051a3f8e69eaa3d0824a1f139b21a21b022092fad861481f6ee4');assert.equal(f.rows.length,26);}
  const [x,y,r,t]=f.geometry.viewBox;frames.push({page,width:r-x,height:t-y,rotation:f.geometry.rotation,canvasWidth:f.width,canvasHeight:f.height,png:f.after,pngSHA:f.afterSHA,rows:f.rows,current:f.current});
 }
 const out=await composeCurrentVisualDraftPdf({frames,sourceSHA:pack.rawSHA,current:()=>true});assert.equal(out.visualDraft,true);assert.equal(out.saveVerified,false);assert.equal(out.selectableRows,191);assert.equal((await PDFDocument.load(out.bytes)).getPageCount(),8);
 const changed=structuredClone(pack);changed.body[6].lines[18]+=' foreign';assert.equal(readReviewedAcceptedCallbackBatchPage(changed,7),null);
});
