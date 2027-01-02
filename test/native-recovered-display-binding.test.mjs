import test from 'node:test';
import assert from 'node:assert/strict';
import {bindRecoveredNativeDisplayShows as bind,captureRecoveredRecordedBBoxes,beginAdaptiveRecordedRender,finishAdaptiveRecordedOriginalFrame,readAdaptiveRecordedPageOperationProof,readAdaptiveRecordedOriginalFrame} from '../src/native-recovered-display-binding.mjs';
import {reviewedSingletonSelectedRawSHAs as hashes} from '../src/pdf-native-scoped-omission.mjs';
const ops={dependency:13,showText:14,paintImageXObject:6,paintInlineImageXObject:7,paintImageMaskXObject:8,paintImageXObjectRepeat:9,paintInlineImageXObjectGroup:10,paintImageMaskXObjectGroup:11,paintImageMaskXObjectRepeat:12};
const glyph=s=>[[{unicode:s,width:500,fontChar:s,isSpace:false}]];
const source=()=>({fnArray:[13,15,14,6,14],argsArray:[[['font']],[1,0,0,1,2,3],glyph('A'),[['image']],glyph('B')]}),display=()=>({fnArray:[15,13,7,13,14,14],argsArray:[[1,0,0,1,2,3],[['font']],[['display-image']],[['other']],glyph('A'),glyph('B')]});
function fixture(){const a=source(),b=display(),groups=[[2],[4]],h=hashes(a,ops,groups),args={sourceList:a,displayList:b,ops,groups,hashes:h};return {a,b,args};}
test('exact selected multiple source rows bind completed display raw identities, not source ordinal image',()=>{
 const f=fixture(),r=bind(f.args);assert.ok(r);assert.equal(f.b.fnArray[2]===ops.showText,false);assert.deepEqual(r.groups,[[4],[5]]);assert.equal(r.count,6);assert.equal(r.paintAuthority,false);assert.equal(r.sameList(f.b),true);
 for(const mutate of [b=>b.argsArray[0][4]++,b=>b.argsArray[4][0][0].width++,b=>b.fnArray[3]=99,b=>b.argsArray[5][0][0].unicode='C']){const x=fixture();mutate(x.b);assert.equal(bind(x.args),null);}
 const f2=fixture(),r2=bind(f2.args);assert.ok(r2);assert.equal(r2.sameList(display()),false);assert.equal(r2.current(),false);
 const f3=fixture(),r3=bind(f3.args);assert.ok(r3);f3.a.argsArray[1][4]++;assert.equal(r3.current(),false);f3.a.argsArray[1][4]--;assert.equal(r3.current(),false);
 const f4=fixture(),r4=bind(f4.args);assert.ok(r4);const old=f4.b.argsArray[5];f4.b.argsArray[5]=glyph('C');assert.equal(r4.current(),false);f4.b.argsArray[5]=old;assert.equal(r4.current(),false);
});

test('actual recorded buffer custody is sticky across equal-reference mutation and replacement',()=>{
 const buffer=new ArrayBuffer(12),record={length:3,buffer},page={recordedBBoxes:record};
 const proof=captureRecoveredRecordedBBoxes(page,record,3);assert.ok(proof);assert.equal(proof.current(),true);
 const bytes=new Uint8Array(buffer);bytes[5]=1;assert.equal(proof.current(),false);bytes[5]=0;assert.equal(proof.current(),false);
 const next=captureRecoveredRecordedBBoxes(page,record,3);assert.ok(next);page.recordedBBoxes={...record};assert.equal(next.current(),false);page.recordedBBoxes=record;assert.equal(next.current(),false);
});


