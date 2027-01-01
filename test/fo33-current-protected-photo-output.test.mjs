import test from'node:test';
import assert from'node:assert/strict';
import {readFile} from'node:fs/promises';
import {PDFDocument,decodePDFRawStream} from'pdf-lib';
import packs from'../src/public-draft-result-pack.json'with{type:'json'};
import{readEarlyBundledDraft,readBundledNativeSkeleton}from'../src/reviewed-results-pack.mjs';
import{captureDocumentRenderGeneration}from'../src/current-render-generation.mjs';
import{captureBundledVisualDraftFrameForSave,reservePdfPreviewForSave,collectVisualDraftFramesInOrder}from'../src/pdf-preview-scope.mjs';
import{composeCurrentVisualDraftPdf}from'../src/visual-draft-pdf.mjs';
import{readVerifiedInsertedGraphicPage,readVerifiedRetainedAdjacentGraphicPage,verifyInsertedGraphicOutputPage}from'./current-verified-ordinary-archive-proof.mjs';

test('Fo33 retained adjacent concentration label saves actual current photo intact at identical source coordinates, independently reopened',async()=>{
 const p=packs.find(x=>x.id==='foamtec-33'),pin={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},args={...pin,pages:p.pages,page:12},prior=readEarlyBundledDraft(pin),{sections}=await readBundledNativeSkeleton(prior.lazySource,pin);
 assert.equal(typeof readVerifiedRetainedAdjacentGraphicPage,'function');
 const a=await readVerifiedRetainedAdjacentGraphicPage(args),six=await readVerifiedInsertedGraphicPage({...args,page:6});
 assert.equal(a.owners.length,4);assert.equal(a.graphics.length,1);assert.ok(a.owners.every(o=>o.changed===0));
 await assert.rejects(readVerifiedRetainedAdjacentGraphicPage({...args,sha:'0'.repeat(64)}));await assert.rejects(readVerifiedRetainedAdjacentGraphicPage({...args,bytes:args.bytes+1}));await assert.rejects(readVerifiedRetainedAdjacentGraphicPage({...args,page:6}));
 const doc={fileDigest:p.rawSHA,sections,renderComparison(){throw Error('complete exact archives must not rerender');}},job={doc,file:{size:p.rawBytes},sections:prior.body,imageSections:prior.images,bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft',repairs:[],glossary:'terms'};
 const generation=captureDocumentRenderGeneration(job,()=>['terms']);assert.ok(generation);let active=true;const current=()=>active&&generation.current();
 const reservation=reservePdfPreviewForSave(job,{current},current);assert.ok(reservation);assert.equal(await reservation.ready(),true);
 try{
  const collected=await collectVisualDraftFramesInOrder({pageCount:sections.length,current,canRenderMissing:()=>false,render:()=>{assert.fail('no rerender')},reuse:(page,workCurrent)=>captureBundledVisualDraftFrameForSave({job,page,reservation,figureRevision:()=>['terms'],workCurrent,protectedSourcePages:[]})});
  assert.equal(collected.workers,0);assert.equal(collected.frames.length,13);
  const output=await composeCurrentVisualDraftPdf({frames:collected.frames,sourceSHA:p.rawSHA,current});
  assert.equal(output.visualDraft,true);assert.equal(output.saveVerified,false);assert.equal(output.pageCount,13);
  assert.deepEqual(await verifyInsertedGraphicOutputPage(a,output.bytes,12),{rows:16,protectedRows:4});
  const sixProof=await verifyInsertedGraphicOutputPage(six,output.bytes,6);assert.equal(sixProof.protectedRows,3);
  const pdf=await PDFDocument.load(output.bytes,{updateMetadata:false}),page=pdf.getPage(11);
  const source=new TextDecoder().decode(decodePDFRawStream(page.node.Contents().lookup(0)).decode());
  // Incompatible geometry, missing image, or any painted overlay is not
  // accepted merely because the retained source reading is unchanged.
  page.node.Contents().set(0,pdf.context.register(pdf.context.flateStream(source+'\n0 0 0 rg 367 492 1 1 re f\n')));await assert.rejects(verifyInsertedGraphicOutputPage(a,await pdf.save(),12),e=>e.archiveFailure?.code==='exact source page visible raster placement and no foreign paint');
 }finally{active=false;reservation.release();}
 const testSource=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');assert.match(testSource,/docId==='foamtec-33'&&\(p===6\|\|p===12\)/);assert.match(testSource,/p===6\?readVerifiedInsertedGraphicPage:readVerifiedRetainedAdjacentGraphicPage/);
});
