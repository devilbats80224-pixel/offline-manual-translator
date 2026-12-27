import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PDFDocument} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {makeInventedGenericTargetTileFixture} from './native-generic-target-tile-fixture.mjs';
import {readReviewedGenericNativeTargetTile} from '../src/native-generic-target-tile.mjs';
import {preparePureNativeOwnerVisibility} from '../src/pdf-native-scoped-omission.mjs';
import {appendOwnedGenericPagePaint,sealOwnedGenericPagePaint,readOwnedGenericPagePaint} from '../src/native-generic-page-paint.mjs';
const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
test('same page native full-owner and complete mixed disjoint compose preserve actual prior worker derivative all five scales',async()=>{
 const raw=await readFile(new URL('../src/native-generic-stamped-page-verification.mjs',import.meta.url),'utf8'),code=raw.replace(/^import .*;$/gmu,'').replace(/^export /gmu,'');let worker;const batches=new WeakMap();let ledgerReads=0,ledgerChecks=0;
 const env={fastExactPhysicalSourceBytesEqual:(await import('../src/native-paragraph-physical-source.mjs')).fastExactPhysicalSourceBytesEqual,...(await import('../src/native-item-ownership.mjs')),...(await import('../src/source-graphic-inventory.mjs')),...(await import('../src/render-unit-revision.mjs')),...(await import('../src/native-page-text.mjs')),...(await import('../src/pdf-image-bounds.mjs')),...(await import('../src/native-generic-page-paint.mjs')),...(await import('../src/native-generic-target-tile.mjs')),...(await import('../src/pdf-native-display-replacement.mjs')),...(await import('../src/native-paragraph-physical-runtime.mjs')),...(await import('../src/pdf-native-scoped-omission.mjs')),...(await import('../src/native-original-resource-preservation.mjs')),...(await import('../src/native-logical-role-physical-candidate.mjs')),...(await import('../src/native-reviewed-damaged-host.mjs')),readReviewedWorkerSamePageLayers:(host,source,page)=>host===worker&&source===worker.source&&page===worker.page?worker:null,readReviewedGenericMixedBatch:token=>{ledgerReads++;const r=batches.get(token);return r?.current()?r:null;}};
 // Only prior host and private collector batch boundaries are controlled.
 // The real collector's full-ledger freeze is covered by its separate test. Both source owner masks and
 // actual original/worker-clean/final layers are independently rendered and
 // verified using the unmodified production code and real invented PDF.
 const api=new Function(...Object.keys(env),code+'\nreturn {captureReviewedGenericNativePage,captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent,prepareReviewedGenericFullOwnerSource,readReviewedGenericFullOwnerSource,verifyReviewedGenericFullOwnerPage,readReviewedGenericFullOwnerPart,prepareReviewedGenericSamePageSource,readReviewedGenericSamePageSource,verifyReviewedGenericSamePageOutput,readReviewedGenericSamePageOutput,composeReviewedGenericMixedOwnerPages,readReviewedGenericMixedOwnerOutput,renderReviewedGenericSamePagePreview};')(...Object.values(env));
 const f=await makeInventedGenericTargetTileFixture({ordinals:[0,1]});try{
 const p=f.pages[0],current=()=>true,pageToken=api.captureReviewedGenericNativePage({doc:f.doc,page:1,current}),[generic,workerTile]=p.tiles;
 const assemble=async(clean,cleanSHA,tile,ordinal,pToken=pageToken,page=1)=>{const pdf=await PDFDocument.load(clean.slice(),{updateMetadata:false,throwOnInvalidObject:true}),t=readReviewedGenericNativeTargetTile(tile.tileToken),image=await pdf.embedPng(t.readPng()),op={kind:'image',bounds:t.bounds.slice(),scope:t.scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};op.ownerReceipt=api.captureReviewedGenericNativeStamp({pageToken:pToken,ordinal,tile:0,operation:op,targetToken:tile.tileToken,current});assert.ok(op.ownerReceipt);const a=appendOwnedGenericPagePaint(pdf,[{page,operations:[op]}]),seal=await sealOwnedGenericPagePaint({assembly:a,candidate:clean,candidateSha:cleanSHA,current:()=>api.reviewedGenericNativeStampCurrent(op.ownerReceipt)});assert.ok(seal);return {assembly:seal,output:readOwnedGenericPagePaint(seal).readOutput()};};
 const workerSource=await api.prepareReviewedGenericFullOwnerSource({pageToken,targetTokens:[workerTile.tileToken],source:f.source,open,OPS,current});assert.ok(workerSource);
 const source=api.readReviewedGenericFullOwnerSource(workerSource),w=await assemble(source.readClean(),source.cleanSHA,workerTile,1),workerPart=await api.verifyReviewedGenericFullOwnerPage({sourceToken:workerSource,...w,open,createCanvas,current});assert.ok(workerPart);
 const prior=api.readReviewedGenericFullOwnerPart(workerPart),box=workerTile.unit.boxes[0],scope=[box.x,box.y-box.h*.22,box.x+box.w,box.y+box.h],priorRaw=await preparePureNativeOwnerVisibility({pageNumber:1,source:f.source,sourceSha:f.sourceSha,targets:[{scope,original:workerTile.unit.orig}],open,OPS,current});assert.ok(priorRaw);
 let workerCurrent=true;worker={page:1,source:f.source,sourceSHA:f.sourceSha,cleanSHA:prior.cleanSHA,finalSHA:prior.finalSHA,scopes:[scope],selectedOperators:priorRaw.selectedOperatorGroups.flat(),selectedRawSHAs:priorRaw.selectedRawSHAs.flat(),readClean:prior.readClean,readFinal:prior.readOutput,current:()=>workerCurrent&&prior.current()};
 const args={host:worker,pageToken,targetTokens:[generic.tileToken],source:f.source,open,OPS,current};
 const production=await import('../src/native-generic-stamped-page-verification.mjs');assert.equal(await production.prepareReviewedGenericSamePageSource(args),null,'forged prior host never production-authorized');
 assert.equal(await api.prepareReviewedGenericSamePageSource({...args,targetTokens:[workerTile.tileToken]}),null,'same original worker glyph may not be generically removed');
 const token=await api.prepareReviewedGenericSamePageSource(args);assert.ok(token,'exact surviving original and worker-clean raw group match, prefix transplant verified');
 const combined=api.readReviewedGenericSamePageSource(token),output=await assemble(combined.readClean(),combined.cleanSHA,generic,0),final=await api.verifyReviewedGenericSamePageOutput({sourceToken:token,...output,open,createCanvas,current});assert.ok(final,'same-page source mask exact and prior worker pixels preserved');
 const result=api.readReviewedGenericSamePageOutput(final);assert.deepEqual(result.proofs.map(p=>p.scale),[1,1.8,2.7,4,5]);assert.ok(result.proofs.every(p=>p.workerPreserved&&p.independentVisibilityEqual));assert.ok(result.proofs.some(p=>p.removedExteriorPixels>0));assert.equal(result.paintAuthority,false);
 const frames=[createCanvas(1,1),createCanvas(1,1)],display=await api.renderReviewedGenericSamePagePreview({token:final,canvases:frames,open,current});assert.ok(display);assert.equal(display.viewport.scale,1);assert.equal(display.viewport.rotation,0);assert.ok(display.current());
 const ctx=frames[1].getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,1,1);assert.equal(display.current(),false);ctx.fillStyle='#fff';ctx.fillRect(0,0,1,1);assert.equal(display.current(),false);for(const canvas of frames)canvas.width=canvas.height=0;

 const foreign=output.output.slice();foreign[0]^=1;assert.equal(await api.verifyReviewedGenericSamePageOutput({sourceToken:token,assembly:output.assembly,output:foreign,open,createCanvas,current}),null);
 const parts=[];
 for(const next of f.pages.slice(1)){
  const page=next.page,pToken=api.captureReviewedGenericNativePage({doc:f.doc,page,current}),t=next.tiles[0],sourceToken=await api.prepareReviewedGenericFullOwnerSource({pageToken:pToken,targetTokens:[t.tileToken],source:f.source,open,OPS,current});assert.ok(sourceToken);
  const clean=api.readReviewedGenericFullOwnerSource(sourceToken),partOutput=await assemble(clean.readClean(),clean.cleanSHA,t,0,pToken,page),part=await api.verifyReviewedGenericFullOwnerPage({sourceToken,...partOutput,open,createCanvas,current});assert.ok(part);parts.push(part);
 }
 const batch=(members,pages)=>{const token=Object.freeze({});batches.set(token,Object.freeze({samePageToken:final,parts:Object.freeze(members.slice()),expectedPages:Object.freeze(pages.slice()),source:f.source,current:()=>{ledgerChecks++;return !!api.readReviewedGenericSamePageOutput(final)&&members.every(p=>!!api.readReviewedGenericFullOwnerPart(p));}}));return token;};
 const batchToken=batch(parts,[1,2,3]),mixedArgs={batchToken,source:f.source,open,createCanvas,current};
 const oldSubset={samePageToken:final,parts:[parts[0]],expectedPages:Object.freeze([1,2]),source:f.source,open,createCanvas,current};
 assert.equal(await api.composeReviewedGenericMixedOwnerPages(oldSubset),null,'RED old accepted shrunk caller page set and omitted page3; no bare part authority');
 assert.equal(await api.composeReviewedGenericMixedOwnerPages({...mixedArgs,parts:[parts[0]],expectedPages:Object.freeze([1,2])}),null,'genuine private batch cannot be overridden by shrunk caller set');
 assert.equal(await api.composeReviewedGenericMixedOwnerPages({...mixedArgs,batchToken:Object.freeze({...batchToken})}),null,'copied collector receipt held');
 assert.equal(await production.composeReviewedGenericMixedOwnerPages(mixedArgs),null,'production collector cannot authorize synthetic brand');
 assert.equal(await api.composeReviewedGenericMixedOwnerPages({...mixedArgs,batchToken:batch([parts[0],parts[0]],[1,2,3])}),null,'duplicate part held even inside controlled test boundary');
 assert.equal(await api.composeReviewedGenericMixedOwnerPages({...mixedArgs,batchToken:batch(parts,[1,2,4])}),null,'foreign expected page held');
 const foreignSource=f.source.slice();foreignSource[0]^=1;assert.equal(await api.composeReviewedGenericMixedOwnerPages({...mixedArgs,source:foreignSource}),null,'foreign edition held');
 assert.equal(await api.composeReviewedGenericMixedOwnerPages({...mixedArgs,current:()=>false}),null,'stale input held');
 const foreignDoc=await makeInventedGenericTargetTileFixture();try{
  assert.equal(foreignDoc.sourceSha,f.sourceSha);assert.notEqual(foreignDoc.doc,f.doc);
  const p=foreignDoc.pages[2],pToken=api.captureReviewedGenericNativePage({doc:foreignDoc.doc,page:p.page,current}),sourceToken=await api.prepareReviewedGenericFullOwnerSource({pageToken:pToken,targetTokens:[p.tileToken],source:foreignDoc.source,open,OPS,current}),clean=api.readReviewedGenericFullOwnerSource(sourceToken),paint=await assemble(clean.readClean(),clean.cleanSHA,p,0,pToken,p.page),part=await api.verifyReviewedGenericFullOwnerPage({sourceToken,...paint,open,createCanvas,current});assert.ok(part);
  assert.equal(await api.composeReviewedGenericMixedOwnerPages({...mixedArgs,batchToken:batch([parts[0],part],[1,2,3])}),null,'same edition but foreign document private target state held');
 }finally{await foreignDoc.close();}

 const beforeReads=ledgerReads,beforeChecks=ledgerChecks;let priorRead=beforeReads,openCount=0;
 const mixed=await api.composeReviewedGenericMixedOwnerPages({...mixedArgs,current:batches.get(batchToken).current,open:(...args)=>{assert.ok(ledgerReads>priorRead,'fresh private ledger reproof before each independent render await');priorRead=ledgerReads;openCount++;return open(...args);}});
 assert.equal(openCount,60,'all three pages, five scales, two modes, two real renders');assert.equal(ledgerChecks-beforeChecks,ledgerReads-beforeReads,'same private collector current runs exactly once per reader boundary, not recursive duplicates');
 assert.ok(mixed,'real three-page actual graph transplant and exact default/outline reopen at all five scales');
 const mixedView=api.readReviewedGenericMixedOwnerOutput(mixed);assert.deepEqual(mixedView.pages,[1,2,3]);assert.deepEqual(mixedView.disjointPages,[2,3]);assert.equal(mixedView.samePage,1);assert.equal(mixedView.paintAuthority,false);assert.ok(mixedView.readOutput());
 assert.equal(await api.composeReviewedGenericMixedOwnerPages(mixedArgs),null,'one-use mixed capabilities cannot replay');
 workerCurrent=false;assert.equal(api.readReviewedGenericMixedOwnerOutput(mixed),null);workerCurrent=true;assert.equal(api.readReviewedGenericMixedOwnerOutput(mixed),null,'mixed sticky current');
 workerCurrent=false;assert.equal(api.readReviewedGenericSamePageOutput(final),null);workerCurrent=true;assert.equal(api.readReviewedGenericSamePageOutput(final),null);
 }finally{await f.close();}
});

