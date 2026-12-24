import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readPublicImageOcrObservations} from '../src/public-image-ocr-observations.mjs';
import {publicImageReadingCatalog,publicImageReadingGroups,publicGraphicHeldRegions,publicImageProtectedContexts,publicGraphicSourceUnknown} from '../src/public-technical-image-reading-catalog.mjs';
import {bulkImageClaimsAt,graphicSourceUnknownAt,recoverBulkPublicImageReadings,bulkPublicImageReading,revalidateBulkImageSection,verifiedBulkSavedReadings,protectUnverifiedBulkImageLabels} from '../src/public-technical-image-bulk.mjs';
import {reviewedImageOwnerClaims,publicTechnicalControlPaintBlocked,publicTechnicalImageClaim,publicTechnicalImageClaims} from '../src/public-technical-image-claim.mjs';
import {reviewedCompositedSourceClaims,verifiedCompositedWitness,exactAlphaCompositedRegion} from '../src/public-composited-source-reader.mjs';
import {publicCompositedSourceGroups} from '../src/public-composited-source-claims.mjs';
import {holdPublicTechnicalImageSection} from '../src/public-technical-image.mjs';
import {readReceipt,makeWorkspace,readWorkspace} from '../src/workspace.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('exact independent 70 selected readings, thirteen complete groups, two unknown only and no bulk paint admission',()=>{
 assert.equal(publicImageReadingCatalog.length,70);assert.equal(new Set(publicImageReadingCatalog.map(c=>c.document)).size,10);
 assert.deepEqual(publicImageReadingGroups,{'uic-form-fields':4,'yale-stylus-safety-diagram':5,'fo22-package':1,'p3-status-and-selector':9,'p1-monitor':14,'fo33-concentration':1,'pecvd-control-status':6,'pecvd-atomic-table':5,'pecvd-full-menu':6,'yale-scan-composited':2,'oxs-lockout-composited':1,'oxs-package-composited':2,'teos-hotbox-strips':1});
 assert.equal(publicGraphicSourceUnknown.reduce((n,x)=>n+x[2],0),2);assert.equal(publicGraphicHeldRegions.length,2);
 for(const c of publicImageReadingCatalog){
  assert.equal(H(c.source),c.sourceSHA);assert.equal(H(c.target),c.targetSHA);
  assert.equal(Object.isFrozen(c),true);assert.equal(Object.isFrozen(c.sourceReadingBox),true);
  assert.equal(c.compactPaint,undefined);assert.ok((c.proofKind?reviewedCompositedSourceClaims(c.edition):reviewedImageOwnerClaims(c.edition)).some(x=>x.sourceGeometrySHA===c.sourceGeometrySHA&&x.regionRGBAsha===c.regionRGBAsha));if(c.proofKind)assert.ok(!reviewedImageOwnerClaims(c.edition).some(x=>x.regionRGBAsha===c.regionRGBAsha));
  assert.ok(publicTechnicalControlPaintBlocked(c.edition,c.page,c.rotation,c.sourceReadingBox));
  assert.equal(publicTechnicalControlPaintBlocked('0'.repeat(64),c.page,c.rotation,c.sourceReadingBox),false);
 }
 for(const [e,p,b] of [...publicGraphicHeldRegions,...publicImageProtectedContexts])assert.ok(publicTechnicalControlPaintBlocked(e,p,0,b));
});
test('generic caller cannot mint source-only readings: both missing and forged group proof hold all members',()=>{
 for(const group of Object.keys(publicImageReadingGroups)){
  const claims=publicImageReadingCatalog.filter(c=>c.group===group),{edition,page,rotation}=claims[0];
  const pageClaims=bulkImageClaimsAt(edition,page,rotation);assert.equal(pageClaims.filter(c=>c.group===group).length,claims.length);
  const originals=claims.map(c=>({text:c.source,box:c.sourceReadingBox.slice(),figure:c.anchor.slice(),confidence:99,kind:'label'}));
  const other={text:'Other',box:[10,10,20,20],figure:[0,0,30,30],confidence:99,kind:'label'};
  for(const fake of [null,{},new Map(claims.map(c=>[c,c])),{proofs:claims}]){
   const r=recoverBulkPublicImageReadings(fake,[...originals,other],edition,page,rotation);
   assert.equal(r.entries.length,0);assert.equal(r.held,pageClaims.length);
   assert.equal(r.labels.at(-1),other);assert.ok(r.labels.slice(0,-1).every(x=>x.confidence===0&&x.readingOnly));
   assert.equal(bulkPublicImageReading(fake,{text:claims[0].source,readingOnly:true,publicBulkImageSource:true}),null);
  }
  assert.ok(originals.every(x=>x.confidence===99),'never mutate original OCR records');
  const ambiguous={text:claims[0].source,confidence:99,kind:'label'};const protectedRow=protectUnverifiedBulkImageLabels([ambiguous],edition,page,rotation)[0];assert.ok(protectedRow.bulkImageSourceHeld&&protectedRow.readingOnly&&protectedRow.confidence===0);
 }
});
test('unverified saved group invalidates all source markers, preserves disjoint placement and reports unknown without minting authority',async()=>{
 const c=publicImageReadingCatalog.find(c=>c.group==='uic-form-fields'),claims=bulkImageClaimsAt(c.edition,c.page,c.rotation);
 const section={label:'PDF 第 '+c.page+' 頁 · 圖片辨識待校（5 段）',lines:[...claims.map(c=>c.source),'Other'],result:[...claims.map(c=>c.target),'其他'],review:true,caution:false,
 publicImageSourceReadings:claims.map((c,i)=>({i,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()})),labelBoxes:[{i:4,box:[10,10,20,20],figure:[0,0,30,30]}],imageReview:{images:1,labels:5,uncertain:0,untranslated:0,unplaced:4}};
 const r=revalidateBulkImageSection({},section,c.edition,c.page,c.rotation);
 assert.deepEqual(r.result,[...claims.map(c=>c.source),'其他']);assert.deepEqual(r.publicImageSourceReadings,[]);assert.deepEqual(r.labelBoxes,section.labelBoxes);
 assert.equal(r.imageReview.graphicSourceUnknown,claims.length+graphicSourceUnknownAt(c.edition,c.page));
 assert.equal(r.imageReview.untranslated,4);assert.equal(r.imageReview.unplaced,0);assert.deepEqual(r.unresolved,[true,true,true,true,false]);
 assert.deepEqual(revalidateBulkImageSection({},r,c.edition,c.page,c.rotation).imageReview,r.imageReview,'repeat failure must not double count');
 assert.equal(verifiedBulkSavedReadings({},section,c.edition,c.page,c.rotation).length,0);
 assert.deepEqual(section.result,[...claims.map(c=>c.target),'其他']);
 assert.equal(readReceipt([r])[0].imageReview.graphicSourceUnknown,r.imageReview.graphicSourceUnknown);
 const file=new File(['invented original bytes'],'invented.pdf',{type:'application/pdf'});
 const snapshot=await makeWorkspace([{file,sections:[],glossary:'',imageSections:[r],imageGlossary:'',repairs:[]}],'','auto');
 assert.equal((await readWorkspace(snapshot)).jobs[0].imageSections[0].imageReview.graphicSourceUnknown,r.imageReview.graphicSourceUnknown);
});

