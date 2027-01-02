import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {publicFo13Diagnostic,readFo13RasterAttribution,fo13NativeDispatchGate,fo13NativeEdition,fo13CanonicalTarget,exactFo13NativeScopes} from '../src/public-fo13-native-binding.mjs';
import {scopedDirectCanvasWitness} from '../src/pdf-native-scoped-layout.mjs';

test('Fo13 native diagnostic preserves useful enum and no raw fields or invalid counts',()=>{
 const row={page:5,intent:true,direct:true,enabled:true,stage:'worker-verified',gate:'worker-ready',workerStage:'pixel-proof',pageStage:'worker-verified',host:'direct-witness-foreign-exterior',placed:0,fallback:true};
 assert.deepEqual(publicFo13Diagnostic({...row,source:'private source',target:'private target',pixels:[0]}),row);
 assert.equal(publicFo13Diagnostic({...row,workerStage:'raw message'}).workerStage,'other-held');
 assert.equal(publicFo13Diagnostic({...row,hostP5Recovery:'candidate-source-graph-held'}).hostP5Recovery,'candidate-source-graph-held');
 assert.equal(publicFo13Diagnostic({...row,hostP5Recovery:'private trace message'}).hostP5Recovery,undefined);
 const recovery={...row,hostP5Recovery:'source-owner-pixel-proof-held'},issue={reason:'protected-target',x:201,y:475,sourceChanged:true,targetChanged:true,owner:1,raster:5};
 assert.deepEqual(publicFo13Diagnostic({...recovery,hostP5PixelIssue:issue}).hostP5PixelIssue,issue);
 for(const bad of [{...issue,x:918},{...issue,raster:7},{...issue,text:'private'},{reason:'arbitrary error'}])assert.equal(publicFo13Diagnostic({...recovery,hostP5PixelIssue:bad}).hostP5PixelIssue,undefined);
 assert.equal(publicFo13Diagnostic({...row,placed:3}),null);
 assert.equal(publicFo13Diagnostic({...row,page:4,placed:2}),null);
 let calls=0;const accessor={...row};Object.defineProperty(accessor,'host',{get(){calls++;return 'private';}});
 assert.equal(publicFo13Diagnostic(accessor).host,'other-held');assert.equal(calls,0);
});
test('actual direct witness still refuses foreign exterior and missing ink with typed reason',()=>{
 const w=12,h=12,make=()=>{const pixels=new Uint8ClampedArray(w*h*4).fill(255);return {width:w,height:h,pixels,getContext:()=>({getImageData:()=>({data:pixels})})};};
 const before=make(),after=make(),scopes=[[2,2,9,9]],view={scale:1,convertToViewportPoint:(x,y)=>[x,h-y]},stages=[];
 const report=x=>stages.push(x);
 assert.equal(scopedDirectCanvasWitness(before,after,scopes,view,report),null);
 assert.deepEqual(stages.splice(0),['direct-witness-row-ink']);
 after.pixels[0]=0;assert.equal(scopedDirectCanvasWitness(before,after,scopes,view,report),null);
 assert.deepEqual(stages.splice(0),['direct-witness-foreign-exterior']);
 after.pixels[0]=255;for(let y=4;y<9;y++)for(let x=3;x<8;x++)after.pixels[(y*w+x)*4]=0;
 assert.ok(scopedDirectCanvasWitness(before,after,scopes,view,report));assert.deepEqual(stages,[]);
 assert.equal(scopedDirectCanvasWitness(before,after,scopes,view,()=>{throw Error('diagnostic consumer');})?.check(),true);
});
test('exact Fo13 source, worker and direct host witness are connected to existing failed preview check',async()=>{
 const [layout,app,browser]=await Promise.all(['src/layout.mjs','src/app.mjs','test/public-technical-phrase-browser.mjs'].map(x=>readFile(new URL('../'+x,import.meta.url),'utf8')));
 assert.match(layout,/fo13DiagnosticPages=activeEdition===fo13NativeEdition\?/u);
 assert.match(layout,/const gate=fo13NativeDispatchGate\(\{prior,sourceSha,rows,section:s,owner:fo13Start\.unit,previewPage,independentPreview\}\)/u);
 assert.match(layout,/pageTrace\.fo13Gate=gate/u);
 assert.match(layout,/kind:ordinaryVisualOverlay\?\.page===f\.page\?'native-fo13-underlying-carrier-boundary':'native-fo13-boundary',[^\n]+state:'diagnostic'/u);
 assert.match(layout,/previewOnly:true,saveVerified:false,underlyingOnly:true/u);
 assert.match(app,/j\.doc\.fileDigest===fo13NativeEdition\?publicFo13Diagnostic/u);
 assert.match(browser,/if\(changed!==native\.length\)\{[\s\S]*?firstVisualFailure\.fo13Diagnostic[\s\S]*?throw Error\('original-position preview pixels unchanged'\)/u);
});

test('failed preview retains the original case even when locator is detached or telemetry malformed',async()=>{
 const browser=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');
 const start=browser.indexOf('if(changed!==native.length){'),end=browser.indexOf('const protectedResults=',start);
 assert.ok(start>=0&&end>start);
 const run=new Function('view','publicFo13Diagnostic',`return (async()=>{const changed=0,native=[1,2],page=5,isFo13=true;let firstVisualFailure;try{${browser.slice(start,end)}}catch(e){return {message:e.message,firstVisualFailure};}})();`);
 const expected={message:'original-position preview pixels unchanged',firstVisualFailure:{case:'native-preview-pixels',page:5,expected:2,actual:0,fo13Diagnostic:null}};
 const detached={locator:()=>({getAttribute:async(name,options)=>{assert.equal(name,'data-fo13-proof');assert.equal(options.timeout,250);throw Error('detached');}})};
 assert.deepEqual(await run(detached,publicFo13Diagnostic),expected);
 assert.deepEqual(await run({locator:()=>({getAttribute:async()=>'{bad'})},publicFo13Diagnostic),expected);
});
test('scoped host exception remains attributed before proof and replaces earlier proved stage',async()=>{
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=layout.indexOf('}catch{\n        if(scopedDiagnostic?.displayTrace){'),end=layout.indexOf('if(!pendingCurrent())',start);
 assert.ok(start>=0&&end>start);
 const run=new Function('scopedDiagnostic','fo13AttemptPage',`try{throw Error('mock');${layout.slice(start,end)} return scopedDiagnostic.displayTrace.host;`);
 for(const page of [4,5]){
   assert.deepEqual(run({displayTrace:{}},page),{page,stage:'host-composition-exception'});
   assert.deepEqual(run({displayTrace:{host:{page,stage:'direct-witness-proved'}}},page),{page,stage:'host-composition-exception'});
   for(const stage of ['direct-witness-foreign-exterior','post-stamp-witness-held','protected-crop-held'])assert.deepEqual(run({displayTrace:{host:{page,stage}}},page),{page,stage});
   assert.deepEqual(run({displayTrace:{host:{page,stage:'pixel-proof'}}},page),{page,stage:'host-composition-exception'});
 }
 assert.deepEqual(run({displayTrace:{host:{page:4,stage:'direct-witness-foreign-exterior'}}},5),{page:5,stage:'host-composition-exception'});
 assert.deepEqual(run({displayTrace:{host:{page:2,stage:'generic-stamp-overlap'}}},null),{page:2,stage:'generic-stamp-overlap'});
 assert.match(layout,/fo13AttemptPage=fo13Attempt\?\.page\?\?null/u);
 assert.match(layout,/fo13AttemptPage=fo13Page\?s\.p:null/u);
 const guard=layout.match(/if\(!rows\.length\)\{if\(pageTrace&&fo13Start\?\.section!==s&&fo13Page4Start\?\.section!==s\)pageTrace\.stage='source-frame-rejected';continue;\}/u);
 assert.ok(guard);
 const check=new Function('pageTrace','fo13Start','fo13Page4Start','s',`for(const rows of [[]]){${guard[0]}}return pageTrace.stage;`);
 const section={};assert.equal(check({stage:'fo13-native-held'},null,{section},section),'fo13-native-held');
 assert.equal(check({stage:'source-frame'},null,null,section),'source-frame-rejected');
});

import {isFo13PixelRefusalStage,fo13NativeScopes,fo13RasterBounds,fo13ProtectedOverlap,fo13Page4Scope,fo13Page4RasterBounds} from '../src/public-fo13-native-binding.mjs';
import {roundedFo13InkExclusions,proveFo13PixelScale,protectedRasterTransitionCounts} from '../src/pdf-native-display-replacement.mjs';
const viewport=k=>({scale:k,rotation:0,viewBox:[0,0,612,792],transform:[k,0,0,-k,0,792*k],width:612*k,height:792*k});
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
test('real p5 rounded raster footprint excludes antialiasing boundary missed by continuous source rectangle without growing either source scope',()=>{
 const v=[viewport(1),viewport(1.5)],edge=[118,475,130,480];
 // Before: continuous source geometry admits this ink box. However 1x and
 // 1.5x protected pixel envelopes both cover some of it.
 assert.equal(overlap(edge,fo13ProtectedOverlap),false);
 const exclusion=roundedFo13InkExclusions(fo13RasterBounds,fo13NativeScopes[1],v);
 assert.deepEqual(exclusion,[[103,436,146,475.3333333333333]]);assert.equal(overlap(edge,exclusion[0]),true);
 const inward=[118,475.5,130,480.5];assert.equal(overlap(inward,exclusion[0]),false);
 assert.ok(inward[1]>=fo13NativeScopes[1][1]&&inward[3]<=fo13NativeScopes[1][3]);
 assert.deepEqual(roundedFo13InkExclusions(fo13RasterBounds,fo13NativeScopes[0],v),[]);
 assert.deepEqual(roundedFo13InkExclusions(fo13Page4RasterBounds,fo13Page4Scope,v),[[107,56,171.33333333333334,98]]);
 for(const mutated of [{...v[0],transform:[1,0,0,-1,1,792]},{...v[0],rotation:90},{...v[0],width:613}])assert.equal(roundedFo13InkExclusions(fo13RasterBounds,fo13NativeScopes[1],[mutated,v[1]]),null);
});
test('exact Fo13 pixel predicate emits first closed refusal without changing proof gates',()=>{
 const make=()=>({w:20,h:20,pixels:new Uint8ClampedArray(20*20*4).fill(255),point:(x,y)=>[x,y]});
 const box=[[1,1,9,9]],rasters=Array.from({length:7},()=>[10,10,15,15]),write=(f,x,y,v=0)=>{f.pixels[(y*20+x)*4]=v;};
 const a=make(),c=make(),v=make(),f=make();for(let y=1;y<7;y++)for(let x=1;x<7;x++){write(v,x,y);write(f,x,y);}
 let reasons=[];const run=(scale=1,r=rasters)=>{reasons=[];return proveFo13PixelScale(a,c,v,f,box,r,scale,s=>reasons.push(s));};
 assert.deepEqual(run(),{written:[36],finalDelta:[36]});assert.deepEqual(reasons,[]);
 write(v,0,0);assert.equal(run(),null);assert.deepEqual(reasons,['fo13-pixel-written-foreign-s1']);write(v,0,0,255);
 write(f,0,0);assert.equal(run(),null);assert.deepEqual(reasons,['fo13-pixel-final-foreign-s1']);write(f,0,0,255);
 write(f,8,8);assert.equal(run(),null);assert.deepEqual(reasons,['fo13-pixel-carrier-drift-s1']);write(f,8,8,255);
 write(c,2,2,200);assert.equal(run(1.5),null);assert.deepEqual(reasons,['fo13-pixel-retained-nonwhite-s15']);
 assert.equal(run(1.5,Array.from({length:7},()=>[2,2,4,4])),null);assert.deepEqual(reasons,['fo13-pixel-retained-nonwhite-raster-1-s15']);write(c,2,2,255);
 assert.equal(run(1,Array.from({length:7},()=>[2,2,4,4])),null);assert.deepEqual(reasons,['fo13-pixel-protected-raster-1-s1']);
 assert.equal(proveFo13PixelScale(a,c,c,f,box,rasters,1,s=>reasons.push(s)),null);assert.equal(reasons.at(-1),'fo13-pixel-written-ink-count-s1');
 for(const x of reasons)assert.ok(isFo13PixelRefusalStage(x));assert.equal(isFo13PixelRefusalStage('fo13-pixel-private-raw'),false);
 const d={page:5,intent:true,direct:true,enabled:true,stage:'no-worker-proof',gate:'worker-ready',workerStage:'fo13-pixel-protected-raster-6-s15',pageStage:'fo13-native-held',host:'not-attempted',placed:0,fallback:false};
 assert.deepEqual(publicFo13Diagnostic(d),d);assert.equal(publicFo13Diagnostic({...d,workerStage:'fo13-pixel-protected-raster-8-s15'}).workerStage,'other-held');
});

import {scopedWorkerPreviewScale} from '../src/pdf-native-scoped-layout.mjs';
test('exact Fo13 preview raster phase rejects a gap at default scale; independently verified worker scale uses its own complete frame',()=>{
 const proofs=[1,1.5].map(scale=>({scale,removed:[20,20],written:[20,20],finalDelta:[20,20]}));
 const preferred=1200/792,scale=scopedWorkerPreviewScale(proofs,2,preferred);
 assert.equal(scale,1.5);
 for(const q of [null,[proofs[1]],proofs.slice().reverse(),[{...proofs[0],removed:[0,20]},proofs[1]],[proofs[0],{...proofs[1],scale:1.515}],new Array(2)])assert.equal(scopedWorkerPreviewScale(q,2,preferred),null);
 assert.equal(scopedWorkerPreviewScale([{...proofs[0],removed:[19,20]},proofs[1]],2,preferred),1.5);
 assert.equal(scopedWorkerPreviewScale(proofs,2,1.5),null);
 const frames=k=>{
  const width=Math.ceil(612*k),height=Math.ceil(792*k),view={scale:k,convertToViewportPoint:(x,y)=>[k*x,k*(792-y)]};
  const make=()=>{const pixels=new Uint8ClampedArray(width*height*4).fill(255);return {width,height,pixels,getContext:()=>({getImageData:()=>({data:pixels.slice()})})};};
  const before=make(),after=make(),put=(x,y)=>{after.pixels[(y*width+x)*4]=0;};
  for(const y of [494,481])for(let i=0;i<25;i++) {const [x,v]=view.convertToViewportPoint(220+i*2,y);put(Math.floor(x),Math.floor(v));}
  // Same PDF-coordinate synthetic antialias fringe. Not a real glyph.
  const [x,y]=view.convertToViewportPoint(200,486.09);put(Math.floor(x),Math.floor(y));
  return {before,after,view,put};
 };
 const reasons=[],report=(stage,detail)=>reasons.push({stage,detail}),old=frames(preferred);
 assert.equal(scopedDirectCanvasWitness(old.before,old.after,fo13NativeScopes,old.view,report,fo13RasterBounds),null);
 assert.deepEqual(reasons.splice(0),[{stage:'direct-witness-foreign-exterior',detail:{gap:1,near:0,distant:0}}]);
 const next=frames(scale),original=next.before.pixels.slice();
 const witness=scopedDirectCanvasWitness(next.before,next.after,fo13NativeScopes,next.view,report,fo13RasterBounds);
 assert.ok(witness);assert.deepEqual(witness.ranges,[[175,440,831,459],[175,459,681,478]]);assert.equal(witness.check(),true);assert.deepEqual(next.before.pixels,original);
 // A pixel foreign to the matched scale or within exact original protected
 // raster6 still fails. No expanding the scope to claim success.
 next.put(0,0);assert.equal(scopedDirectCanvasWitness(next.before,next.after,fo13NativeScopes,next.view,report,fo13RasterBounds),null);
 assert.deepEqual(reasons.pop(),{stage:'direct-witness-foreign-exterior',detail:{gap:0,near:0,distant:1}});
 next.after.pixels[0]=255;next.put(176,476);
 assert.equal(scopedDirectCanvasWitness(next.before,next.after,fo13NativeScopes,next.view,report,fo13RasterBounds),null);
 assert.deepEqual(reasons.pop(),{stage:'protected-crop-held',detail:{protectedChanged:[0,0,0,0,0,1,0]}});assert.equal(witness.check(),false);
});
test('matched Fo13 viewport indication is closed, exact and only reports actually accepted frame',()=>{
 const row={page:5,intent:true,direct:true,enabled:true,stage:'worker-verified',gate:'worker-ready',workerStage:'pixel-proof',pageStage:'worker-verified',host:'direct-witness-proved',placed:2,fallback:false,hostDefaultExterior:{gap:1,near:0,distant:0},hostPreviewScale:1.5};
 assert.deepEqual(publicFo13Diagnostic(row),row);
 assert.deepEqual(publicFo13Diagnostic({...row,page:4,placed:1}),{...row,page:4,placed:1});
 const p4={...row,page:4,placed:1,hostOmissionBound:true,hostGenericPaint:{owners:1,count:3,sha:'a'.repeat(64)}};
 assert.deepEqual(publicFo13Diagnostic(p4),p4);
 const p5={...row,hostOmissionBound:true,hostExteriorRestored:76,hostMatchedExterior:{gap:0,near:0,distant:76}};
 assert.deepEqual(publicFo13Diagnostic(p5),p5);
 assert.equal(publicFo13Diagnostic({...p5,hostMatchedExterior:{gap:1,near:0,distant:76}})?.hostPreviewScale,undefined);
 assert.equal(publicFo13Diagnostic({...p5,hostOmissionBound:false})?.hostPreviewScale,undefined);

 assert.equal(publicFo13Diagnostic({...p4,fallback:true})?.hostOmissionBound,undefined);

 for(const changed of [{fallback:true},{page:4,placed:2},{placed:0},{direct:false},{host:'protected-crop-held'},{hostPreviewScale:1.515},{hostDefaultExterior:{gap:0,near:0,distant:0}},{hostDefaultExterior:{gap:2_000_001,near:0,distant:0}},{hostDefaultExterior:{gap:1,near:0,distant:0,raw:'hidden'}},{hostMatchedExterior:{gap:0,near:1,distant:0}}])assert.equal(publicFo13Diagnostic({...row,...changed})?.hostPreviewScale,undefined);
});
test('actual host fallback renders both same live canvases at proven scale before choosing viewport; stale or protected hold never adopts',async()=>{
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const headingStart=layout.indexOf('const headingHost=displayPage?.preservedRasterHeading===true;'),start=headingStart>=0?headingStart:layout.indexOf('const fo13Trace=fo13Page?'),end=layout.indexOf('// The lite package never embeds',start);
 assert.ok(start>=0&&end>start);
 const run=new Function('env','scopedDirectCanvasWitness','exactFo13NativeScopes','exactFo13Page4Scopes',
  `return (async()=>{let {scopedDiagnostic,fo13Page,s,activeEdition,fo13NativeEdition,displayPage,scoped,displayRows,canvasNativeRows,pendingCurrent,artwork,directCanvases,before,after,canvasViewport,originalPage,next,fo13PageRasters,fo13Start,fo13Page4Start,rejected,staleProcedure}=env;let scopedDirect; const artworkControl={},explicitSave=false; ${layout.slice(start,end)} return {canvasViewport,scopedDirect};})();`);
 const {fo13NativeEdition,exactFo13NativeScopes,exactFo13Page4Scopes,fo13Page4Scope,fo13Page4RasterBounds}=await import('../src/public-fo13-native-binding.mjs');
 const create=(mode='green')=>{
  let live=true;const calls=[],before={width:928,height:1200},after={width:928,height:1200},pageTrace={page:5};
  const viewport=scale=>({scale,width:612*scale,height:792*scale,rotation:0,transform:[scale,0,0,-scale,0,792*scale]});
  const page=name=>({getViewport:({scale})=>viewport(scale),render:({canvas,viewport:v})=>({promise:Promise.resolve().then(()=>{calls.push([name,canvas,v.scale]);if((mode==='stale'||mode==='p4-stale')&&name==='before')live=false;})})});
  const four=['p4-current','p4-held','p4-stale','p4-foreign','p4-invalid-scale'].includes(mode),rows=(four?[fo13Page4Scope]:fo13NativeScopes).map(scope=>({scope,kind:four?'fo13-page4':'fo13-two-line',current:()=>live}));if(four)pageTrace.page=4;
  const env={scopedDiagnostic:{displayTrace:{pages:[pageTrace]}},fo13Page:true,s:{p:four||mode==='p4'?4:5},activeEdition:mode==='p4-foreign'?'foreign':fo13NativeEdition,fo13NativeEdition,displayPage:{fo13TwoLine:!four,fo13PageFour:four,hostProofScale:mode==='unproved'?null:mode==='p4-invalid-scale'?1.4:1.5},
   scoped:[],displayRows:rows,canvasNativeRows:rows,pendingCurrent:()=>live,artwork:{stopped:()=>false},directCanvases:[before,after],before,after,canvasViewport:viewport(1200/792),originalPage:page('before'),next:page('after'),fo13PageRasters:four?fo13Page4RasterBounds:fo13RasterBounds,rejected:'rejected',staleProcedure:'stale'};
  const witness=(a,b,scopes,v,reason,protectedScopes)=>{
   assert.equal(a,before);assert.equal(b,after);assert.equal(four?exactFo13Page4Scopes(scopes):exactFo13NativeScopes(scopes),true);
   if(v.scale!==1.5){reason('direct-witness-foreign-exterior',{gap:1,near:0,distant:0});return null;}
   assert.equal(protectedScopes,four?fo13Page4RasterBounds:fo13RasterBounds);assert.equal(a.width,918);assert.equal(a.height,1188);assert.equal(b.width,918);assert.equal(b.height,1188);
   if(mode==='held'||mode==='p4-held'){reason('protected-crop-held',{protectedChanged:[0,0,0,0,0,1,0]});return null;}return {check:()=>true};
  };
  return {env,calls,pageTrace,witness};
 };
 for(const mode of ['green','held','stale','p4','unproved','p4-current','p4-held','p4-stale','p4-foreign','p4-invalid-scale']){
  const c=create(mode),r=await run(c.env,c.witness,exactFo13NativeScopes,exactFo13Page4Scopes);
  if(mode==='green'||mode==='p4-current'){assert.equal(r.canvasViewport.scale,1.5);assert.ok(r.scopedDirect);assert.equal(c.pageTrace.hostPreviewScale,1.5);}
  else if(mode==='stale'||mode==='p4-stale'){assert.equal(r,'stale');assert.equal(c.calls.length,1);assert.equal(c.pageTrace.hostPreviewScale,undefined);}
  else{assert.equal(r.scopedDirect,null);assert.notEqual(r.canvasViewport.scale,1.5);assert.equal(c.pageTrace.hostPreviewScale,undefined);}
  if(['green','held','p4-current','p4-held'].includes(mode))assert.deepEqual(c.calls,[['before',c.env.before,1.5],['after',c.env.after,1.5]]);
  if(['p4','unproved','p4-foreign','p4-invalid-scale'].includes(mode))assert.equal(c.calls.length,0);
 }
 assert.match(layout,/nativeRegion=\{page:s.p,width:before.width,height:before.height/u);
});

test('original→omitted→final raster diagnostics distinguish removed source ink from retained-pixel changes, by scale, without admitting either',()=>{
 const raster=Array.from({length:7},(_,i)=>[i*2,0,i*2+2,2]),make=()=>({w:14,h:2,pixels:new Uint8ClampedArray(14*2*4).fill(255),point:(x,y)=>[x,y]});
 const o=make(),c=make(),f=make();
 o.pixels[10*4]=0; // exact one pixel of original-only ink in raster 6
 f.pixels[12*4]=0; // independent final contamination in raster 7
 const counts=protectedRasterTransitionCounts(o,c,f,raster);
 assert.deepEqual(counts[5],{removed:1,finalDelta:1,retainedDelta:0});
 assert.deepEqual(counts[6],{removed:0,finalDelta:1,retainedDelta:1});
 assert.ok(counts.slice(0,5).every(r=>Object.values(r).every(x=>x===0)));
 assert.equal(protectedRasterTransitionCounts(o,c,{...f,point:(x,y)=>[x+1,y]},raster),null);
 assert.equal(protectedRasterTransitionCounts(o,c,f,raster.slice(1)),null);
 const impossible=[{scale:1,rasters:counts},{scale:1.5,rasters:counts}];
 // Only successful worker receipts may transport counts. Existing clean→visible
 // protection + visible→final equality require zero retained pixel change.
 assert.equal(readFo13RasterAttribution(impossible),null);
 const good=counts.map((x,i)=>i===6?{removed:0,finalDelta:0,retainedDelta:0}:x);
 const v=[{scale:1,rasters:good},{scale:1.5,rasters:good}];
 assert.deepEqual(readFo13RasterAttribution(v),v);
 const forged=r=>[{...v[0],rasters:good.map((x,i)=>i===5?r:x)},v[1]];
 for(const r of [{removed:0,finalDelta:0,retainedDelta:999},{removed:2_000_000,finalDelta:2_000_000,retainedDelta:0},{removed:1,finalDelta:2,retainedDelta:0}])assert.equal(readFo13RasterAttribution(forged(r)),null);
 const row={page:5,intent:true,direct:true,enabled:true,stage:'worker-verified',gate:'worker-ready',workerStage:'pixel-proof',pageStage:'worker-verified',host:'protected-crop-held',placed:0,fallback:true,workerRasterAttribution:v,hostMatchedProtected:[0,0,0,0,0,1,0]};
 assert.deepEqual(publicFo13Diagnostic(row),row);
 assert.equal(publicFo13Diagnostic({...row,page:4}).workerRasterAttribution,undefined);
 for(const bad of [null,v.slice(1),[{...v[0],scale:1.5},v[1]],[{...v[0],rasters:counts.slice(1)},v[1]],[{...v[0],rasters:counts.map((x,i)=>i===0?{...x,raw:'private'}:x)},v[1]]]){
  assert.equal(readFo13RasterAttribution(bad),null);assert.equal(publicFo13Diagnostic({...row,workerRasterAttribution:bad}).workerRasterAttribution,undefined);
 }
 assert.equal(publicFo13Diagnostic({...row,hostMatchedProtected:[0,0,0,0,0,0,0]}).hostMatchedProtected,undefined);
 assert.equal(publicFo13Diagnostic({...row,hostMatchedProtected:[0,0,0,0,0,2_000_000,0]}).hostMatchedProtected,undefined);
 assert.equal(publicFo13Diagnostic({...row,host:'direct-witness-proved'}).hostMatchedProtected,undefined);
 let getters=0;const bad=[{scale:1,get rasters(){getters++;return counts;}},v[1]];
 assert.equal(readFo13RasterAttribution(bad),null);assert.equal(getters,0);
});

test('current Fo13 exact selected p5 proof precedes independent generic candidates; whole Save and stale or competing same owner remain held',async()=>{
 const s={p:5,view:{viewBox:[0,0,612,792]},units:Array.from({length:23},(_,i)=>({orig:'source-'+i}))},owner=s.units[8];
 // Exact original Fo13 p5 ordinary source-frame fixture independently
 // reports raster-intersecting generic candidate indices 13,16–20.
 const rows=[13,16,17,18,19,20].map(rowIndex=>({rowIndex,localized:'current-'+rowIndex}));
 const params={prior:null,sourceSha:fo13NativeEdition,rows,section:s,owner,previewPage:5,independentPreview:true};
 assert.equal(fo13NativeDispatchGate(params),'worker-ready');
 for(const q of [{independentPreview:false},{previewPage:null},{previewPage:4},{rows:[...rows,{rowIndex:8}]},{rows:[{rowIndex:99}]},{section:null}])assert.equal(fo13NativeDispatchGate({...params,...q}),'other-rows-held');
 assert.equal(fo13NativeDispatchGate({...params,sourceSha:'foreign'}),'source-sha-held');
 assert.equal(fo13NativeDispatchGate({...params,prior:{}}),'prior-held');
 assert.equal(fo13NativeDispatchGate({...params,rows:[],independentPreview:false}),'worker-ready');
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),begin=layout.indexOf('if(fo13Start?.section===s){'),end=layout.indexOf('if(!rows.length){if(pageTrace',begin);
 assert.ok(begin>=0&&end>begin);
 const run=new Function('env','fo13NativeDispatchGate','fo13NativeEdition','exactFo13NativeScopes','fo13NativeScopes',`return (async()=>{
  let {s,rows,prior,sourceSha,previewPage,independentPreview,nativeReplacementProducer,fo13Start,initialCurrent,isNativeWorkerReceipt}=env;
  const current=new Uint8Array([1,2,3]);const proved=[],unresolved=[],pageTrace={candidates:0},signal=null,fo13Page4Start=null,fo13Page4Ready=false;
  const scopedWorkerPreviewScale=()=>1.5,exactFo13Page4Scopes=()=>false;let fallback=false;
  for(const page of [s]){let current=new Uint8Array([1,2,3]);${layout.slice(begin,end)}fallback=true;}
  return {proved,unresolved,pageTrace,fallback,rows};
 })();`);
 const fo13Start={section:s,unit:owner,row:{localized:fo13CanonicalTarget},current:()=>true};
 const receipt={sourceSha:fo13NativeEdition,pageNumber:5,displayRotation:0,scopes:fo13NativeScopes,proofs:[],finalSha:'candidate',read:()=>new Uint8Array([4])};
 for(const mode of ['exact-preview','worker-refused','strict-save','foreign-source','same-owner','stale']){
  const calls=[],env={...params,s,fo13Start:{...fo13Start,current:()=>mode!=='stale'},initialCurrent:()=>true,isNativeWorkerReceipt:r=>r===receipt,nativeReplacementProducer:async r=>{calls.push(r);return mode==='worker-refused'?null:receipt;}};
  if(mode==='strict-save'){env.previewPage=null;env.independentPreview=false;}
  if(mode==='foreign-source')env.sourceSha='foreign';
  if(mode==='same-owner')env.rows=[...rows,{rowIndex:8,localized:'conflicting'}];
  const result=await run(env,fo13NativeDispatchGate,fo13NativeEdition,exactFo13NativeScopes,fo13NativeScopes);
  if(mode==='stale'){assert.equal(result,null);assert.equal(calls.length,0);continue;}
  if(mode==='exact-preview'||mode==='worker-refused'){
   assert.equal(calls.length,1);assert.deepEqual(calls[0].scopedPage.rows,[fo13Start.row]);assert.equal(calls[0].scopedPage.pageNumber,5);
  }else assert.equal(calls.length,0);
  if(mode==='exact-preview'){
   assert.equal(result.proved.length,1);assert.deepEqual(result.proved[0].rows.map(x=>x.scope),fo13NativeScopes);
   assert.deepEqual(result.unresolved.map(x=>x.unit),rows.map(r=>s.units[r.rowIndex]));assert.ok(result.unresolved.every(x=>x.reason==='native-exact-preview-local-display'));
   assert.equal(result.fallback,false);
  }else{assert.equal(result.proved.length,0);assert.equal(result.fallback,true);assert.equal(result.rows,env.rows);}
 }
});

test('Fo13 exact p5 worker refusal survives later unrelated same-page fallback',async()=>{
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=layout.indexOf('if(fo13Start?.section===s){'),end=layout.indexOf('if(!rows.length)',start),block=layout.slice(start,end);
 const stage=block.match(/onStage:stage=>\{if\(pageTrace\)\{pageTrace\.workerStage=stage;pageTrace\.fo13ExactWorkerStage=stage;\}\}/u);
 assert.ok(stage,'exact special owner stage must be recorded independently');
 const record=new Function('pageTrace',`return ${stage[0].slice('onStage:'.length)}`),trace={stage:'fo13-native-source'};
 record(trace)('fo13-pixel-protected-raster-1-s15');
 const refuse=block.match(/if\(pageTrace\)\{pageTrace\.fo13ExactPageStage='fo13-native-held';pageTrace\.fo13ExactWorkerStage\?\?=receipt\?'worker-receipt-scope-held':'worker-no-receipt';\}/u);
 assert.ok(refuse);new Function('pageTrace','receipt',refuse[0])(trace,null);
 // Actual generic fallback later refines the other rows, never the special owner.
 trace.workerStage='source-omission';trace.stage='display-worker-proof-unavailable';
 const projection=layout.match(/workerStage:p\?\.fo13ExactWorkerStage\?\?p\?\.workerStage\?\?'not-dispatched',\s*pageStage:p\?\.fo13ExactPageStage\?\?p\?\.stage\?\?'not-dispatched'/u);assert.ok(projection);
 const read=new Function('p',`return {${projection[0]}}`),expected={workerStage:'fo13-pixel-protected-raster-1-s15',pageStage:'fo13-native-held'};
 assert.deepEqual(read(trace),expected);
 const row={page:5,intent:true,direct:true,enabled:true,stage:'no-worker-proof',gate:'worker-ready',host:'not-attempted',placed:0,fallback:true,...read(trace)};
 assert.deepEqual(publicFo13Diagnostic(row),row);
 const empty={};new Function('pageTrace','receipt',refuse[0])(empty,null);assert.equal(read(empty).workerStage,'worker-no-receipt');
 const mismatched={};new Function('pageTrace','receipt',refuse[0])(mismatched,{});assert.equal(read(mismatched).workerStage,'worker-receipt-scope-held');
});

test('exact p5 foreign exterior remains held and emits the first actual distant location with closed source candidates',async()=>{
 const {fo13ExteriorSourcePoint,fo13NativeEdition,publicFo13Diagnostic}=await import('../src/public-fo13-native-binding.mjs');
 const w=20,h=20,make=()=>{const data=new Uint8ClampedArray(w*h*4).fill(255);return {width:w,height:h,data,getContext:()=>({getImageData:()=>({data})})};},a=make(),b=make(),points=[];
 b.data[(1*w+1)*4]=0;b.data[(18*w+18)*4]=0;
 const result=scopedDirectCanvasWitness(a,b,[[5,5,10,10]],{convertToViewportPoint:(x,y)=>[x,h-y]},()=>{},[],p=>points.push(p));assert.equal(result,null);assert.deepEqual(points,[{x:1,y:1,width:w,height:h,sourceTone:'white',targetTone:'colored-ink'}]);
 const view={rotation:0,scale:1.5,width:918,height:1188,viewBox:[0,0,612,792],convertToPdfPoint:(x,y)=>[x/1.5,792-y/1.5]};
 const units=Array.from({length:22},()=>({boxes:[{x:0,y:0,w:1,h:1}]}));units[3]={boxes:[{x:117,y:540,w:30,h:10}]};
 const point={x:180,y:371,width:918,height:1188,sourceTone:'neutral-ink',targetTone:'white'},role=fo13ExteriorSourcePoint(point,{edition:fo13NativeEdition,section:{p:5,units},viewport:view});assert.deepEqual(role,{...point,scale:1.5,unitCandidates:[3],rasterCandidates:[0]});
 const row={page:5,intent:true,direct:true,enabled:true,stage:'worker-verified',gate:'worker-ready',workerStage:'not-dispatched',pageStage:'worker-verified',host:'direct-witness-foreign-exterior',placed:0,fallback:true,hostMatchedExterior:{gap:0,near:0,distant:2},hostMatchedExteriorFirst:role};assert.deepEqual(publicFo13Diagnostic(row),row);
 for(const bad of [{...role,x:918},{...role,sourceTone:'raw private source'},{...role,unitCandidates:[3,3]},{...role,rasterCandidates:[7]}])assert.equal(publicFo13Diagnostic({...row,hostMatchedExteriorFirst:bad}).hostMatchedExteriorFirst,undefined);
});

test('current default viewport Fo13 owner delta receipt uses actual frame dimensions, never a matched-scale-only gate',()=>{
 const row={page:4,intent:true,direct:true,enabled:true,stage:'worker-verified',gate:'worker-ready',workerStage:'pixel-proof',pageStage:'worker-verified',host:'direct-witness-proved',placed:1,fallback:false},d={owners:2,count:19,width:928,height:1200,sha:'a'.repeat(64)};
 assert.deepEqual(publicFo13Diagnostic({...row,hostGenericPaint:d})?.hostGenericPaint,d);
 const big={...d,width:2000,height:1600,count:2000000};assert.deepEqual(publicFo13Diagnostic({...row,hostGenericPaint:big})?.hostGenericPaint,big,'actual frame extent, not fixed matched pixel cap');
 for(const modified of [{...d,width:0},{...d,count:928*1200+1},{...d,height:NaN},{...d,owners:0},{...d,sha:'wrong'},{...d,raw:'forged'}])assert.equal(publicFo13Diagnostic({...row,hostGenericPaint:modified})?.hostGenericPaint,undefined);
 for(const bad of [{placed:0},{fallback:true},{intent:false},{direct:false},{stage:'not-dispatched'},{host:'protected-crop-held'}])assert.equal(publicFo13Diagnostic({...row,...bad,hostGenericPaint:d})?.hostGenericPaint,undefined);
});

test('Fo13 actual old Save English source-only layout cannot be issued as native complete; exact independent native scoped rows remain accepted',async()=>{
 const {currentFo13NativeSaveOwners,createFo13NativePreviewCustody}=await import('../src/fo13-native-preview-custody.mjs');
 const start=(p)=>({section:{p},unit:{orig:'original-'+p},row:{localized:'核准譯文'+p},current:()=>true});
 const a=start(4),b=start(5),starts=[a,b],boundary=(p,placed)=>({page:p,kind:'native-fo13-boundary',placed,intent:true,direct:false,enabled:true,fallback:false}),carrier=(s)=>({page:s.section.p,kind:'native-searchable-scoped-review',state:'adjusted',source:s.unit.orig,translation:s.row.localized});
 const old={blob:new Blob(['old native source English']),direct:false,layout:[boundary(4,0),boundary(5,0),{page:4,source:a.unit.orig,translation:a.row.localized,state:'unsupported-layout',kind:'fo13-native-proof-pending'},{page:5,source:b.unit.orig,translation:b.row.localized,state:'unsupported-layout',kind:'fo13-native-proof-pending'}]};
 assert.equal(currentFo13NativeSaveOwners(old,starts),false);
 const good={...old,layout:[boundary(4,1),boundary(5,2),carrier(a),carrier(b),carrier(b)]};
 assert.equal(currentFo13NativeSaveOwners(good,starts),true);
 for(const rows of [good.layout.slice(0,-1),[...good.layout,{...old.layout[2]}],good.layout.map(r=>r.page===4&&r.kind==='native-searchable-scoped-review'?{...r,previewOnly:true}:r),good.layout.map(r=>r.page===4&&r.kind==='native-fo13-boundary'?{...r,fallback:true}:r),good.layout.map(r=>r.page===5&&r.kind==='native-searchable-scoped-review'?{...r,translation:'錯譯'}:r)])assert.equal(currentFo13NativeSaveOwners({...good,layout:rows},starts),false);
 const unbranded=createFo13NativePreviewCustody({revision:()=>0});
 assert.equal(unbranded.remember({start:a,receipt:{sourceSha:fo13NativeEdition,pageNumber:4},previewCurrent:()=>true}),false);
 assert.equal(await unbranded.join({source:new Uint8Array(14),page4:a,page5:b,current:()=>true}),null);
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(layout,/joinedFo13=explicitSave&&fo13Start&&fo13Page4Start\?await fo13PreviewCustody\.join/u);
 assert.match(layout,/if\(explicitSave&&fo13Start&&fo13Page4Start&&!joinedFo13\)\{observeGeneric\('native-export-null-fo13-preview-artifact-held'\);return null;\}/u);
 assert.match(layout,/if\(joinedFo13&&\(s===fo13Start\.section\|\|s===fo13Page4Start\.section\)\)\{[\s\S]*?continue;/u);
 assert.match(layout,/if\(explicitSave&&\(fo13Start\|\|fo13Page4Start\)\)\{observeGeneric\('native-export-null-fo13-owner-held'\);return null;\}/u);
});

test('protected native preparation requests exact source owner pages without selection and reuses same current receipt; only changed held source resumes',async()=>{
 const {nextStrictNativePreviewPreparation}=await import('../src/strict-native-preview-preparation.mjs');
 const completed=new Set(),doc={sections:Array.from({length:6},(_,i)=>({p:i+1})),nativePreviewPreparationPages:()=>[4,5],nativePreviewPreparationReady:p=>completed.has(p)};
 const j={doc},state=new WeakMap(),ready=()=>true;
 assert.equal(nextStrictNativePreviewPreparation([j],state,ready).page,4);
 assert.equal(nextStrictNativePreviewPreparation([j],state,(_j,p)=>p===4),null,'both current source inputs must be ready before painting');
 completed.add(4);assert.equal(nextStrictNativePreviewPreparation([j],state,ready).page,5);
 let same=true;state.set(j,{doc,held:new Map([[5,{current:()=>same}]])});assert.equal(nextStrictNativePreviewPreparation([j],state,ready),null,'terminal unchanged refusal is not repeatedly rendered');
 same=false;assert.equal(nextStrictNativePreviewPreparation([j],state,ready).page,5);completed.add(5);assert.equal(nextStrictNativePreviewPreparation([j],state,ready),null);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),preview=await readFile(new URL('../src/pdf-preview-scope.mjs',import.meta.url),'utf8');
 assert.match(app,/function scheduleOrdinaryVisualCompletion\(j\)\{[\s\S]*?scheduleStrictNativePreviewPreparation\(/u);
 assert.match(app,/for\(const p of pages\)if\(!await ensureOrdinaryVisualSource\(j,doc,p\)/u);
 assert.match(app,/const frame=await getPdfDirectPreview\(j,page,[\s\S]*?nativeScopedPreview:true,nativeOrdinaryVisualDraftOverlay:!fullSopOffline,background:true/u);
 assert.match(app,/const settledFull=protectedPrepared\?\?/u);
 assert.match(app,/const ordinaryReadyCover=!protectedPrepared&&/u);
 assert.match(app,/return \(partial\|\|strictNativePreparationReady\(job\)\)&&job\?\.doc\?\.sameFormatExportAvailable/u);
 assert.match(preview,/const protectedPreparationPages=job\.doc\.nativePreviewPreparationPages\?\.\(\)\?\?\[\];/u);
});