test('actual pinned worker affine path fold preserves exact selected native and retained vector ink',async()=>{
 const {PDFDocument,PDFName,StandardFonts}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const {fileURLToPath}=await import('node:url'),{createHash}=await import('node:crypto');
 const {captureNativeVectorOpticalSelection,prepareNativeVectorRenderedSupport,nativeProtectedVectorTargetCurrent}=await import('../src/native-vector-optical-protection.mjs'),{readReviewedVisiblePreviewPageAtScale}=await import('../src/pdf-native-display-replacement.mjs');
 const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of,current=()=>true;
 const make=async({native=true,fold=true}={})=>{const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([220,100]),ctx=d.context,f=await d.embedFont(StandardFonts.Helvetica);p.node.set(N('Resources'),ctx.obj({Font:{F1:f.ref}}));
  // Integer shear + translation, true non-text path; source/Display fold
  // must preserve every operand deterministically, not skip the painter.
  const path=fold?'q 1 0.25 0 1 7 4 cm 100 20 m 130 20 l 130 32 l 100 32 l h f Q':'107 49 m 137 56.5 l 137 68.5 l 107 61 l h f';
  const body=['BT /F1 12 Tf 10 80 Td (Retained heading) Tj ET',...(native?['BT /F1 12 Tf 10 65 Td (Selected native row) Tj ET']:[]),'0.1 0.4 0.8 rg',path].join('\n');p.node.set(N('Contents'),ctx.register(ctx.flateStream(body)));return new Uint8Array(await d.save({useObjectStreams:false}));};
 const source=await make(),clean=await make({native:false}),explicit=await make({fold:false});
 const open=bytes=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS});
 let task,canvas;try{
  task=open(source);const pg=await (await task.promise).getPage(1),list=await pg.getOperatorList(),vp=pg.getViewport({scale:1}),shows=list.fnArray.flatMap((n,i)=>n===OPS.showText?[i]:[]);
  assert.equal(shows.length,2);const vectorIndex=list.fnArray.findIndex((n,i)=>n===OPS.constructPath&&list.fnArray[i-2]===OPS.save&&list.fnArray[i-1]===OPS.transform&&list.fnArray[i+1]===OPS.restore);assert.ok(vectorIndex>=0,'genuine source quartet');
  canvas=createCanvas(220,100);const start=beginAdaptiveRecordedRender({page:pg,canvas,viewport:vp});assert.ok(start);const render=pg.render({canvas,viewport:vp,background:'white',recordOperations:true});await render.promise;const display=render._internalRenderTask.operatorList;
  assert.ok(finishAdaptiveRecordedOriginalFrame(start,render));
  const originalProof=readAdaptiveRecordedOriginalFrame({page:pg,canvas,viewport:vp}),detached=createCanvas(20,10),localVp=pg.getViewport({scale:1,offsetX:-10,offsetY:-20});
  assert.ok(originalProof?.proof.current());assert.equal(readAdaptiveRecordedOriginalFrame({page:pg,canvas:detached,viewport:vp}),null);assert.equal(beginAdaptiveRecordedRender({page:pg,canvas:detached,viewport:localVp}),null);
  const operations=readAdaptiveRecordedPageOperationProof({page:pg,viewport:vp});assert.equal(operations,originalProof.proof);assert.equal(operations.paintAuthority,false);assert.equal(Object.hasOwn(operations,'pixels'),false);assert.equal(readAdaptiveRecordedPageOperationProof({page:pg,viewport:localVp}),null);assert.equal(readAdaptiveRecordedPageOperationProof({page:{recordedBBoxes:pg.recordedBBoxes},viewport:vp}),null);detached.width=detached.height=1;
  assert.equal(list.fnArray.length-display.fnArray.length,3,'actual worker folded exactly 3 operands');
  const groups=[[shows[1]]],rawHashes=hashes(list,OPS,groups),args={sourceList:list,displayList:display,ops:OPS,groups,hashes:rawHashes};
  const receipt=bind(args);assert.ok(receipt,'actual transformed path and selected SHOW exact');assert.equal(receipt.current(),true);
  const record=captureRecoveredRecordedBBoxes(pg,pg.recordedBBoxes,display.fnArray.length);assert.ok(record?.current());assert.equal(pg.recordedBBoxes.isEmpty(receipt.groups[0][0]),false);
  const altered=structuredClone(display);const pathIndex=altered.fnArray.indexOf(OPS.constructPath);altered.argsArray[pathIndex][1][0][1]+=1;assert.equal(bind({...args,displayList:altered}),null,'foreign path mutation cannot alias fold');
  const wrong=structuredClone(display),showIndex=receipt.groups[0][0];wrong.argsArray[showIndex][0][0].width+=1;assert.equal(bind({...args,displayList:wrong}),null,'wrong native glyph held');
  const state=structuredClone(list);state.argsArray[vectorIndex-1][4]+=1;assert.equal(bind({...args,sourceList:state}),null,'different source transform held');
  const original=await readReviewedVisiblePreviewPageAtScale(open,source,1,createCanvas,null,1),numericClean=await readReviewedVisiblePreviewPageAtScale(open,clean,1,createCanvas,null,1),unfolded=await readReviewedVisiblePreviewPageAtScale(open,explicit,1,createCanvas,null,1);assert.ok(original&&numericClean&&unfolded);
  assert.deepEqual(original.renders[0].pixels,unfolded.renders[0].pixels,'actual transformed path equals explicit original physical geometry');
  const plan=captureNativeVectorOpticalSelection({list,OPS,view:pg.view,indices:[vectorIndex],current});assert.ok(plan);
  let held=null;const support=await prepareNativeVectorRenderedSupport({plan,source,cleanPdf:clean,sourceSha:H(source),cleanSha:H(clean),pageNumber:1,expectedOriginal:original,expectedClean:numericClean,open,createCanvas,scale:1,current,onRefusal:r=>{held=r;}});assert.ok(support,'actual independent original and clean retained vector: '+held);
  const final=new Uint8Array(numericClean.renders[0].pixels);assert.equal(nativeProtectedVectorTargetCurrent(support,{target:final,current}),true);
  const vectorCell=final.findIndex((x,i)=>i%4===0&&x!==final[i+1]&&x!==255);assert.ok(vectorCell>=0);final[vectorCell]=255;assert.equal(nativeProtectedVectorTargetCurrent(support,{target:final,current}),false,'actual foreign vector ink remains protected');
  display.argsArray[showIndex][0][0].width+=1;assert.equal(receipt.current(),false);assert.equal(readAdaptiveRecordedPageOperationProof({page:pg,viewport:vp}),null);display.argsArray[showIndex][0][0].width-=1;assert.equal(receipt.current(),false,'observed mutation/restore invalidates both raw seals');assert.equal(readAdaptiveRecordedPageOperationProof({page:pg,viewport:vp}),null);
 }finally{if(canvas)canvas.width=canvas.height=1;await task?.destroy().catch(()=>{});}
});

