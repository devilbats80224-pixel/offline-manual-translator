import {readReviewedOriginalRasterPartitionLabel} from '../src/reviewed-original-raster-partition-source.mjs';
import {currentReviewedPublicGraphicTarget} from '../src/current-public-graphic-target.mjs';
import {hasExactGraphicFragmentPage} from '../src/exact-graphic-fragment-intake.mjs';
import {readInstalledFragmentSourceSection} from '../src/reviewed-results-pack.mjs';
import {sealImmediateGraphicReading,readImmediateGraphicReading,screenReading} from '../src/upload-coverage.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readReceipt,makeWorkspace,readWorkspace} from '../src/workspace.mjs';
import {takeHeldConfirmationRecord,takeOwnerContinuationRecord} from '../src/ocr-coverage.mjs';
import {readPublicImageOcrObservations} from '../src/public-image-ocr-observations.mjs';
import {publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts} from '../src/public-technical-image-reading-catalog.mjs';
import {publicTechnicalImageClaim,publicTechnicalImageClaims} from '../src/public-technical-image-claim.mjs';

const claims=publicImageReadingCatalog.filter(c=>c.group==='uic-form-fields'),{edition,page,rotation}=claims[0],token={};
const marker=(c,i)=>({i,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()});
const fixture=()=>({
 label:'PDF 第 '+page+' 頁 · 圖片辨識待校（5 段）',lines:[...claims.map(c=>c.source),claims[0].source],
 result:[...claims.map(currentReviewedPublicGraphicTarget),claims[0].source],unresolved:[false,false,false,false,true],review:true,caution:false,
 publicImageSourceReadings:claims.map(marker),labelBoxes:[],publicImageOcrObservations:[4],
 imageReview:{images:1,labels:5,uncertain:1,untranslated:0,unplaced:4}
});
const body=(file)=>readFileSync(new URL(file,import.meta.url),'utf8').replace(/^import .*;$/gmu,'').replace(/^export \{.*\} from .*;$/gmu,'').replace(/export /gu,'');
const bulk=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',
 body('../src/public-technical-image-bulk.mjs')+';return {revalidateBulkImageSection,verifiedBulkSavedReadings,verifiedBulkSavedMarkers};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c),readPublicImageOcrObservations);
