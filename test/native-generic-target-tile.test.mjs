import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {makeInventedGenericTargetTileFixture} from './native-generic-target-tile-fixture.mjs';
import {prepareReviewedGenericNativeTargetTile,readReviewedGenericNativeTargetTile,bindReviewedGenericTargetImage,reviewedGenericTilePixelDiagnostic} from '../src/native-generic-target-tile.mjs';
import {captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent} from '../src/native-generic-stamped-page-verification.mjs';
import {appendOwnedGenericPagePaint,sealOwnedGenericPagePaint,readOwnedGenericPagePaint} from '../src/native-generic-page-paint.mjs';
import {noteRenderUnitChange} from '../src/render-unit-revision.mjs';
test('actual independent native target tile proof, exact PNG image and append-only page seal',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
 const pdf=await PDFDocument.load(f.source.slice(),{updateMetadata:false,throwOnInvalidObject:true}),groups=[];
 for(const p of f.pages.slice(0,2)){const t=readReviewedGenericNativeTargetTile(p.tileToken);assert.ok(t);const image=await pdf.embedPng(t.readPng()),operation={kind:'image',bounds:t.bounds.slice(),scope:t.scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};
 assert.equal(captureReviewedGenericNativeStamp({pageToken:p.pageToken,ordinal:0,tile:0,operation,current:()=>true}),null,'RED: padded actual tile is not within original ownership');
 const owner=captureReviewedGenericNativeStamp({pageToken:p.pageToken,ordinal:0,tile:0,operation,targetToken:p.tileToken,current:()=>true});assert.ok(owner);operation.ownerReceipt=owner;assert.ok(reviewedGenericNativeStampCurrent(owner));groups.push({page:p.page,operations:[operation]});}
 const assembly=appendOwnedGenericPagePaint(pdf,groups);assert.ok(assembly);const seal=await sealOwnedGenericPagePaint({assembly,candidate:f.source,candidateSha:f.sourceSha,current:()=>groups.every(g=>reviewedGenericNativeStampCurrent(g.operations[0].ownerReceipt))});assert.ok(seal);assert.ok(readOwnedGenericPagePaint(seal));
 const p=f.pages[0];noteRenderUnitChange(p.unit);p.unit.put('其他');assert.equal(readReviewedGenericNativeTargetTile(p.tileToken),null);p.unit.put('測試');assert.equal(readReviewedGenericNativeTargetTile(p.tileToken),null);assert.equal(readOwnedGenericPagePaint(seal),null);
 }finally{await f.close();}
});
test('wrong target, other canvas and changed bytes do not become target proof',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
 const p=f.pages[0],a=p.args,refusals=[];assert.equal(await prepareReviewedGenericNativeTargetTile({...a,run:{...a.run,v:'其他'},onRefusal:r=>refusals.push(r)}),null);assert.deepEqual(refusals,['run-baseline']);refusals.length=0;assert.equal(await prepareReviewedGenericNativeTargetTile({...a,canvas:a.createCanvas(a.canvas.width,a.canvas.height),onRefusal:r=>refusals.push(r)}),null);assert.deepEqual(refusals,['target-pixels']);
 const t=readReviewedGenericNativeTargetTile(p.tileToken),pdf=await PDFDocument.load(f.source.slice()),dummy=a.createCanvas(t.width,t.height);dummy.getContext('2d').fillRect(0,0,t.width,t.height);assert.equal(bindReviewedGenericTargetImage(p.tileToken,await pdf.embedPng(dummy.toBuffer('image/png'))),null);dummy.width=dummy.height=0;assert.ok(t);
 const tiny=a.createCanvas(1,1);assert.equal(bindReviewedGenericTargetImage(p.tileToken,await pdf.embedPng(tiny.toBuffer('image/png'))),null);tiny.width=tiny.height=0;
 const g=a.canvas.getContext('2d');g.fillStyle='red';g.fillRect(0,0,2,2);refusals.length=0;assert.equal(await prepareReviewedGenericNativeTargetTile({...a,onRefusal:r=>refusals.push(r)}),null);assert.deepEqual(refusals,['target-pixels']);
 const original=t.readPng();const copy=t.readPng();copy[0]^=1;assert.deepEqual(t.readPng(),original);
 }finally{await f.close();}
});
test('controlled prior host boundary: actual independent reopen still holds ink outside original owner despite target proof',async()=>{
 const {readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const raw=await readFile(new URL('../src/native-generic-stamped-page-verification.mjs',import.meta.url),'utf8'),start=raw.indexOf('function hostInfo(host){'),end=raw.indexOf('// Pure five-scale pixel predicate:',start);
 const code=(raw.slice(0,start)+'const hostInfo=controlledHostInfo;\n'+raw.slice(end)).replace(/^import .*;$/gmu,'').replace(/^export /gmu,'');
 const env={fastExactPhysicalSourceBytesEqual:(await import('../src/native-paragraph-physical-source.mjs')).fastExactPhysicalSourceBytesEqual,...(await import('../src/native-item-ownership.mjs')),...(await import('../src/source-graphic-inventory.mjs')),...(await import('../src/render-unit-revision.mjs')),...(await import('../src/native-page-text.mjs')),...(await import('../src/pdf-image-bounds.mjs')),...(await import('../src/native-generic-page-paint.mjs')),...(await import('../src/native-generic-target-tile.mjs')),...(await import('../src/pdf-native-display-replacement.mjs')),...(await import('../src/native-paragraph-physical-runtime.mjs')),controlledHostInfo:h=>h};
 const api=new Function(...Object.keys(env),code+'\nreturn {captureReviewedGenericNativePage,captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent,verifyReviewedGenericTargetStampedPages,verifyReviewedGenericStampedPages};')(...Object.values(env));
 const f=await makeInventedGenericTargetTileFixture();try{
 const pdf=await PDFDocument.load(f.source.slice(),{updateMetadata:false,throwOnInvalidObject:true}),p=f.pages[0],t=readReviewedGenericNativeTargetTile(p.tileToken),pageToken=api.captureReviewedGenericNativePage({doc:f.doc,page:1,current:()=>true}),image=await pdf.embedPng(t.readPng()),op={kind:'image',bounds:t.bounds.slice(),scope:t.scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};
 op.ownerReceipt=api.captureReviewedGenericNativeStamp({pageToken,ordinal:0,tile:0,operation:op,targetToken:p.tileToken,current:()=>true});assert.ok(op.ownerReceipt);
 const assembly=appendOwnedGenericPagePaint(pdf,[{page:1,operations:[op]}]),seal=await sealOwnedGenericPagePaint({assembly,candidate:f.source,candidateSha:f.sourceSha,current:()=>api.reviewedGenericNativeStampCurrent(op.ownerReceipt)});assert.ok(seal);
 const output=readOwnedGenericPagePaint(seal).readOutput(),host={sourceSHA:f.sourceSha,candidateSHA:f.sourceSha,protected:new Map(),live:()=>true,read:()=>f.source.slice()},fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),args={host,assembly:seal,doc:f.doc,source:f.source,output,OPS,createCanvas,open:(data,extra)=>getDocument({data,disableFontFace:false,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra}),current:()=>true};
 assert.equal(await api.verifyReviewedGenericStampedPages(args),false,'neither preservation-only route nor caller flag can claim target proof');
 assert.equal(await api.verifyReviewedGenericTargetStampedPages(args),false,'actual 1.8x default source has nonwhite pixel outside owner in deterministic pad');
 }finally{await f.close();}
});

