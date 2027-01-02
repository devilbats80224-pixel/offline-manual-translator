import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,pushGraphicsState,popGraphicsState,setFillingColor,rgb,rectangle,fill} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {fileURLToPath} from 'node:url';
import {makeInventedGenericTargetTileFixture} from './native-generic-target-tile-fixture.mjs';
import {readReviewedGenericNativeTargetTile,reviewedGenericNativeTileBounds} from '../src/native-generic-target-tile.mjs';
import {captureReviewedGenericNativeStamp,reviewedGenericNativeStampCurrent} from '../src/native-generic-stamped-page-verification.mjs';
import {appendOwnedGenericPagePaint,sealOwnedGenericPagePaint,readOwnedGenericPagePaint} from '../src/native-generic-page-paint.mjs';
import {preparePureNativeOwnerVisibility,prepareRectVectorOwnerVisibility} from '../src/pdf-native-scoped-omission.mjs';
import {transplantNativeSamePageCleanPrefix} from '../src/native-original-resource-preservation.mjs';
import {readGenericUiSaveReport,bindGenericUiOwners,proveGenericUiNativeTranscript,genericUiPopplerPixels,missingGenericUiModes} from './native-reviewed-generic-ui-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
for(const vector of [false,true])test('actual invented same-page source derivative '+(vector?'with exact protected vector':'pure native')+' removes only selected generic raw owner beside prior worker, wrong scope/source/target/foreign fail',async()=>{
 const f=await makeInventedGenericTargetTileFixture({ordinals:[0,1],vector});try{
  const prepare=vector?prepareRectVectorOwnerVisibility:preparePureNativeOwnerVisibility;
  const page=1,p=f.pages[0],section=f.doc.sections[0],current=()=>true,priorTile=p.tiles[1],newTile=p.tiles[0],workerScope=reviewedGenericNativeTileBounds(priorTile.unit.boxes[0]).allowed,genericScope=reviewedGenericNativeTileBounds(newTile.unit.boxes[0]).allowed;
  const assemble=async(bytes,candidateSha,tile,ordinal)=>{
   const pdf=await PDFDocument.load(bytes.slice(),{updateMetadata:false,throwOnInvalidObject:true}),t=readReviewedGenericNativeTargetTile(tile.tileToken),image=await pdf.embedPng(t.readPng()),op={kind:'image',bounds:t.bounds.slice(),scope:t.scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};
   op.ownerReceipt=captureReviewedGenericNativeStamp({pageToken:p.pageToken,ordinal,tile:0,operation:op,targetToken:tile.tileToken,current});assert.ok(op.ownerReceipt);
   const a=appendOwnedGenericPagePaint(pdf,[{page,operations:[op]}]),seal=await sealOwnedGenericPagePaint({assembly:a,candidate:bytes,candidateSha,current:()=>reviewedGenericNativeStampCurrent(op.ownerReceipt)});assert.ok(seal);
   return readOwnedGenericPagePaint(seal).readOutput();
  };
  const base={source:f.source,sourceSha:f.sourceSha,pageNumber:1,open,OPS,current},workerProof=await prepare({...base,targets:[{original:priorTile.unit.orig,scope:workerScope.slice()}]});assert.ok(workerProof);
  const clean=workerProof.readOmission(),candidate=await assemble(clean,workerProof.omissionSHA,priorTile,1),binding={pageNumber:1,cleanSha:H(clean),finalSha:H(candidate),scopes:[workerScope.slice()]};
  const genericProof=await prepare({...base,source:clean,sourceSha:H(clean),targets:[{original:newTile.unit.orig,scope:genericScope.slice()}]});assert.ok(genericProof);
  const transplanted=await transplantNativeSamePageCleanPrefix({clean,cleanSha:H(clean),omitted:genericProof.readOmission(),omittedSha:genericProof.omissionSHA,workerFinal:candidate,workerFinalSHA:H(candidate),selectedPage:1,current});assert.ok(transplanted);
  const output=await assemble(transplanted.bytes,transplanted.outputSHA,newTile,0),geometry=reviewedGenericNativeTileBounds(newTile.unit.boxes[0]),r={ordinal:0,sourceSHA:H(newTile.unit.orig),targetSHA:H(newTile.unit.tr),bounds:geometry.bounds.slice(),scope:geometry.allowed.slice()},entry={page,ordinals:[0],rows:[r]};
  const report={kind:'native-reviewed-generic-save-boundary',state:'diagnostic',mode:'same-page',pages:[entry],finalSHA:H(output)},body={source:section.units.map(u=>u.orig),target:section.units.map(u=>u.tr??u.orig)};
  assert.deepEqual(readGenericUiSaveReport([report],H(output),1,3),report);
  const args={source:f.source,edition:f.sourceSha,candidate,workerClean:clean,output,binding,report,bodies:{1:body},open,OPS,pages:3};
  if(vector)assert.equal(await preparePureNativeOwnerVisibility({...base,targets:[{original:newTile.unit.orig,scope:genericScope.slice()}]}),null);
  const proof=await proveGenericUiNativeTranscript(args);assert.equal(proof.length,1);assert.equal(proof[0].selected[0].target,newTile.unit.tr);
  assert.equal(proof[0].vectorScopes.length,vector?1:0);
  if(vector){
   assert.deepEqual(proof[0].vectorScopes,[[148,85,152,89]]);
   assert.ok(proof[0].protectedScopes.some(q=>JSON.stringify(q)===JSON.stringify(proof[0].vectorScopes[0])));
   await assert.rejects(()=>proveGenericUiNativeTranscript({...args,binding:{...binding,scopes:[...binding.scopes,...proof[0].vectorScopes]}}),/generic-original-vector-overlap/);
   const altered=await PDFDocument.load(clean.slice(),{updateMetadata:false});altered.getPage(1).pushOperators(pushGraphicsState(),setFillingColor(rgb(0,0,0)),rectangle(140,85,3,3),fill(),popGraphicsState());const foreign=await altered.save({useObjectStreams:false});
   // Extra worker-clean content must not be transplanted into the unchanged prior worker final, even if PDF.js ignores the added path.
   await assert.rejects(()=>proveGenericUiNativeTranscript({...args,workerClean:foreign,binding:{...binding,cleanSha:H(foreign)}}),/generic-worker-(?:vector|group|transplant)/);
  }
  assert.throws(()=>readGenericUiSaveReport([report,report],H(output),1,3));assert.throws(()=>readGenericUiSaveReport([report],H(candidate),1,3));
  const ownership=f.doc.nativeSourceItemAt(1);
  for(const bad of [{...r,ordinal:1},{...r,sourceSHA:'0'.repeat(64)},{...r,targetSHA:'1'.repeat(64)},{...r,scope:[...r.scope.slice(0,3),r.scope[3]+1]}])assert.throws(()=>bindGenericUiOwners({section,ownership,reported:{...entry,rows:[bad]},body,workerScopes:binding.scopes}));
  assert.throws(()=>bindGenericUiOwners({section,ownership,reported:entry,body:{...body,target:['錯誤',...body.target.slice(1)]},workerScopes:binding.scopes}));
  const changed=await PDFDocument.load(output.slice(),{updateMetadata:false}),font=await changed.embedFont((await import('pdf-lib')).StandardFonts.Helvetica);changed.getPage(2).drawText('UNRELATED',{x:12,y:10,size:6,font});const foreign=await changed.save({useObjectStreams:false});
  await assert.rejects(()=>proveGenericUiNativeTranscript({...args,output:foreign,report:{...report,finalSHA:H(foreign)}}),/foreign-transcript/);
  await assert.rejects(()=>proveGenericUiNativeTranscript({...args,output:candidate,report:{...report,finalSHA:H(candidate)}}),/final-native-transcript/);
 }finally{await f.close();}
});

