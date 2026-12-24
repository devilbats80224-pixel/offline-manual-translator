import test from 'node:test';
import assert from 'node:assert/strict';
import {publicTechnicalImageClaim,reviewedImageOwnerClaims,hasPublicTechnicalImagePage} from '../src/public-technical-image-claim.mjs';
import {recoverPublicTechnicalImageLabel,publicTechnicalImageTarget,revalidatePublicTechnicalImageSection,reconcilePublicTechnicalImageAfterFresh} from '../src/public-technical-image.mjs';
import {readReceipt} from '../src/workspace.mjs';
test('exact public image source scope: copied claim/forged token cannot authorize a reading or placement',()=>{
 const c=publicTechnicalImageClaim;
 assert.equal(hasPublicTechnicalImagePage(c.edition,15,0),true);
 for(const [edition,page,rotation] of [['0'.repeat(64),15,0],[c.edition,14,0],[c.edition,15,90]])assert.equal(hasPublicTechnicalImagePage(edition,page,rotation),false);
 const claim=reviewedImageOwnerClaims(c.edition)[0];claim.anchor[0]=-1;assert.notEqual(claim.anchor[0],c.anchor[0]);
 const fake=Object.freeze({...c}),entry={text:'List',kind:'label',readingOnly:true,publicTechnicalImageSource:true};
 const section={label:'PDF 第 15 頁 · 圖片辨識待校（1 段）',lines:['List'],result:['List'],review:true,caution:false};
 assert.equal(recoverPublicTechnicalImageLabel(fake,[entry]),null);
 assert.equal(publicTechnicalImageTarget(fake,entry),null);
 assert.equal(revalidatePublicTechnicalImageSection(fake,section),null);
 assert.equal(reconcilePublicTechnicalImageAfterFresh(fake,{entry,matchedOriginal:true},section),null);
});
test('workspace accepts reading-only physical source markers but refuses corresponding paint or duplicate/out-of-range markers',()=>{
 const c=publicTechnicalImageClaim,marker={i:0,owner:c.rgbaSHA,box:[318,139.2,332.4,144.4]};
 const row={label:'PDF 第 15 頁 · 圖片辨識待校（1 段）',lines:['List'],result:['清單（List）'],review:true,caution:false,publicImageSourceReadings:[marker]};
 assert.deepEqual(readReceipt([row])[0].publicImageSourceReadings,[marker]);
 for(const bad of [{...row,publicImageSourceReadings:[marker,marker]},{...row,publicImageSourceReadings:[{...marker,i:1}]},{...row,publicImageSourceReadings:[{...marker,owner:'fake'}]},{...row,labelBoxes:[{i:0,box:marker.box,figure:c.anchor}]}])assert.throws(()=>readReceipt([bad]));
});
