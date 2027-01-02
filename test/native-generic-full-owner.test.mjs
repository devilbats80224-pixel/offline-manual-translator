import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {makeInventedGenericTargetTileFixture} from './native-generic-target-tile-fixture.mjs';
import {readReviewedGenericNativeTargetTile} from '../src/native-generic-target-tile.mjs';
import {prepareReviewedGenericFullOwnerSource,readReviewedGenericFullOwnerSource,captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent,verifyReviewedGenericFullOwnerPage,readReviewedGenericFullOwnerPart} from '../src/native-generic-stamped-page-verification.mjs';
import {appendOwnedGenericPagePaint,sealOwnedGenericPagePaint,readOwnedGenericPagePaint} from '../src/native-generic-page-paint.mjs';
const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
test('actual pure native full glyph removal, independent visibility parity and target-only fit at all five scales',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
 const p=f.pages[0],current=()=>true,sourceToken=await prepareReviewedGenericFullOwnerSource({pageToken:p.pageToken,targetTokens:[p.tileToken],source:f.source,open,OPS,current});assert.ok(sourceToken);
 const source=readReviewedGenericFullOwnerSource(sourceToken);assert.ok(source);
 const clean=source.readClean(),pdf=await PDFDocument.load(clean.slice(),{updateMetadata:false,throwOnInvalidObject:true}),t=readReviewedGenericNativeTargetTile(p.tileToken),image=await pdf.embedPng(t.readPng()),op={kind:'image',bounds:t.bounds.slice(),scope:t.scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};
 op.ownerReceipt=captureReviewedGenericNativeStamp({pageToken:p.pageToken,ordinal:0,tile:0,operation:op,targetToken:p.tileToken,current});assert.ok(op.ownerReceipt);
 const a=appendOwnedGenericPagePaint(pdf,[{page:p.page,operations:[op]}]),seal=await sealOwnedGenericPagePaint({assembly:a,candidate:clean,candidateSha:source.cleanSHA,current:()=>reviewedGenericNativeStampCurrent(op.ownerReceipt)});assert.ok(seal);
 const output=readOwnedGenericPagePaint(seal).readOutput(),part=await verifyReviewedGenericFullOwnerPage({sourceToken,assembly:seal,output,open,createCanvas,current});assert.ok(part,'actual full selective omission removes source ink outside tile without increasing target region');
 const proof=readReviewedGenericFullOwnerPart(part);assert.deepEqual(proof.proofs.map(q=>q.scale),[1,1.8,2.7,4,5]);assert.ok(proof.proofs.some(q=>q.removedExteriorPixels>0));assert.equal(proof.paintAuthority,false);
 const changed=output.slice();changed[0]^=1;assert.equal(await verifyReviewedGenericFullOwnerPage({sourceToken,assembly:seal,output:changed,open,createCanvas,current}),null);
 }finally{await f.close();}
});

