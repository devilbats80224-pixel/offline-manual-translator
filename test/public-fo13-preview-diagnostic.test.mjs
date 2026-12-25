import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {publicFo13Diagnostic} from '../src/public-fo13-native-binding.mjs';
import {scopedDirectCanvasWitness} from '../src/pdf-native-scoped-layout.mjs';

test('Fo13 native diagnostic preserves useful enum and no raw fields or invalid counts',()=>{
 const row={page:5,intent:true,direct:true,enabled:true,stage:'worker-verified',gate:'worker-ready',workerStage:'pixel-proof',pageStage:'worker-verified',host:'direct-witness-foreign-exterior',placed:0,fallback:true};
 assert.deepEqual(publicFo13Diagnostic({...row,source:'private source',target:'private target',pixels:[0]}),row);
 assert.equal(publicFo13Diagnostic({...row,workerStage:'raw message'}).workerStage,'other-held');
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
 assert.match(layout,/pageTrace\.fo13Gate=prior\?'prior-held':sourceSha!==fo13NativeEdition\?'source-sha-held':rows\.length\?'other-rows-held':'worker-ready'/u);
 assert.match(layout,/kind:'native-fo13-boundary',state:'diagnostic'/u);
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
import {roundedFo13InkExclusions,proveFo13PixelScale} from '../src/pdf-native-display-replacement.mjs';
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
