import {currentReviewedPublicGraphicTarget} from '../src/current-public-graphic-target.mjs';
import {isAuditOnlyIncompleteUICInstitutionFrame} from '../src/current-uic-institution-source.mjs';
import {isAuditOnlyIncompleteFo13FigureFrame} from '../src/current-fo13-figure-source.mjs';
import {retiredRitExitVisualFrame} from '../src/current-rit-exit-semantic-revision.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import {readRetainedSearchablePage,retainedSearchableFrameMatches} from '../src/retained-searchable-archive.mjs';
import {readEarlyBundledDraft,retainedInstalledImageReading,validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import {publicImageReadingCatalog as catalog,publicImageReadingGroups as groupSizes,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts} from '../src/public-technical-image-reading-catalog.mjs';
import {publicTechnicalImageClaim,publicTechnicalImageClaims} from '../src/public-technical-image-claim.mjs';
import {readPublicImageOcrObservations} from '../src/public-image-ocr-observations.mjs';
import {readReceipt} from '../src/workspace.mjs';
test('actual retained exact image claims survive current physical source proof without archived placement token',async()=>{
 const code=async f=>(await readFile('src/'+f,'utf8')).replace(/^import .*;$/gmu,'').replace(/^export \{.*\}.*;$/gmu,'').replace(/export /gu,'');
 const token={},readVerifiedPublicImageOwner=(t,c)=>t===token&&(catalog.includes(c)||publicTechnicalImageClaims.includes(c));
 const bulk=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',await code('public-technical-image-bulk.mjs')+';return {revalidateBulkImageSection,verifiedBulkSavedReadings,verifiedBulkSavedMarkers};')(currentReviewedPublicGraphicTarget,catalog,groupSizes,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,readVerifiedPublicImageOwner,readPublicImageOcrObservations);
 const single=new Function('currentReviewedPublicGraphicTarget','publicTechnicalImageClaim','publicTechnicalImageClaims','readVerifiedPublicImageOwner','verifiedBulkSavedMarkers','readPublicImageOcrObservations',await code('public-technical-image.mjs')+';return revalidatePublicTechnicalImageSection;')(currentReviewedPublicGraphicTarget,publicTechnicalImageClaim,publicTechnicalImageClaims,readVerifiedPublicImageOwner,bulk.verifiedBulkSavedMarkers,readPublicImageOcrObservations);
 let confirmed=0,installed=0,retainedFallback=0;
 const currentArchiveClaim=(p,c,old,prior)=>{
  const q=readRetainedSearchablePage(p,c.page),graphics=q?.record.graphics?.filter(g=>g.source===c.source&&g.ownerRGBA===c.rgbaSHA);if(!graphics?.length)return false;
  const frame=frames.find(x=>x.edition===p.rawSHA&&x.page===c.page&&x.complete===true);
  // A proven native/graphic source claim can survive retirement of an
  // independently wrong page image. Never treat that historical image as
  // current placement: the existing source-only fallback must reprove.
  if(frame&&(isAuditOnlyIncompleteUICInstitutionFrame(frame)||isAuditOnlyIncompleteFo13FigureFrame(frame)||retiredRitExitVisualFrame(frame,p))){assert.ok(!prior.completedFramePages.includes(c.page));return false;}
  assert.ok(frame&&prior.completedFramePages.includes(c.page)&&retainedSearchableFrameMatches(frame,p)&&validateCompletedVisualFrameRecord(frame,p));
  assert.deepEqual(old,q.images);assert.equal(prior.paintAuthority,false);assert.equal(prior.automaticStore,false);
  // Current independently read visual placement is the authority for its own
  // exact original graphic owner. Historical preferred wording may include
  // parenthetical English; distinct occurrences are not duplicate readings.
  for(const g of graphics){assert.ok(g.boxes?.length);assert.ok(q.images.lines.some((s,i)=>s===g.source&&q.images.result[i]===g.target));}
  const bad=structuredClone(frame);bad.afterSHA='0'.repeat(64);assert.equal(retainedSearchableFrameMatches(bad,p),false);return true;
 };
 const pages=[...new Map(catalog.map(c=>[c.edition+':'+c.page,[packs.find(p=>p.rawSHA===c.edition).id,c.page]])).values()];
 for(const [id,page] of pages){
  const p=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
  assert.ok(prior);const old=prior.images[page-1],before=JSON.stringify(old),claims=catalog.filter(c=>c.edition===p.rawSHA&&c.page===page);
  assert.ok(claims.length);
  const retained=retainedInstalledImageReading(prior,p.rawSHA,page);
  assert.ok(retained);assert.equal(retainedInstalledImageReading({...prior},p.rawSHA,page),null);
  const red=bulk.revalidateBulkImageSection(token,old,p.rawSHA,page,claims[0].rotation);
  const green=bulk.revalidateBulkImageSection(token,old,p.rawSHA,page,claims[0].rotation,()=>false,retained);
  assert.equal(JSON.stringify(old),before);assert.ok(readReceipt([green]));
  for(const c of claims){
   if(currentArchiveClaim(p,c,old,prior)){installed++;confirmed++;continue;}retainedFallback++;
   if(['foamtec-22','foamtec-25'].includes(id)||id==='kla-arizona-p15'&&page===7)assert.equal(red.lines.filter((s,i)=>s===c.source&&red.result[i]===c.target).length,0,'original official route lost approved source reading');
   const indices=green.lines.flatMap((s,i)=>s===c.source&&green.result[i]===currentReviewedPublicGraphicTarget(c)?[i]:[]);
   assert.equal(indices.length,1,id+' page '+page+' '+c.sourceSHA);
   assert.ok(green.publicImageSourceReadings.some(m=>m.i===indices[0]&&m.owner===c.rgbaSHA));assert.ok(!green.labelBoxes.some(m=>m.i===indices[0]));
   confirmed++;
  }
  const held=bulk.revalidateBulkImageSection({},old,p.rawSHA,page,claims[0].rotation,()=>false,retained);
  assert.ok(!held.publicImageSourceReadings.length);
  const overridden=bulk.revalidateBulkImageSection(token,old,p.rawSHA,page,claims[0].rotation,()=>true,retained);
  assert.ok(!overridden.publicImageSourceReadings.length);
 }
 for(const c of publicTechnicalImageClaims){
  const p=packs.find(x=>x.rawSHA===c.edition),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),old=prior.images[c.page-1];

  const retained=retainedInstalledImageReading(prior,p.rawSHA,c.page);
  if(currentArchiveClaim(p,c,old,prior)){installed++;confirmed++;assert.equal(single({},old,c,retained),null);continue;}retainedFallback++;
  assert.equal(single(token,old,c),null);
  const green=single(token,old,c,retained);assert.ok(green,c.source);assert.ok(readReceipt([green]));
  assert.equal(green.lines.filter((s,i)=>s===c.source&&green.result[i]===currentReviewedPublicGraphicTarget(c)).length,1);
  assert.equal(single({},old,c,retained),null);confirmed++;
 }
 assert.equal(confirmed,catalog.length+publicTechnicalImageClaims.length);assert.ok(installed>0&&retainedFallback>0);console.log(JSON.stringify({currentApprovedReadings:confirmed,modelCalls:0,ocrCalls:0,placementAuthority:false}));
});