test('independent source/worker Poppler mask rejects hidden mismatch, foreign/protected source, wrong target and unowned change',()=>{
 const w=40,h=30,frame=()=>({w,h,pixels:new Uint8Array(w*h*3).fill(255)}),set=(f,x,y,v)=>f.pixels.fill(v,(y*w+x)*3,(y*w+x)*3+3);
 function setup(){const original=frame(),originalHidden=frame(),originalClean=frame(),baseline=frame(),hidden=frame(),expected=frame(),output=frame();
  for(let y=4;y<9;y++)for(let x=4;x<9;x++){set(original,x,y,0);set(baseline,x,y,0);}
  for(const f of [baseline,hidden,expected,output])set(f,25,10,0);
  for(let y=4;y<9;y++)for(let x=12;x<17;x++)set(output,x,y,0);
  return {original,originalHidden,originalClean,baseline,hidden,expected,output,view:[0,0,w,h],selected:[{scope:[2,16,20,28]}],protectedScopes:[[24,18,29,22]],dpi:72};
 }
 assert.equal(genericUiPopplerPixels(setup()),true);
 for(const mutate of [q=>set(q.hidden,4,4,50),q=>set(q.originalHidden,4,4,50),q=>set(q.baseline,4,4,80),q=>set(q.output,25,10,255),q=>set(q.output,31,10,0),q=>{q.selected=[{scope:[2,16,9,28]}];},q=>{set(q.original,25,10,100);set(q.originalClean,25,10,255);set(q.originalHidden,25,10,255);}]){
  const q=setup();mutate(q);
  assert.equal(genericUiPopplerPixels(q),false);
 }
});