test('actual completed source raster pixels are privately sealed and observed drift stays revoked after restoration',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
 for(const p of f.pages.slice(0,2)){const a=p.args,canvas=p.page===1?p.before:p.clean,g=canvas.getContext('2d'),x=Math.floor(a.style.left)+2,y=Math.floor(a.style.top)+2,old=g.getImageData(x,y,4,4);g.fillStyle='black';g.fillRect(x,y,4,4);assert.equal(await prepareReviewedGenericNativeTargetTile(a),null,'RED old accepted an unrelated same-owner pixel after render completion');g.putImageData(old,x,y);assert.equal(await prepareReviewedGenericNativeTargetTile(a),null,'observed drift permanently revokes source raster');}
 }finally{await f.close();}
});

test('bounded pixel diagnostic distinguishes backing and target state or glyph without raw pixels',()=>{
 const clean=new Uint8ClampedArray(16).fill(255),target=clean.slice(),actual=clean.slice(),backing=clean.slice();target[0]=32;actual[0]=33;actual[7]=0;
 const args={backing,clean,target,actual,width:2,height:2};
 assert.deepEqual(reviewedGenericTilePixelDiagnostic(args),{backingPixels:0,targetPixels:2,alphaPixels:1,outsideExpectedInk:1,maxChannelDelta:255,first:'target-glyph-or-state'});
 backing[8]=254;assert.equal(reviewedGenericTilePixelDiagnostic(args).first,'backing');
 assert.equal(reviewedGenericTilePixelDiagnostic({...args,backing:null}).first,'backing-unobserved');
 assert.equal(reviewedGenericTilePixelDiagnostic({...args,width:100000}),null);
});