test('exact sparse source mask cannot erase a worker or neighboring pixel and target source cannot change color',async()=>{
 const raw=await readFile(new URL('../src/native-generic-stamped-page-verification.mjs',import.meta.url),'utf8'),code=raw.replace(/^import .*;$/gmu,'').replace(/^export /gmu,''),{independentNativeParagraphFrames}=await import('../src/native-paragraph-physical-runtime.mjs');
 const api=new Function('independentNativeParagraphFrames',code+'\nreturn {deriveSamePageSourceMask,matchSamePageWorkerMask};')(independentNativeParagraphFrames);
 const frame=()=>({w:10,h:10,pixels:new Uint8ClampedArray(400).fill(255),point:(x,y)=>[x,y]}),ink=(f,x,y,n=0)=>f.pixels.fill(n,(y*10+x)*4,(y*10+x)*4+3);
 const a=frame(),h=frame(),c=frame(),w=frame(),wh=frame(),wc=frame();ink(a,2,2,80);ink(a,5,3,175);ink(w,2,2,80);ink(w,5,3,175);for(const f of [w,wh,wc])ink(f,8,8,40);
 const mask=api.deriveSamePageSourceMask(a,h,c,[[1,1,5,5]],[[7,7,9,9]]);assert.ok(mask);assert.equal(mask.indices.length,2);assert.equal(api.matchSamePageWorkerMask(mask,w,wh,wc).removedExteriorPixels,1);
 ink(w,5,3,120);assert.equal(api.matchSamePageWorkerMask(mask,w,wh,wc),false,'unknown actual worker RGB cannot be treated as original source');ink(w,5,3,175);
 ink(wc,8,8,255);ink(wh,8,8,255);assert.equal(api.matchSamePageWorkerMask(mask,w,wh,wc),false,'exact worker ink must remain unchanged');ink(wc,8,8,40);ink(wh,8,8,40);
 ink(wh,2,2,100);assert.equal(api.matchSamePageWorkerMask(mask,w,wh,wc),false,'worker hidden/numeric omission must be identical');ink(wh,2,2,255);
 ink(a,8,8,50);assert.equal(api.deriveSamePageSourceMask(a,h,c,[[1,1,5,5]],[[7,7,9,9]]),null,'even exact source mask cannot remove protected neighbor');
});