test('real two-page structural join at five default and outline scales, controlled prior worker brand only',async()=>{
 const {readFile}=await import('node:fs/promises'),raw=await readFile(new URL('../src/native-generic-stamped-page-verification.mjs',import.meta.url),'utf8');
 const code=raw.replace(/^import .*;$/gmu,'').replace(/^export /gmu,'');
 let worker;
 const env={fastExactPhysicalSourceBytesEqual:(await import('../src/native-paragraph-physical-source.mjs')).fastExactPhysicalSourceBytesEqual,...(await import('../src/native-item-ownership.mjs')),...(await import('../src/source-graphic-inventory.mjs')),...(await import('../src/render-unit-revision.mjs')),...(await import('../src/native-page-text.mjs')),...(await import('../src/pdf-image-bounds.mjs')),...(await import('../src/native-generic-page-paint.mjs')),...(await import('../src/native-generic-target-tile.mjs')),...(await import('../src/pdf-native-display-replacement.mjs')),...(await import('../src/native-paragraph-physical-runtime.mjs')),...(await import('../src/pdf-native-scoped-omission.mjs')),...(await import('../src/native-original-resource-preservation.mjs')),...(await import('../src/native-logical-role-physical-candidate.mjs')),...(await import('../src/native-reviewed-damaged-host.mjs')),readReviewedWorkerJoinParts:(host,source)=>host===worker&&source===worker.source?worker:null};
 // All source/target/assembly/part/graph/render logic remains actual. Only
 // prior immutable worker brand is controlled, not the native page proof.
 const api=new Function(...Object.keys(env),code+'\nreturn {captureReviewedGenericNativePage,captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent,prepareReviewedGenericFullOwnerSource,readReviewedGenericFullOwnerSource,verifyReviewedGenericFullOwnerPage,readReviewedGenericFullOwnerPart,composeReviewedGenericDisjointOwnerPages,readReviewedGenericDisjointJoin};')(...Object.values(env));
 const f=await makeInventedGenericTargetTileFixture();try{
 const parts=[];
 for(const p of f.pages.slice(0,2)){
  const current=()=>true,pageToken=api.captureReviewedGenericNativePage({doc:f.doc,page:p.page,current}),sourceToken=await api.prepareReviewedGenericFullOwnerSource({pageToken,targetTokens:[p.tileToken],source:f.source,open,OPS,current});assert.ok(sourceToken);
  const source=api.readReviewedGenericFullOwnerSource(sourceToken),clean=source.readClean(),pdf=await PDFDocument.load(clean.slice(),{updateMetadata:false,throwOnInvalidObject:true}),t=readReviewedGenericNativeTargetTile(p.tileToken),image=await pdf.embedPng(t.readPng()),op={kind:'image',bounds:t.bounds.slice(),scope:t.scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};
  op.ownerReceipt=api.captureReviewedGenericNativeStamp({pageToken,ordinal:0,tile:0,operation:op,targetToken:p.tileToken,current});assert.ok(op.ownerReceipt);
  const a=appendOwnedGenericPagePaint(pdf,[{page:p.page,operations:[op]}]),seal=await sealOwnedGenericPagePaint({assembly:a,candidate:clean,candidateSha:source.cleanSHA,current:()=>api.reviewedGenericNativeStampCurrent(op.ownerReceipt)});assert.ok(seal);
  const output=readOwnedGenericPagePaint(seal).readOutput(),part=await api.verifyReviewedGenericFullOwnerPage({sourceToken,assembly:seal,output,open,createCanvas,current});assert.ok(part);parts.push(part);
 }
 const first=api.readReviewedGenericFullOwnerPart(parts[0]);let workerCurrent=true;worker={source:f.source,sourceSHA:f.sourceSha,pages:[1],current:()=>workerCurrent&&first.current(),readParts:()=>[{page:1,clean:first.readClean(),visible:first.readOutput(),final:first.readOutput()}]};
 const args={host:worker,parts:[parts[1]],source:f.source,open,createCanvas,current:()=>true};
 const production=await import('../src/native-generic-stamped-page-verification.mjs');assert.equal(await production.composeReviewedGenericDisjointOwnerPages(args),null,'production private prior worker brand never accepts lookalike');
 assert.equal(await api.composeReviewedGenericDisjointOwnerPages({...args,parts:[parts[0]]}),null,'same-page worker/generic overlap held');
 const join=await api.composeReviewedGenericDisjointOwnerPages(args);assert.ok(join);const view=api.readReviewedGenericDisjointJoin(join);assert.deepEqual(view.pages,[1,2]);assert.deepEqual(view.workerPages,[1]);assert.deepEqual(view.genericPages,[2]);assert.equal(view.paintAuthority,false);assert.ok(view.readOutput());
 workerCurrent=false;assert.equal(api.readReviewedGenericDisjointJoin(join),null);workerCurrent=true;assert.equal(api.readReviewedGenericDisjointJoin(join),null,'observed worker drift sticky');
 }finally{await f.close();}
});