test('foreign saved source marker in an affected native group cannot leave an unapproved target or resolved flag',()=>{
 const c=publicImageReadingCatalog.find(c=>c.group==='uic-form-fields');
 const section={label:'PDF 第 '+c.page+' 頁 · 圖片辨識待校（2 段）',lines:['Different printed source','Other'],result:['不明譯文','其他'],unresolved:[false,false],review:true,caution:false,
 publicImageSourceReadings:[{i:0,owner:'a'.repeat(64),box:c.sourceReadingBox.slice()}],labelBoxes:[{i:1,box:[10,10,20,20],figure:[0,0,30,30]}],imageReview:{images:1,labels:2,uncertain:0,untranslated:0,unplaced:1}};
 const r=revalidateBulkImageSection({},section,c.edition,c.page,c.rotation);
 assert.deepEqual(r.result,['Different printed source','其他']);assert.deepEqual(r.unresolved,[true,false]);assert.deepEqual(r.publicImageSourceReadings,[]);
 assert.deepEqual(r.labelBoxes,section.labelBoxes);assert.equal(r.imageReview.untranslated,1);assert.equal(r.imageReview.unplaced,0);
 assert.equal(section.result[0],'不明譯文','historical input stays unmodified');
});

test('actual fresh held OCR loop exits as source-only unresolved before generic model, lookup, placement or learning',async()=>{
 const raw=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=raw.indexOf('for(const x of data.labels){',raw.indexOf('async function translateImages(')),end=raw.indexOf('          const learned=canonicalMiraWipeReading',start);
 const actual=raw.slice(start,end)+'throw Error("held source reached generic fallback"); }';
 const lines=[],result=[],unresolved=[],hints=[],labelBoxes=[],publicImageSourceReadings=[],observations=[];
 const none=()=>null,fail=()=>{throw Error('held source reached ordinary provider or source authority');};
 const run=new Function('data','stopped','bulkPublicImageReading','bulkToken','bulkLive','publicTechnicalImageTarget','publicImageToken','publicImageLive','lines','result','unresolved','publicImageSourceReadings','hints','labelBoxes','observations',
  'let untranslated=0, unplaced=0, sourceObservationUncertain=0;'+actual+';return {untranslated,unplaced,sourceObservationUncertain};');
 assert.deepEqual(run({labels:[{text:'uncertain printed source',bulkImageSourceHeld:true}]},()=>false,none,null,()=>false,fail,null,fail,lines,result,unresolved,publicImageSourceReadings,hints,labelBoxes,observations),{untranslated:1,unplaced:0,sourceObservationUncertain:0});
 assert.deepEqual(lines,['uncertain printed source']);assert.deepEqual(result,lines);assert.deepEqual(unresolved,[true]);assert.deepEqual(hints,[]);assert.deepEqual(labelBoxes,[]);assert.deepEqual(publicImageSourceReadings,[]);assert.deepEqual(observations,[{ordinal:0,source:'uncertain printed source',target:'uncertain printed source',ownerBound:false,placement:'reading-only',unresolved:true}]);
 assert.deepEqual(run({labels:[{text:'Susten Control Screen',bulkImageSourceHeld:true,bulkImageObservationHeld:true}]},()=>false,none,null,()=>false,fail,null,fail,lines,result,unresolved,publicImageSourceReadings,hints,labelBoxes,observations),{untranslated:0,unplaced:0,sourceObservationUncertain:1});
 assert.deepEqual(lines,['uncertain printed source','Susten Control Screen']);assert.deepEqual(result,lines);assert.deepEqual(unresolved,[true,true]);assert.deepEqual(hints,[]);assert.deepEqual(labelBoxes,[]);assert.deepEqual(publicImageSourceReadings,[]);
 assert.match(raw,/const uncertainRows=\(counts\.lowConfidence\?\?0\)\+\(counts\.unverified\?\?0\)\+sourceObservationUncertain/);
});

