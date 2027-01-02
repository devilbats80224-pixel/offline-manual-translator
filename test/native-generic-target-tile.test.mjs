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

// Only the first closed passive draw-state category crosses the existing
// strict refusal boundary; no text, font values, metrics or raw pixels.
test('generic tile observed actual and replay pre-fill states classify exact differences without permission to paint',async()=>{
 const {captureReviewedGenericDrawState,reviewedGenericTileDrawStateDiagnostic,reviewedGenericTilePixelDiagnostic}=await import('../src/native-generic-target-tile.mjs');
 const context={font:'30px serif',textAlign:'start',textBaseline:'alphabetic',direction:'inherit',fontKerning:'auto',fontStretch:'normal',fontVariantCaps:'normal',textRendering:'auto',letterSpacing:'0px',wordSpacing:'0px',fillStyle:'#000000',globalAlpha:1,globalCompositeOperation:'source-over',shadowBlur:0,shadowColor:'rgba(0, 0, 0, 0)',shadowOffsetX:0,shadowOffsetY:0,filter:'none',getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),canvas:{ownerDocument:{fonts:{status:'loaded'}}}};
 const metrics={width:25,actualBoundingBoxLeft:0,actualBoundingBoxRight:25,actualBoundingBoxAscent:20,actualBoundingBoxDescent:4,fontBoundingBoxAscent:22,fontBoundingBoxDescent:6};
 const capture=(ctx=context,m=metrics,x=.2,y=20)=>captureReviewedGenericDrawState(ctx,m,x,y);
 const original=capture();assert.ok(original);assert.deepEqual(Reflect.ownKeys(original),[]);
 for(const [other,kind] of [[capture(),'captured-state-equal'],[capture({...context,font:'30px sans-serif'}),'font-selection'],[capture({...context,canvas:{ownerDocument:{fonts:{status:'loading'}}}}),'font-loading'],[capture({...context,fontKerning:'none'}),'text-layout'],[capture(context,{...metrics,actualBoundingBoxRight:26}),'metrics'],[capture({...context,fillStyle:'#010101'}),'ink-style'],[capture({...context,globalAlpha:.9}),'compositing'],[capture({...context,getTransform:()=>({a:1,b:0,c:0,d:1,e:.1,f:0})}),'transform'],[capture(context,metrics,.3,20),'draw-origin'],[{},'unobserved']])assert.equal(reviewedGenericTileDrawStateDiagnostic(original,other),kind);
 const mutable={...context},before=capture(mutable);mutable.font='30px sans-serif';assert.equal(reviewedGenericTileDrawStateDiagnostic(before,capture(mutable)),'font-selection');
 const clean=new Uint8ClampedArray(16).fill(255),target=clean.slice(),actual=clean.slice();target[0]=32;actual[0]=33;
 const base={backing:clean,clean,target,actual,width:2,height:2};
 const detail=reviewedGenericTilePixelDiagnostic({...base,actualDrawState:original,replayedDrawState:capture(context,{...metrics,actualBoundingBoxRight:26})});
 assert.equal(detail.first,'target-glyph-or-state');assert.equal(detail.drawState,'metrics');assert.equal(detail.targetPixels,1);
 assert.equal(reviewedGenericTilePixelDiagnostic({...base,actual:target,actualDrawState:original,replayedDrawState:capture()}).drawState,undefined);
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),tile=await readFile(new URL('../src/native-generic-target-tile.mjs',import.meta.url),'utf8');
 assert.match(layout,/paintCanonicalReviewedGenericTarget\(\{canvas:stampCanvas,backing,run:inkRuns\[0\]\?\?null,baseline:inkBaseline,maxWidth:box\.w\*scale\}\)/u);
 assert.match(tile,/paintCanonicalReviewedGenericTarget\(\{canvas:expectedCanvas,backing:cleanPixels,run,baseline,maxWidth:box\.w\*scale,/u);
 assert.match(tile,/drawState=captureReviewedGenericDrawState\(g,metrics,\.2,baseline\);g\.fillText\(run\.v,\.2,baseline\);/u);
 assert.match(tile,/if\(!sameRGBA\(actualFrame\.backing,cleanPixels\)\)return hold\('clean-ink'\);/u);
 assert.match(tile,/if\(!sameRGBA\(target,actual\)\)return hold\('target-pixels'\);/u);
});

