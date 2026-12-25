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