test('actual saved mixed Yale page revalidates single FOCUS and bulk ELEV independently with one original worker proof',async()=>{
 const raw=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=raw.indexOf('async function revalidatePublicImageSaved('),end=raw.indexOf('async function scanImageRange(',start);
 const calls=[],token={},job={doc:{preparePublicTechnicalImageSource:async()=>{calls.push('worker');return token;}}};
 let current=true,singleApproved=true,override=false;
 const bindings={bulkClaimAt:()=>[{source:'ELEV'}],isPublicTechnicalImagePage:()=>true,graphicSourceUnknownAt:()=>0,
  bulkSourceFence:()=>({current:()=>current,document:job.doc,edition:'edition',rotation:0,overridden:()=>false}),
  publicTechnicalImageOverridden:()=>override,publicTechnicalImageClaimAt:()=>publicTechnicalImageClaims.find(c=>c.source==='FOCUS'),holdPublicTechnicalImageSection,
  revalidateBulkImageSection:(proof,section)=>{calls.push(['bulk',proof===token]);return {...section,bulk:proof===token};},
  revalidatePublicTechnicalImageSection:(proof,section)=>{calls.push(['single',proof===token]);return singleApproved?{...section,single:proof===token}:null;}};
 const actual=new Function(...Object.keys(bindings),raw.slice(start,end)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 assert.deepEqual(await actual(job,5,{},new Map()),{bulk:true,single:true});assert.deepEqual(calls,['worker',['bulk',true],['single',true]]);
 calls.length=0;singleApproved=false;
 assert.deepEqual(await actual(job,5,{},new Map()),{bulk:true});assert.equal(job.publicTechnicalImagePending.has(5),true);assert.deepEqual(calls,['worker',['bulk',true],['single',true]]);
 calls.length=0;current=false;
 assert.deepEqual(await actual(job,5,{},new Map()),{bulk:false});assert.equal(job.publicTechnicalImagePending.has(5),true);assert.deepEqual(calls,[['bulk',false]]);
});

test('actual legacy LEVEL saved override and failed source fence remove only affected reading and paint authority',async()=>{
 const raw=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=raw.indexOf('async function revalidatePublicImageSaved('),end=raw.indexOf('async function scanImageRange(',start);
 const c=publicTechnicalImageClaims.find(c=>c.source==='LEVEL'),section={label:'PDF 第 6 頁 · 圖片辨識待校（2 段）',lines:[c.source,'Other'],result:[c.target,'其他'],unresolved:[false,false],review:true,caution:false,
  labelBoxes:[{i:1,box:[10,10,20,20],figure:[0,0,30,30]}],publicImageSourceReadings:[{i:0,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()}],imageReview:{images:1,labels:2,uncertain:0,untranslated:0,unplaced:1}};
 const job={doc:{preparePublicTechnicalImageSource:async()=>{throw Error('no current proof');}}};
 let overridden=true,current=true;
 const bindings={bulkClaimAt:()=>[],isPublicTechnicalImagePage:()=>true,graphicSourceUnknownAt:()=>0,
  bulkSourceFence:()=>({current:()=>current,document:job.doc,edition:c.edition,rotation:c.rotation,overridden:()=>overridden}),
  publicTechnicalImageOverridden:()=>overridden,publicTechnicalImageClaimAt:()=>c,holdPublicTechnicalImageSection,
  revalidateBulkImageSection:()=>{throw Error('not bulk');},revalidatePublicTechnicalImageSection:()=>null};
 const run=new Function(...Object.keys(bindings),raw.slice(start,end)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 for(const failed of [false,true]){
  overridden=!failed;current=!failed;
  const r=await run(job,c.page,section,new Map());
  assert.deepEqual(r.result,[c.source,'其他']);assert.deepEqual(r.unresolved,[true,false]);assert.deepEqual(r.publicImageSourceReadings,[]);
  assert.deepEqual(r.labelBoxes,section.labelBoxes);assert.equal(r.imageReview.untranslated,1);assert.equal(r.imageReview.unplaced,0);
  assert.equal(job.publicTechnicalImagePending.has(c.page),failed);
  assert.deepEqual(holdPublicTechnicalImageSection(r,c),r);
 }
 assert.equal(section.result[0],c.target);assert.equal(section.publicImageSourceReadings.length,1);
});

test('actual fresh single FOCUS can append after independent disjoint ELEV source proof, but not foreign or overridden saved markers',async()=>{
 const fs=await import('node:fs/promises'),claim=publicTechnicalImageClaims.find(c=>c.source==='FOCUS'),other=publicImageReadingCatalog.find(c=>c.source==='ELEV'&&c.edition===claim.edition&&c.page===claim.page),token={};
 assert.ok(other);
 // Exact production helper bodies in an isolated unit fixture with two
 // predetermined successful native proof witnesses; no application token mint.
 const readProof=(t,c)=>t===token&&(c===claim||c===other);
 const bulk=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const revalidated=new Function('catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',bulk+';return verifiedBulkSavedMarkers;')(publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,readProof,readPublicImageOcrObservations);
 const single=(await fs.readFile(new URL('../src/public-technical-image.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/^export \{.*\} from .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('publicTechnicalImageClaim','publicTechnicalImageClaims','readVerifiedPublicImageOwner','verifiedBulkSavedMarkers','readPublicImageOcrObservations',single+';return {recoverPublicTechnicalImageLabel,reconcilePublicTechnicalImageAfterFresh};')(publicTechnicalImageClaim,publicTechnicalImageClaims,readProof,revalidated,readPublicImageOcrObservations);
 const recovery=api.recoverPublicTechnicalImageLabel(token,[{text:claim.source,box:claim.sourceReadingBox,figure:claim.anchor}],claim);
 assert.ok(recovery.matchedOriginal);
 const old={label:'PDF 第 5 頁 · 圖片辨識待校（1 段）',lines:[other.source],result:[other.target],unresolved:[false],review:true,caution:false,publicImageSourceReadings:[{i:0,owner:other.rgbaSHA,box:other.sourceReadingBox.slice()}],imageReview:{images:1,labels:1,uncertain:0,untranslated:0,unplaced:1}};
 const result=api.reconcilePublicTechnicalImageAfterFresh(token,recovery,old,claim,()=>false);
 assert.deepEqual(result.lines,[other.source,claim.source]);assert.deepEqual(result.result,[other.target,claim.target]);assert.deepEqual(result.publicImageSourceReadings[0],old.publicImageSourceReadings[0]);assert.equal(result.publicImageSourceReadings.length,2);
 assert.equal(result.imageReview.unplaced,2);
 for(const bad of [{...old,publicImageSourceReadings:[{...old.publicImageSourceReadings[0],owner:'a'.repeat(64)}]},{...old,publicImageSourceReadings:[{...old.publicImageSourceReadings[0],box:claim.sourceReadingBox.slice()}]},{...old,result:['其他譯文']}]){
  assert.equal(api.reconcilePublicTechnicalImageAfterFresh(token,recovery,bad,claim,()=>false),null);
 }
 assert.equal(api.reconcilePublicTechnicalImageAfterFresh(token,recovery,old,claim,()=>true),null);
 assert.equal(api.reconcilePublicTechnicalImageAfterFresh({},recovery,old,claim,()=>false),null);
 assert.equal(old.lines.length,1);
});

test('actual overlapping reviewed PECVD groups remain all-or-none across fresh OCR and saved markers',async()=>{
 const fs=await import('node:fs/promises'),token={};let active=[];
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading,revalidateBulkImageSection,verifiedBulkSavedReadings};')(publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&active.includes(c),readPublicImageOcrObservations);
 for(const [name,count] of [['p1-monitor',14],['p3-status-and-selector',9]]){
  const group=publicImageReadingCatalog.filter(c=>c.group===name),{edition,page,rotation}=group[0];
  assert.equal(group.length,count);active=group;
  const labels=group.map(c=>({text:c.source,box:c.sourceReadingBox.slice(),figure:c.anchor.slice(),kind:'label',confidence:99}));
  const r=api.recoverBulkPublicImageReadings(token,labels,edition,page,rotation);
  assert.equal(r.held,publicImageReadingCatalog.filter(c=>c.edition===edition&&c.page===page).length-count);assert.equal(r.entries.length,count);
  const reads=r.entries.map(e=>api.bulkPublicImageReading(token,e));
  assert.ok(reads.every(Boolean));assert.deepEqual(reads.map(x=>x.target),group.map(c=>c.target));
  const old={label:'PDF 第 '+page+' 頁 · 圖片辨識待校（'+count+' 段）',lines:group.map(c=>c.source),result:group.map(c=>c.target),unresolved:group.map(()=>false),review:true,caution:false,
   labelBoxes:[],publicImageSourceReadings:reads.map((x,i)=>({i,...x.marker})),imageReview:{images:1,labels:count,uncertain:0,untranslated:0,unplaced:count}};
  const restored=api.revalidateBulkImageSection(token,old,edition,page,rotation);
  assert.deepEqual(restored.result,old.result);assert.equal(restored.publicImageSourceReadings.length,count);assert.equal(restored.imageReview.unplaced,count);
  assert.equal(api.verifiedBulkSavedReadings(token,restored,edition,page,rotation).length,count);
  const physical={...old,publicImageSourceReadings:[],labelBoxes:group.map((c,i)=>({i,box:c.sourceReadingBox.slice(),figure:c.anchor.slice()})),imageReview:{...old.imageReview,unplaced:0}};
  const converted=api.revalidateBulkImageSection(token,physical,edition,page,rotation);
  assert.equal(converted.publicImageSourceReadings.length,count);assert.equal(converted.labelBoxes.length,0);assert.equal(converted.imageReview.unplaced,count);
  for(const bad of [[...labels,{...labels[0]}],[...labels,{...labels[0],text:'Foreign glyph'}],[...labels,{text:labels[0].text,kind:'label'}]]){
   assert.equal(api.recoverBulkPublicImageReadings(token,bad,edition,page,rotation).entries.length,0);
  }
  assert.equal(api.recoverBulkPublicImageReadings(token,labels,edition,page,rotation,c=>c===group[0]).entries.length,0);
  const bad={...old,publicImageSourceReadings:old.publicImageSourceReadings.map((m,i)=>i===0?{...m,owner:'a'.repeat(64)}:m)};
  const rejected=api.revalidateBulkImageSection(token,bad,edition,page,rotation);
  assert.deepEqual(rejected.result,old.lines);assert.equal(rejected.publicImageSourceReadings.length,0);assert.deepEqual(rejected.unresolved,group.map(()=>true));
  assert.equal(api.verifiedBulkSavedReadings(token,rejected,edition,page,rotation).length,0);
  // Both saved consumers reject a foreign extra overlapping marker, even
  // when all original exact markers still pass their individual checks.
  const extraMarker={...old,lines:[...old.lines,'Foreign'],result:[...old.result,'外來'],unresolved:[...old.unresolved,false],publicImageSourceReadings:[...old.publicImageSourceReadings,{i:count,owner:'a'.repeat(64),box:group[0].sourceReadingBox.slice()}],imageReview:{...old.imageReview,labels:count+1,unplaced:count+1}};
  assert.equal(api.verifiedBulkSavedReadings(token,extraMarker,edition,page,rotation).length,0);
  const rejectedExtra=api.revalidateBulkImageSection(token,extraMarker,edition,page,rotation);
  assert.equal(rejectedExtra.publicImageSourceReadings.length,0);assert.equal(rejectedExtra.result[count],'Foreign');assert.equal(rejectedExtra.unresolved[count],true);
  // A same-source but unplaced duplicate remains ambiguous; if its own
  // physical placement is valid and entirely disjoint, preserve it.
  const extraText={...old,lines:[...old.lines,group[0].source],result:[...old.result,group[0].source],unresolved:[...old.unresolved,true],imageReview:{...old.imageReview,labels:count+1,untranslated:1}};
  assert.equal(api.verifiedBulkSavedReadings(token,extraText,edition,page,rotation).length,0);
  assert.equal(api.revalidateBulkImageSection(token,extraText,edition,page,rotation).publicImageSourceReadings.length,0);
  const extraWrong={...extraText,result:[...old.result,'外來錯誤譯文'],unresolved:[...old.unresolved,false],imageReview:{...old.imageReview,labels:count+1}};
  const badDuplicate=api.revalidateBulkImageSection(token,extraWrong,edition,page,rotation);
  assert.equal(badDuplicate.publicImageSourceReadings.length,0);assert.equal(badDuplicate.result[count],group[0].source);assert.equal(badDuplicate.unresolved[count],true);
  const disjointBox={i:count,box:[10,10,20,20],figure:[0,0,30,30]},disjoint={...extraText,labelBoxes:[disjointBox]};
  assert.equal(api.verifiedBulkSavedReadings(token,disjoint,edition,page,rotation).length,count);
  const preserved=api.revalidateBulkImageSection(token,disjoint,edition,page,rotation);
  assert.equal(preserved.publicImageSourceReadings.length,count);assert.deepEqual(preserved.labelBoxes,[disjointBox]);assert.equal(preserved.result[count],group[0].source);assert.equal(preserved.unresolved[count],true);
 }
});

test('all exact PECVD 40 source readings including full status alias, menu and protected table context are atomic and reading-only',async()=>{
 const fs=await import('node:fs/promises'),token={};let excluded=null;
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading,revalidateBulkImageSection,verifiedBulkSavedReadings};')(publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c)&&c!==excluded,readPublicImageOcrObservations);
 const edition='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc';
 assert.equal(reviewedImageOwnerClaims(edition).length,40);
 for(const page of [1,2,3]){
  const group=publicImageReadingCatalog.filter(c=>c.edition===edition&&c.page===page),labels=group.map(c=>({text:c.sourceAliases?.[0]?.source??c.source,box:(c.sourceAliases?.[0]?.box??c.sourceReadingBox).slice(),figure:c.anchor.slice(),kind:'label',confidence:99}));
  const recovery=api.recoverBulkPublicImageReadings(token,labels,edition,page,0);assert.equal(recovery.held,0);assert.equal(recovery.entries.length,group.length);
  const read=recovery.entries.map(e=>api.bulkPublicImageReading(token,e));assert.deepEqual(read.map(r=>r.target),group.map(c=>c.target));assert.ok(recovery.entries.every(e=>e.readingOnly&&!e.box&&!e.figure));
  const physical={label:'PDF 第 '+page+' 頁 · 圖片辨識待校（'+group.length+' 段）',lines:labels.map(x=>x.text),result:labels.map(x=>x.text),unresolved:labels.map(()=>true),labelBoxes:labels.map((x,i)=>({i,box:x.box,figure:x.figure})),publicImageSourceReadings:[],imageReview:{images:1,labels:group.length,uncertain:0,untranslated:group.length,unplaced:0}};
  const restored=api.revalidateBulkImageSection(token,physical,edition,page,0);assert.deepEqual(restored.lines,group.map(c=>c.source));assert.deepEqual(restored.result,group.map(c=>c.target));assert.equal(restored.labelBoxes.length,0);assert.equal(api.verifiedBulkSavedReadings(token,restored,edition,page,0).length,group.length);
  for(const c of group.filter(x=>x.contextProof)){
   excluded=c;const failed=api.recoverBulkPublicImageReadings(token,labels,edition,page,0);assert.equal(failed.entries.length,group.length-group.filter(x=>x.group===c.group).length);excluded=null;
   assert.ok(publicTechnicalControlPaintBlocked(edition,page,0,c.contextProof.box));
  }
 }
});

 test('composited source receipts are separately typed, require matching pixel witnesses and cannot authorize compact paint',()=>{
  for(const c of publicImageReadingCatalog.filter(c=>c.proofKind)){
   const n=(c.regionPixels[2]-c.regionPixels[0])*(c.regionPixels[3]-c.regionPixels[1]),h='a'.repeat(64);
   const witness={...c,compositeWitness:{renderedSHA:h,composedSHA:h,pixelCount:n,exact:true}};
   assert.ok(verifiedCompositedWitness(witness,c));
   for(const bad of [{...witness,proofKind:'opaque'},{...witness,sourceSHA:'0'.repeat(64)},{...witness,sourceReadingBox:c.sourceReadingBox.map(v=>v+.1)},{...witness,compactPaint:{}},{...witness,compositeWitness:{...witness.compositeWitness,exact:false}},{...witness,compositeWitness:{...witness.compositeWitness,pixelCount:n+1}},{...witness,compositeWitness:{...witness.compositeWitness,composedSHA:'b'.repeat(64)}},{...witness,compositeWitness:{...witness.compositeWitness,unknown:'extra'}},{...witness,compositeWitness:{...witness.compositeWitness,[Symbol('raw')]:1}},{...witness,compositeWitness:{get renderedSHA(){throw Error('getter must not run');},composedSHA:h,pixelCount:n,exact:true}},{...c,get compositeWitness(){throw Error('outer getter must not run');}}])assert.equal(verifiedCompositedWitness(bad,c),false);
  }
 });

test('every alpha claim must bind its own region and complete owner identity to the actual verified native group region',()=>{
 for(const g of publicCompositedSourceGroups.filter(g=>g.kind==='alpha-inclusive'))for(const [i,c] of g.claims.entries()){
  assert.ok(exactAlphaCompositedRegion(c,g,i,c.sourceReadingBox));
  for(const changed of [{...c,regionPixels:c.regionPixels.map((v,n)=>n===0?v+1:v)},{...c,regionRGBAsha:'0'.repeat(64)},{...c,rgbaSHA:'0'.repeat(64)},{...c,anchor:c.anchor.map(v=>v+.1)},{...c,operatorIndex:c.operatorIndex+1},{...c,width:c.width+1},{...c,height:c.height+1},{...c,sourceGeometrySHA:'0'.repeat(64)},{...c,compositeRegion:i+1},{...c,proofKind:'opaque'}])assert.equal(exactAlphaCompositedRegion(changed,g,i,c.sourceReadingBox),false);
  assert.equal(exactAlphaCompositedRegion(c,g,i,c.sourceReadingBox.map(v=>v+.1)),false);
 }
});

test('actual independently proven PECVD header source survives uniquely contained OCR spelling noise without learning or masking that observation',async()=>{
 const fs=await import('node:fs/promises'),token={};
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading,revalidateBulkImageSection,verifiedBulkSavedReadings};')(publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c),readPublicImageOcrObservations);
 const edition='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc',page=3,group=publicImageReadingCatalog.filter(c=>c.edition===edition&&c.page===page&&c.group==='p3-status-and-selector'),claims=publicImageReadingCatalog.filter(c=>c.edition===edition&&c.page===page);
 // Exact actual original unchanged #226 OCR observation (ordinary, page3).
 const noise={text:'Susten Control Screen',box:[124.8,724,199.2,731.6],figure:[56.7,555.35,376.4,735.35],kind:'label',confidence:91};
 const serial={text:'Serial Sequence selection :',box:[109.6,651.6,167.6,656.4],figure:[56.7,555.35,376.4,735.35],kind:'label',confidence:93};
 const r=api.recoverBulkPublicImageReadings(token,[noise,serial],edition,page,0);
 assert.equal(r.entries.length,claims.length);assert.equal(r.held,0);
 const entry=r.entries.find(e=>e.text==='System Control Screen');assert.equal(api.bulkPublicImageReading(token,entry)?.target,group.find(c=>c.source===entry.text).target);
 const original=r.labels.find(e=>e.text===noise.text);assert.ok(original?.bulkImageSourceHeld&&original.bulkImageObservationHeld&&original.readingOnly&&original.confidence===0);assert.deepEqual(original.box,noise.box);assert.deepEqual(original.figure,noise.figure);assert.equal(api.bulkPublicImageReading(token,original),null);assert.equal(noise.confidence,91);
 const counts=labels=>api.recoverBulkPublicImageReadings(token,labels,edition,page,0).entries.filter(e=>group.some(c=>c.source===e.text)).length;
 for(const wrong of [{...noise,figure:[0,0,200,800]},{...noise,box:[120,724,199.2,731.6]},{...noise,box:[124.8,695,199.2,731.6]},{...noise,text:'System State :'},{...noise,kind:'reference'}])assert.equal(counts([wrong,serial]),0);
 assert.equal(counts([noise,noise,serial]),0);assert.equal(counts([noise,serial,{text:'System Control Screen',kind:'label'}]),0);
 assert.equal(counts([noise,serial,{...noise,text:'System Control Screen'}]),0);
 const denied=api.recoverBulkPublicImageReadings({},[noise,serial],edition,page,0);assert.equal(denied.entries.length,0);
});
