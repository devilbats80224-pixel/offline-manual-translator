import test from'node:test';
import assert from'node:assert/strict';
import {readFile} from'node:fs/promises';
import {PDFDocument,decodePDFRawStream} from'pdf-lib';
import packs from'../src/public-draft-result-pack.json'with{type:'json'};
import{readEarlyBundledDraft,readBundledNativeSkeleton}from'../src/reviewed-results-pack.mjs';
import{prepareAuthenticatedFullSopArchiveReading,eligibleFullSopVisualArchive,currentFullSopVisualArchiveFrame}from'../src/sop-current-visual-archive-route.mjs';
import{captureDocumentRenderGeneration}from'../src/current-render-generation.mjs';
import{captureBundledVisualDraftFrameForSave,reservePdfPreviewForSave,collectVisualDraftFramesInOrder}from'../src/pdf-preview-scope.mjs';
import{composeCurrentVisualDraftPdf}from'../src/visual-draft-pdf.mjs';
import{readScopedVerifiedOrdinaryArchive,scopedVerifiedOrdinaryArchiveLane,verifyScopedOrdinaryArchivePairs,verifyScopedOrdinaryMountedFrame,verifyScopedCurrentArchiveVisualOutput}from'./current-verified-ordinary-archive-proof.mjs';

test('authenticated generic raster SOP uses the same exact complete protected-owner archive output proof as ordinary',async()=>{
 const cases=[['foamtec-22','raster-foam22-sop',122,22],['foamtec-25','raster-foam25-sop',141,26]];
 for(const [id,lane,rows,protectedRows]of cases){
  const p=packs.find(x=>x.id===id),pin={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(pin),{sections}=await readBundledNativeSkeleton(prior.lazySource,pin);
  assert.equal(scopedVerifiedOrdinaryArchiveLane(lane,p.rawSHA),false,'no unauthenticated SOP archive');
  assert.equal(scopedVerifiedOrdinaryArchiveLane(lane,p.rawSHA,true),true,'exact current authenticated raster archive');
  assert.equal(scopedVerifiedOrdinaryArchiveLane(lane,'0'.repeat(64),true),false);
  const a=await readScopedVerifiedOrdinaryArchive({lane,sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages,authenticatedSop:true});assert.ok(a);
  const doc={fileDigest:p.rawSHA,sections,renderComparison(){assert.fail('complete exact current archive must not rerender')}},job={doc,file:{size:p.rawBytes},sections:[],imageSections:[],repairs:[],glossary:'terms'};
  const overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))},reading=prepareAuthenticatedFullSopArchiveReading({job,prior,authenticated:true,defaults:true,overrides,blocked:()=>false,current:()=>true});
  assert.ok(reading?.current());job.sections=reading.body;job.imageSections=reading.images;job.bundledDraftPrior=prior;job.bundledDraftRevision=prior.revision;job.reviewedPackCheck='draft';
  const pairs=xs=>Object.fromEntries(xs.map((r,i)=>[i+1,{source:r.lines,target:r.result}]));
  assert.ok(verifyScopedOrdinaryArchivePairs(a,pairs(job.sections),'body')>0);assert.ok(verifyScopedOrdinaryArchivePairs(a,pairs(job.imageSections),'image')>0);
  const f=a.frames[a.page-1],mounted=await verifyScopedOrdinaryMountedFrame(a,{before:Buffer.from(f.before).toString('base64'),after:Buffer.from(f.after).toString('base64')});assert.ok(mounted.protectedRows>0);
  const generation=captureDocumentRenderGeneration(job,()=>['terms']);assert.ok(generation);
  const current=()=>generation.current()&&eligibleFullSopVisualArchive({job,prior,authenticated:true,defaults:true});
  const reservation=reservePdfPreviewForSave(job,{current},current);assert.ok(reservation);assert.equal(await reservation.ready(),true);
  try{
   const collected=await collectVisualDraftFramesInOrder({pageCount:p.pages,current,canRenderMissing:()=>false,render:()=>assert.fail('must not rerender'),reuse:async(page,workCurrent)=>{const f=await captureBundledVisualDraftFrameForSave({job,page,reservation,figureRevision:()=>['terms'],workCurrent,protectedSourcePages:[]});return currentFullSopVisualArchiveFrame(f,{job,page})?f:null;}});
   assert.equal(collected.workers,0);assert.equal(collected.frames.length,p.pages);
   const output=await composeCurrentVisualDraftPdf({frames:collected.frames,sourceSHA:p.rawSHA,current});assert.equal(output.visualDraft,true);assert.equal(output.saveVerified,false);
   assert.deepEqual(await verifyScopedCurrentArchiveVisualOutput(a,output.bytes),{rows,protectedRows,pages:p.pages});
   if(id==='foamtec-22'){
    const pdf=await PDFDocument.load(output.bytes,{updateMetadata:false}),page=pdf.getPage(0),stream=new TextDecoder().decode(decodePDFRawStream(page.node.Contents().lookup(0)).decode());
    page.node.Contents().set(0,pdf.context.register(pdf.context.flateStream(stream+'\n0 0 0 rg 409 101 1 1 re f\n')));
    await assert.rejects(verifyScopedCurrentArchiveVisualOutput(a,await pdf.save()),e=>e.archiveFailure?.code==='exact source page visible raster placement and no foreign paint');
   }
  }finally{reservation.release();}
 }
 for(const [id,lane]of [['foamtec-11','native-bom-foam11-sop'],['foamtec-17','native-bom-foam17-sop'],['mit-lam-rainbow','native-mit-precondition-sop'],['rit-asml','native-atomic-primary-sop']]){
  const p=packs.find(x=>x.id===id);assert.equal(scopedVerifiedOrdinaryArchiveLane(lane,p.rawSHA,true),false,'native SOP is not the generic archive lane');
 }
 const runner=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');assert.match(runner,/readScopedVerifiedOrdinaryArchive\(\{lane,sha:row\.sha256,bytes:row\.bytes,pages:row\.pages,authenticatedSop:isSop\}\)/);assert.match(runner,/verifyScopedOrdinaryArchiveOutput\(scopedArchive,input,output\)/);
});