test('actual workspace roundtrip preserves typed unresolved observation and independently proved complete canonical group',async()=>{
 const s=fixture(),file=new File(['invented document bytes'],'fixture.pdf',{type:'application/pdf'});
 const saved=await makeWorkspace([{file,sections:[],glossary:'',imageSections:[s],imageGlossary:'',repairs:[]}],'','auto');
 const opened=(await readWorkspace(saved)).jobs[0].imageSections[0];
 assert.deepEqual(opened.publicImageOcrObservations,[4]);assert.equal(opened.result[4],opened.lines[4]);assert.equal(opened.unresolved[4],true);
 const rechecked=bulk.revalidateBulkImageSection(token,opened,edition,page,rotation);
 assert.deepEqual(rechecked.result,s.result);assert.deepEqual(rechecked.publicImageSourceReadings,s.publicImageSourceReadings);
 assert.deepEqual(rechecked.publicImageOcrObservations,[4]);assert.equal(rechecked.imageReview.untranslated,0);
 assert.equal(bulk.verifiedBulkSavedReadings(token,rechecked,edition,page,rotation).length,4);
 assert.equal(bulk.verifiedBulkSavedReadings({},rechecked,edition,page,rotation).length,0);
 const old={...opened};delete old.publicImageOcrObservations;
 const held=bulk.revalidateBulkImageSection(token,old,edition,page,rotation);
 assert.equal(held.publicImageSourceReadings.length,0,'legacy untyped duplicate still refuses the complete canonical group');
 assert.equal(bulk.verifiedBulkSavedReadings(token,old,edition,page,rotation).length,0);
 assert.equal(bulk.verifiedBulkSavedReadings(token,{...opened,publicImageOcrObservations:[0,4]},edition,page,rotation).length,0);
});
test('typed observations never accept authority, placement, translation, malformed or untyped duplicate data',()=>{
 const cases=[
  s=>s.publicImageOcrObservations=[4,4],s=>s.publicImageOcrObservations=[5],s=>s.publicImageOcrObservations=['4'],
  s=>s.publicImageOcrObservations=Array(1),s=>s.publicImageOcrObservations=null,s=>s.publicImageOcrObservations=[0],
  s=>s.result[4]='不明譯文',s=>s.unresolved[4]=false,s=>delete s.unresolved,
  s=>s.imageReview.uncertain=0,s=>s.imageReview.untranslated=2,s=>s.imageReview.labels=4,
  s=>s.labelBoxes=[{i:4,box:[1,2,3,4],figure:[0,0,5,5]}],s=>s.publicImageSourceReadings.push(marker(claims[0],4)),
 ];
 for(const mutate of cases){const s=fixture();mutate(s);assert.equal(readPublicImageOcrObservations(s),null);assert.throws(()=>readReceipt([s]));assert.equal(bulk.verifiedBulkSavedReadings(token,s,edition,page,rotation).length,0);}
 let getter=false;const s=fixture();Object.defineProperty(s,'publicImageOcrObservations',{get(){getter=true;throw Error('getter');}});
 assert.equal(readPublicImageOcrObservations(s),null);assert.equal(getter,false);
 const t=fixture();Object.defineProperty(t.publicImageOcrObservations,'0',{get(){getter=true;throw Error('getter');}});
 assert.equal(readPublicImageOcrObservations(t),null);assert.equal(getter,false);
});
test('existing single exact source proof allows only an explicit separate unresolved observation, not an untyped duplicate or forgery',()=>{
 const c=publicTechnicalImageClaims.find(c=>c.source==='FOCUS'),s={label:'PDF 第 '+c.page+' 頁 · 圖片辨識待校（2 段）',lines:[c.source,c.source],result:[c.target,c.source],unresolved:[false,true],review:true,caution:false,publicImageSourceReadings:[marker(c,0)],labelBoxes:[],publicImageOcrObservations:[1],imageReview:{images:1,labels:2,uncertain:1,untranslated:0,unplaced:1}};
 const api=new Function('currentReviewedPublicGraphicTarget','publicTechnicalImageClaim','publicTechnicalImageClaims','readVerifiedPublicImageOwner','verifiedBulkSavedMarkers','readPublicImageOcrObservations',body('../src/public-technical-image.mjs')+';return {revalidatePublicTechnicalImageSection};')(currentReviewedPublicGraphicTarget,publicTechnicalImageClaim,publicTechnicalImageClaims,(t,q)=>t===token&&q===c,()=>[],readPublicImageOcrObservations);
 assert.equal(api.revalidatePublicTechnicalImageSection(token,s,c),s);assert.equal(api.revalidatePublicTechnicalImageSection({},s,c),null);
 const legacy={...s};delete legacy.publicImageOcrObservations;assert.equal(api.revalidatePublicTechnicalImageSection(token,legacy,c),null);
 assert.equal(api.revalidatePublicTechnicalImageSection(token,{...s,publicImageOcrObservations:[0]},c),null);
});
test('actual saved OCR refresh does not translate or relabel typed unresolved observation',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function refreshConflictImageSection('),end=app.indexOf('function documentMaintenanceFor(',start);
 const s=fixture();let calls=0;const refresh=new Function('sourceConflictFor','readPrintedConflict','maintenanceContext','refreshApprovedDomainReading','guardDomainSenseDraft','readPublicImageOcrObservations',app.slice(start,end)+';return refreshConflictImageSection;')(
 ()=>false,()=>{throw Error('no provider');},()=>false,(source,value)=>{calls++;return value;},(_,q)=>q,readPublicImageOcrObservations);
 const r=await refresh(s,[],new Map(),new Map(),()=>{throw Error('no model');});
 assert.equal(calls,4,'typed unresolved OCR observation did not reach any generic translation path');
 assert.deepEqual(r.result,s.result);assert.equal(r.unresolved[4],true);assert.deepEqual(r.publicImageOcrObservations,[4]);assert.equal(r.imageReview.untranslated,0);
 await assert.rejects(refresh({...s,publicImageOcrObservations:[0]},[],new Map(),new Map(),()=>{}));
});

test('mixed true untranslated and independent OCR observation counts survive workspace and native revalidation',async()=>{
 const s=fixture();s.lines.push('Foreign OCR text');s.result.push('Foreign OCR text');s.unresolved.push(true);
 s.imageReview.labels++;s.imageReview.untranslated=1;s.imageReview.uncertain=2;
 const file=new File(['invented document bytes'],'fixture.pdf',{type:'application/pdf'});
 const opened=(await readWorkspace(await makeWorkspace([{file,sections:[],glossary:'',imageSections:[s],imageGlossary:'',repairs:[]}],'','auto'))).jobs[0].imageSections[0];
 const rechecked=bulk.revalidateBulkImageSection(token,opened,edition,page,rotation);
 assert.deepEqual(rechecked.result,s.result);assert.deepEqual(rechecked.publicImageOcrObservations,[4]);
 assert.equal(rechecked.unresolved[5],true);assert.equal(rechecked.imageReview.untranslated,1);assert.equal(rechecked.imageReview.uncertain,2);
 assert.equal(rechecked.imageReview.unplaced,4);
 const held=bulk.revalidateBulkImageSection({},opened,edition,page,rotation);
 assert.equal(held.imageReview.untranslated,5);assert.equal(held.imageReview.uncertain,2);
 assert.deepEqual(held.publicImageOcrObservations,[4]);assert.equal(readPublicImageOcrObservations(held).length,1);
});
test('actual fresh source-only producer roundtrips its separately counted OCR observations and exact native proof',async()=>{
 const producer=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',body('../src/public-technical-image-bulk.mjs')+';return {recoverBulkPublicImageReadings,bulkPublicImageReading,graphicSourceUnknownAt};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c),readPublicImageOcrObservations);
 const raw=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=raw.indexOf('const lines=[],result=[],unresolved=[],labelBoxes=[],draftPreviewLabels=[],graphicRepairCommits=[],publicImageSourceReadings=[],publicImageOcrObservations=[],observations=[],nativeDuplicateGuards=[],nativeTitleGuards=[],closedOcrGuards=[];',raw.indexOf('async function translateImages(')),mainLoop=raw.indexOf('        for(const x of data.labels){',raw.indexOf('const takeFigurePrepared=',start)),end=raw.indexOf('          const learned=canonicalMiraWipeReading',mainLoop),sectionStart=raw.indexOf("const label='PDF 第 '+index",end),sectionEnd=raw.indexOf('const recorded=alternateSourceCurrent()&&recordImageCoverage',sectionStart);
 const guardStart=raw.indexOf('const confirmationRecord=data,confirmationCurrent=takeHeldConfirmationRecord(data),',raw.indexOf('async function translateImages('));
 const guardEnd=raw.indexOf('if(confirmationCurrent&&(data.savedSection',guardStart);
 assert.ok(guardStart>0&&guardEnd>guardStart&&start>guardEnd&&end>start&&sectionStart>end&&sectionEnd>sectionStart);
 const run=new (Object.getPrototypeOf(async function(){}).constructor)('data','stopped','bulkPublicImageReading','bulkToken','bulkLive','publicTechnicalImageTarget','publicImageToken','publicImageLive','index','j','bulkRecovery','publicImageRecovery','graphicSourceUnknownAt','noConfirmedImageText','takeHeldConfirmationRecord','takeOwnerContinuationRecord','sealImmediateGraphicReading','readImmediateGraphicReading','hasExactGraphicFragmentPage','readInstalledFragmentSourceSection','noteImmediateSemanticComparison','screenReading','readReviewedOriginalRasterPartitionLabel','const closedOcrReadings=new Map(),__LITE__=false,focus=false,syntheticPublic=false,coverageDoc=j.doc,coverageContext=null,ocrContext=null,fragmentIntake=null,exactFragmentSource=null;'+raw.slice(guardStart,guardEnd)+raw.slice(start,end)+'throw Error("unexpected generic route"); }'+raw.slice(sectionStart,sectionEnd)+'return section;');
 const recovery=producer.recoverBulkPublicImageReadings(token,[{text:claims[0].source,kind:'label',confidence:99}],edition,page,rotation),fail=()=>{throw Error('ordinary provider not expected');};
 const data={labels:recovery.labels,rejected:{lowConfidence:1},sourceCoverageHeld:1,imageCount:1};
 const invoke=input=>run(input,()=>false,producer.bulkPublicImageReading,token,()=>true,fail,null,fail,page,{doc:{fileDigest:edition}},recovery,null,producer.graphicSourceUnknownAt,'no confirmed',takeHeldConfirmationRecord,takeOwnerContinuationRecord,sealImmediateGraphicReading,readImmediateGraphicReading,hasExactGraphicFragmentPage,readInstalledFragmentSourceSection,(_j,r)=>{assert.equal(r.ownerBound,true);assert.equal(r.unresolved,false);},screenReading,readReviewedOriginalRasterPartitionLabel);
 const section=await invoke(data);
 await assert.rejects(invoke({...data,labelConfirmation:{state:'confirmed'}}),/原始圖字辨識範圍或用語已變動/u,'unbound claimed confirmation must not enter the extracted producer');
 assert.equal(section.imageReview.untranslated,0);assert.equal(section.imageReview.uncertain,3);assert.equal(section.publicImageOcrObservations.length,1);
 const file=new File(['invented document bytes'],'fixture.pdf',{type:'application/pdf'});
 const opened=(await readWorkspace(await makeWorkspace([{file,sections:[],glossary:'',imageSections:[section],imageGlossary:'',repairs:[]}],'','auto'))).jobs[0].imageSections[0];
 const r=bulk.revalidateBulkImageSection(token,opened,edition,page,rotation);
 assert.deepEqual(r.result,section.result);assert.deepEqual(r.publicImageOcrObservations,section.publicImageOcrObservations);assert.equal(r.imageReview.untranslated,0);assert.equal(r.imageReview.uncertain,3);
 assert.equal(bulk.verifiedBulkSavedReadings(token,r,edition,page,rotation).length,claims.length);
});