test('ordinary preview shares genuine display correspondence across distinct owners but observed source drift is sticky across the pair',async()=>{
 const api=await import('../src/native-recovered-display-binding.mjs'),ordinary=api.bindOrdinaryPreviewDisplayShows??bind,f=fixture(),one={...f.args,groups:[[2]],hashes:hashes(f.a,ops,[[2]])},two={...f.args,groups:[[4]],hashes:hashes(f.a,ops,[[4]])};
 const a=ordinary(one),b=ordinary(two);assert.ok(a&&b);assert.deepEqual(a.groups,[[4]]);assert.deepEqual(b.groups,[[5]]);
 assert.equal(ordinary({...one,hashes:two.hashes}),null);assert.equal(ordinary({...one,groups:[[1]],hashes:null}),null);
 assert.equal(ordinary({...two,groups:[[2]]}),null);
 const old=f.b.argsArray[5][0][0].width;f.b.argsArray[5][0][0].width++;assert.equal(a.current(),false);f.b.argsArray[5][0][0].width=old;
 assert.equal(b.current(),false,'all owners of the same observed stale actual renderer must hold');
 assert.equal(ordinary(one),null);assert.equal(ordinary(two),null,'no second correspondence may silently reseal a restored live pair');
 const other=fixture();assert.ok(ordinary(other.args),'a genuine independent parser pair is not poisoned');
});

test('complete current source and display binding includes every selected group beyond old 24 limit, rejects actual foreign drift',async()=>{
 const {bindOrdinaryPreviewDisplayShows}=await import('../src/native-recovered-display-binding.mjs');
 const a={fnArray:Array(26).fill(ops.showText),argsArray:Array.from({length:26},(_,i)=>glyph(String.fromCharCode(65+i)))},b=structuredClone(a),groups=Array.from({length:26},(_,i)=>[i]),args={sourceList:a,displayList:b,ops,groups,hashes:hashes(a,ops,groups)};
 for(const bindFn of [bind,bindOrdinaryPreviewDisplayShows]){const proof=bindFn(args);assert.ok(proof);assert.deepEqual(proof.groups,groups);assert.equal(proof.paintAuthority,false);}
 b.argsArray[25][0][0].unicode='foreign';assert.equal(bind(args),null);assert.equal(bindOrdinaryPreviewDisplayShows(args),null);
});