test('pure native source visibility refuses foreign owner, duplicate, typed bytes and sticky observed stale source',async()=>{
 const {preparePureNativeOwnerVisibility}=await import('../src/pdf-native-scoped-omission.mjs'),f=await makeInventedGenericTargetTileFixture();try{
  const p=f.pages[0],b=p.unit.boxes[0],scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],target={scope,original:p.unit.orig};
  const args={source:f.source,sourceSha:f.sourceSha,pageNumber:1,targets:[target],open,OPS,current:()=>true};
  assert.equal(await preparePureNativeOwnerVisibility({...args,targets:[{scope,original:'FOREIGN LABEL'}]}),null);
  assert.equal(await preparePureNativeOwnerVisibility({...args,targets:[target,{...target,scope:scope.slice()}]}),null);
  assert.equal(await preparePureNativeOwnerVisibility({...args,targets:[{...target,scope:scope.map(v=>v+1)}]}),null);
  const forged=f.source.slice();Object.defineProperty(forged,'slice',{value:()=>f.source.slice()});assert.equal(await preparePureNativeOwnerVisibility({...args,source:forged}),null);
  let current=true;const proof=await preparePureNativeOwnerVisibility({...args,current:()=>current});assert.ok(proof);current=false;assert.equal(proof.readOmission(),null);current=true;assert.equal(proof.readVisibility(),null);
 }finally{await f.close();}
});
test('exact selected source mask never permits colored removal, hidden mismatch, target exterior or protected neighbors',async()=>{
 const {readFile}=await import('node:fs/promises'),raw=await readFile(new URL('../src/native-generic-stamped-page-verification.mjs',import.meta.url),'utf8'),{independentNativeParagraphFrames}=await import('../src/native-paragraph-physical-runtime.mjs'),code=raw.replace(/^import .*;$/gmu,'').replace(/^export /gmu,'');
 const check=new Function('independentNativeParagraphFrames',code+'\nreturn fullOwnerPixels;')(independentNativeParagraphFrames);
 const w=12,h=12,frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x,y]}),ink=(f,x,y,n=0)=>f.pixels.fill(n,(y*w+x)*4,(y*w+x)*4+3);
 const a=frame(),v=frame(),c=frame(),f=frame();ink(a,2,2);ink(a,5,3);ink(f,3,3);
 const args=[a,v,c,f,[[1,1,5,5]],[[1,1,5,5]],[[1,1,5.4,5]],[[8,8,10,10]]];
 assert.equal(check(...args).removedExteriorPixels,1);
 ink(c,5,3,120);ink(v,5,3,120);assert.equal(check(...args),false,'source omission must become white');ink(c,5,3,255);ink(v,5,3,255);
 ink(v,2,2);assert.equal(check(...args),false,'numeric and hidden source must agree exactly');ink(v,2,2,255);
 ink(f,5,3);assert.equal(check(...args),false,'target may never add ink to an authenticated source overhang');ink(f,5,3,255);
 ink(a,8,8);assert.equal(check(...args),false,'even matching independent removal cannot erase another protected native owner');
});
test('actual native source visibility preserves complete selected raw owner beyond old 24-page and 64KiB content bounds',async()=>{
 const {PDFArray,PDFName}=await import('pdf-lib'),{createHash}=await import('node:crypto'),{preparePureNativeOwnerVisibility}=await import('../src/pdf-native-scoped-omission.mjs'),{readNativePageResourceWitness}=await import('../src/pdf-native-resource-witness.mjs'),f=await makeInventedGenericTargetTileFixture();
 try{
  const d=await PDFDocument.load(f.source.slice(),{updateMetadata:false,throwOnInvalidObject:true}),N=PDFName.of,leaf=d.getPage(0).node,contents=leaf.get(N('Contents')),refs=contents instanceof PDFArray?contents.asArray():[contents];
  const note='%'+' '.repeat(65537)+'\n';leaf.set(N('Contents'),d.context.obj([...refs,d.context.register(d.context.flateStream(note))]));
  while(d.getPageCount()<25){const p=d.addPage([100,100]);p.node.set(N('Resources'),d.context.obj({}));p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q Q'))]));}
  const source=await d.save({useObjectStreams:false}),sourceSha=createHash('sha256').update(source).digest('hex'),reopened=await PDFDocument.load(source.slice());
  assert.equal(await readNativePageResourceWitness({document:reopened,pageNumber:1,ordered:true,scopedOriginalSha:sourceSha}),null,'legacy bounded resource lane stays unchanged');
  const p=f.pages[0],b=p.unit.boxes[0],scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],target={scope,original:p.unit.orig},args={source,sourceSha,pageNumber:1,targets:[target],open,OPS,current:()=>true};
  const proof=await preparePureNativeOwnerVisibility(args);assert.ok(proof);assert.deepEqual(proof.selectedOrdinals,[0]);assert.equal(proof.paintAuthority,false);assert.ok(proof.readOmission());assert.ok(proof.readVisibility());
  assert.equal(await preparePureNativeOwnerVisibility({...args,targets:[target,{...target,scope:scope.slice()}]}),null);
 }finally{await f.close();}
});