test('actual generic cohort gate rejects legacy-only and mismatched-mode success',async()=>{
 const {readFile}=await import('node:fs/promises');
 const runner=await readFile(new URL('./native-reviewed-singleton-hosted-carrier.mjs',import.meta.url),'utf8');
 assert.match(runner,/assert\.deepEqual\(missingGenericUiModes\(mode,counts\.uiGenericModes\),\[\]/u);
 assert.match(runner,/counts\['ui'\+key\+'Generic'\]\+\+;\s*assert\.ok\(lane==='ordinary'\|\|lane==='sop'\);counts\.uiGenericModes\[lane\]\+\+/u);
 assert.deepEqual(missingGenericUiModes('ordinary',{ordinary:0,sop:2}),['ordinary']);
 assert.deepEqual(missingGenericUiModes('both',{ordinary:2,sop:0}),['sop']);
 assert.deepEqual(missingGenericUiModes('sop',{ordinary:1,sop:0}),['sop']);
 assert.deepEqual(missingGenericUiModes('both',{ordinary:1,sop:1}),[]);
 assert.deepEqual(missingGenericUiModes('ordinary',{ordinary:1,sop:0}),[]);
});

test('every multi-line source tile omitted; all-used needs target ink in every tile, unused permits zero only',()=>{
 const w=56,h=40,frame=()=>({w,h,pixels:new Uint8Array(w*h*3).fill(255)}),set=(f,x,y,v)=>f.pixels.fill(v,(y*w+x)*3,(y*w+x)*3+3);
 const block=(f,x0,y0,v)=>{for(let y=y0;y<y0+5;y++)for(let x=x0;x<x0+5;x++)set(f,x,y,v);};
 const setup=used=>{const original=frame(),originalHidden=frame(),originalClean=frame(),baseline=frame(),hidden=frame(),expected=frame(),output=frame();
  for(const f of [original,baseline]){block(f,4,4,0);block(f,4,24,0);}
  block(output,12,4,0);if(used)block(output,12,24,0);
  return {original,originalHidden,originalClean,baseline,hidden,expected,output,view:[0,0,w,h],selected:[{scope:[2,28,20,38],used:true},{scope:[2,8,20,18],used}],protectedScopes:[],dpi:72};
 };
 assert.equal(genericUiPopplerPixels(setup(true)),true);
 assert.equal(genericUiPopplerPixels(setup(false)),true);
 let q=setup(true);block(q.output,12,24,255);assert.equal(genericUiPopplerPixels(q),false);
 q=setup(false);set(q.output,12,24,254);assert.equal(genericUiPopplerPixels(q),false,'unused must have zero target delta, even pale');
 q=setup(false);for(const f of [q.originalHidden,q.originalClean,q.hidden,q.expected,q.output])block(f,4,24,0);assert.equal(genericUiPopplerPixels(q),false,'unused source still must be removed');
 q=setup(true);set(q.output,35,24,0);assert.equal(genericUiPopplerPixels(q),false);
});

test('exact vector rectangle and one-pixel halo agree with original in every independent frame',()=>{
 const w=40,h=30,frame=()=>({w,h,pixels:new Uint8Array(w*h*3).fill(255)}),set=(f,x,y,v)=>f.pixels.fill(v,(y*w+x)*3,(y*w+x)*3+3);
 const setup=()=>{const original=frame(),originalHidden=frame(),originalClean=frame(),baseline=frame(),hidden=frame(),expected=frame(),output=frame(),frames=[original,originalHidden,originalClean,baseline,hidden,expected,output];
  for(const f of frames)set(f,31,10,0);
  for(let y=4;y<9;y++)for(let x=4;x<9;x++){set(original,x,y,0);set(baseline,x,y,0);}
  for(let y=4;y<9;y++)for(let x=12;x<17;x++)set(output,x,y,0);
  return {original,originalHidden,originalClean,baseline,hidden,expected,output,view:[0,0,w,h],selected:[{scope:[2,16,20,28]}],protectedScopes:[[30,18,33,22]],vectorScopes:[[30,18,33,22]],dpi:72};};
 assert.equal(genericUiPopplerPixels(setup()),true);
 let q=setup();for(const f of [q.baseline,q.hidden,q.expected,q.output])set(f,31,10,255);assert.equal(genericUiPopplerPixels(q),false,'worker preexisting vector loss cannot disappear from delta-only proof');
 q=setup();set(q.output,29,10,254);assert.equal(genericUiPopplerPixels(q),false,'protected halo');
 q=setup();q.protectedScopes=[];assert.equal(genericUiPopplerPixels(q),false,'vector scope cannot be excluded');
 q=setup();q.selected=[{scope:[2,16,31,28]}];assert.equal(genericUiPopplerPixels(q),false,'overlapping source scope');
});
test('diagnostic report parses all actual logical pages/owners/tiles without retired arbitrary maxima and without granting source authority',()=>{
 const sha='a'.repeat(64),box=[1,2,3,4],tiles=Array.from({length:26},(_,tile)=>({tile,used:true,fragmentSHA:sha,stableLineSHA:sha,bounds:box,scope:box}));
 const row=ordinal=>({ordinal,sourceSHA:sha,targetSHA:sha,tiles});
 const rows=Array.from({length:193},(_,ordinal)=>row(ordinal));
 const pages=Array.from({length:5},(_,i)=>({page:i+1,ordinals:rows.map(x=>x.ordinal),rows}));
 const report={kind:'native-reviewed-generic-save-boundary',state:'diagnostic',mode:'mixed',pages,finalSHA:sha};
 assert.equal(readGenericUiSaveReport([report],sha,1,5),report);
 assert.throws(()=>readGenericUiSaveReport([report],sha,1,4),/generic-report-page/);
 const foreign=structuredClone(report);foreign.pages[0].rows[0].sourceSHA='incorrect';assert.throws(()=>readGenericUiSaveReport([foreign],sha,1,5),/generic-report-owner/);
 const duplicate=structuredClone(report);duplicate.pages[0].ordinals[1]=duplicate.pages[0].ordinals[0];assert.throws(()=>readGenericUiSaveReport([duplicate],sha,1,5),/generic-report-page/);
});