// Actual target and independent replay require separate fresh canonical
// readback contexts and independently supplied backing pixels. A reused
// measurement canvas or changed source/target cannot borrow this result.
test('canonical generic target draw uses separate fresh explicit readback contexts and retains exact metric and backing proof',async()=>{
 const {paintCanonicalReviewedGenericTarget,reviewedGenericTileDrawStateDiagnostic}=await import('../src/native-generic-target-tile.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const width=120,height=34,backing=new Uint8ClampedArray(width*height*4).fill(255),measure=createCanvas(1,1).getContext('2d'),type='18px sans-serif',target='測試';measure.font=type;const run={v:target,type,at:.2,width:measure.measureText(target).width,ink:'#000000'},baseline=height*.79,maxWidth=width-.4;
 const a=createCanvas(width,height),b=createCanvas(width,height),first=paintCanonicalReviewedGenericTarget({canvas:a,backing:backing.slice(),run,baseline,maxWidth}),second=paintCanonicalReviewedGenericTarget({canvas:b,backing:backing.slice(),run,baseline,maxWidth});
 assert.ok(first&&second);assert.notEqual(a,b);assert.equal(a.getContext('2d').getContextAttributes().willReadFrequently,true);assert.equal(b.getContext('2d').getContextAttributes().willReadFrequently,true);assert.deepEqual(a.getContext('2d').getImageData(0,0,width,height).data,b.getContext('2d').getImageData(0,0,width,height).data);
 assert.equal(reviewedGenericTileDrawStateDiagnostic(first.drawState,second.drawState),'captured-state-equal');
 assert.equal(paintCanonicalReviewedGenericTarget({canvas:a,backing,run,baseline,maxWidth}),null,'reused actual canvas refused');
 const foreign=createCanvas(width,height);assert.equal(paintCanonicalReviewedGenericTarget({canvas:foreign,backing,run:{...run,width:run.width+1},baseline,maxWidth}),null,'metric drift refused');
 const changed=backing.slice();changed[3]=0;assert.equal(paintCanonicalReviewedGenericTarget({canvas:createCanvas(width,height),backing:changed,run,baseline,maxWidth}),null,'nonopaque independent backing refused');
 for(const c of [a,b,foreign])c.width=c.height=0;
});

test('actual generic ownership still authenticates measured font below the former fixed ratio, never invalid or foreign draw',async()=>{
 const f=await makeInventedGenericTargetTileFixture({ratio:.55});try{
  for(const p of f.pages){const t=readReviewedGenericNativeTargetTile(p.tileToken);assert.ok(t);const a=p.args;assert.equal(a.draw.size/a.draw.box.h,.55);assert.equal(await prepareReviewedGenericNativeTargetTile({...a,draw:{...a.draw,size:0}}),null);assert.equal(await prepareReviewedGenericNativeTargetTile({...a,draw:{...a.draw,s:'其他'}}),null);}
 }finally{await f.close();}
});
test('actual valid PDF above old eight MiB source bound retains exact original byte binding',async()=>{
 const {PDFName}=await import('pdf-lib'),{createHash}=await import('node:crypto'),{getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{bindReviewedGenericOriginalDocument}=await import('../src/native-generic-target-tile.mjs');
 const pdf=await PDFDocument.create({updateMetadata:false});pdf.addPage([100,100]);const data=new Uint8Array(8*1024*1024+1);data[data.length-1]=1;const raw=pdf.context.register(pdf.context.stream(data));pdf.catalog.set(PDFName.of('GenericTestPayload'),raw);
 const source=await pdf.save({useObjectStreams:false}),digest=createHash('sha256').update(source).digest('hex'),doc={fileDigest:digest,sections:[{p:1}]};assert.ok(source.length>8*1024*1024);
 const task=getDocument({data:source.slice(),verbosity:VerbosityLevel.ERRORS});
 try{const originalDocument=await task.promise;assert.equal(originalDocument.numPages,1);assert.ok(await bindReviewedGenericOriginalDocument({doc,source,originalDocument,current:()=>true}));const changed=source.slice();changed[changed.length-1]^=1;assert.equal(await bindReviewedGenericOriginalDocument({doc,source:changed,originalDocument,current:()=>true}),null);}finally{await task.destroy();}
});
