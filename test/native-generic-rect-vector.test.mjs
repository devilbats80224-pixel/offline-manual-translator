import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {makeInventedGenericTargetTileFixture} from './native-generic-target-tile-fixture.mjs';
import {captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent,prepareReviewedGenericFullOwnerSource,readReviewedGenericFullOwnerSource,verifyReviewedGenericFullOwnerPage,readReviewedGenericFullOwnerPart,readReviewedGenericNativeVectorScopes} from '../src/native-generic-stamped-page-verification.mjs';
import {exactRectVectorSourceWitness,exactRectVectorSourcesEqual,rectVectorDisjointFromScopes} from '../src/native-rect-vector-source.mjs';
import {preparePureNativeOwnerVisibility,prepareRectVectorOwnerVisibility} from '../src/pdf-native-scoped-omission.mjs';
import {readReviewedGenericNativeTargetTile} from '../src/native-generic-target-tile.mjs';
import {appendOwnedGenericPagePaint,sealOwnedGenericPagePaint,readOwnedGenericPagePaint} from '../src/native-generic-page-paint.mjs';
const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
test('exact independent rectangle vector source, original glyph and target proof preserve painted vector all five scales',async()=>{
 const f=await makeInventedGenericTargetTileFixture({vector:true});try{
  const p=f.pages[0],current=()=>true;assert.equal(readReviewedGenericNativeVectorScopes(p.pageToken).length,1);
  const b=p.unit.boxes[0],targets=[{scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],original:p.unit.orig}],sourceArgs={source:f.source,sourceSha:f.sourceSha,pageNumber:1,targets,open,OPS,current};
  assert.equal(await preparePureNativeOwnerVisibility(sourceArgs),null,'old pure source must still hold vector');
  const source=await prepareRectVectorOwnerVisibility(sourceArgs);assert.ok(source);assert.equal(source.vectorCount,1);
  const sourceToken=await prepareReviewedGenericFullOwnerSource({pageToken:p.pageToken,targetTokens:[p.tileToken],source:f.source,open,OPS,current});assert.ok(sourceToken);
  const c=readReviewedGenericFullOwnerSource(sourceToken),clean=c.readClean(),doc=await PDFDocument.load(clean.slice(),{updateMetadata:false,throwOnInvalidObject:true}),t=readReviewedGenericNativeTargetTile(p.tileToken),image=await doc.embedPng(t.readPng()),op={kind:'image',bounds:t.bounds.slice(),scope:t.scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};
  op.ownerReceipt=captureReviewedGenericNativeStamp({pageToken:p.pageToken,ordinal:0,tile:0,operation:op,targetToken:p.tileToken,current});assert.ok(op.ownerReceipt);
  const a=appendOwnedGenericPagePaint(doc,[{page:1,operations:[op]}]),assembly=await sealOwnedGenericPagePaint({assembly:a,candidate:clean,candidateSha:c.cleanSHA,current:()=>reviewedGenericNativeStampCurrent(op.ownerReceipt)});assert.ok(assembly);
  const output=readOwnedGenericPagePaint(assembly).readOutput(),part=await verifyReviewedGenericFullOwnerPage({sourceToken,assembly,output,open,createCanvas,current});assert.ok(part);const proof=readReviewedGenericFullOwnerPart(part);assert.deepEqual(proof.proofs.map(q=>q.scale),[1,1.8,2.7,4,5]);assert.equal(proof.paintAuthority,false);
  const task=open(f.source.slice());try{
   const pg=await(await task.promise).getPage(1),list=await pg.getOperatorList(),args={list,OPS,view:pg.view,annotationCount:0},w=exactRectVectorSourceWitness(args);assert.ok(w);assert.equal(exactRectVectorSourcesEqual(w,{...w}),false);assert.equal(rectVectorDisjointFromScopes(w,[w.rects[0].slice()]),false);
   const i=list.fnArray.findIndex((k,i)=>k===OPS.constructPath&&[OPS.fill,OPS.eoFill].includes(list.argsArray[i]?.[0])),[mode,paths,raw]=list.argsArray[i],modify=(k,a)=>{const fnArray=list.fnArray.slice(),argsArray=list.argsArray.slice();fnArray[i]=k;argsArray[i]=a;return {fnArray,argsArray};};
   for(const k of [OPS.stroke,OPS.clip,OPS.setGState,OPS.shadingFill,OPS.paintImageXObject,OPS.beginAnnotation])assert.equal(exactRectVectorSourceWitness({...args,list:modify(k,list.argsArray[i])}),null);
   const wrong=raw.slice();wrong[0]+=.5;assert.equal(exactRectVectorSourceWitness({...args,list:modify(OPS.constructPath,[mode,paths,wrong])}),null);
   const path=paths[0].slice();path[4]+=.5;assert.equal(exactRectVectorSourceWitness({...args,list:modify(OPS.constructPath,[mode,[path],raw])}),null);
   const alias=paths[0].slice();Object.defineProperty(alias,Symbol.iterator,{value:function*(){yield* paths[0];}});assert.equal(exactRectVectorSourceWitness({...args,list:modify(OPS.constructPath,[mode,[alias],raw])}),null);
   assert.equal(exactRectVectorSourceWitness({...args,annotationCount:1}),null);
  }finally{await task.destroy();}
 }finally{await f.close();}
});
