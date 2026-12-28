import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {atomicSourceProtectedGeometry,retainedHeadingProtectedOverlap} from '../src/pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {captureNativeVectorOpticalSelection,bindNativeVectorCounterfactual,prepareNativeVectorRenderedSupport,nativeProtectedVectorTargetCurrent} from '../src/native-vector-optical-protection.mjs';
import {deriveAdaptiveRecordedSourceScopes,deriveAdaptiveMeasuredSourceScopes,clipAdaptivePreviewFrame,planAdaptivePdfParagraph,prepareAdaptiveParagraphVacancy,prepareAdaptiveClippedPixelOccupancy,verifyAdaptiveParagraphPlannedVacancy,deriveAdaptiveParagraphBackdrop} from '../src/pdf-paragraph-reflow.mjs';
import {reviewedSingletonSelectedRawSHAs} from '../src/pdf-native-scoped-omission.mjs';
import {adjacentOperatorSnapshot,displayProtectedRect} from '../src/rotated-native-frame.mjs';
import {bindAdaptiveAlphaPaintFilter,prepareReviewedSingletonHostRasterContext,borrowRetainedAdaptiveVectorBaseline} from '../src/pdf-native-display-replacement.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from '../src/native-reviewed-fixed-bytes.mjs';
import {finishedNativeVectorRenderTask as finishedVectorRenderTask,takeNativeVectorRetainedBaseline} from '../src/native-vector-retained-baseline.mjs';

// Exact candidate source module with a controlled, synthetic PDF.js
// transcript/render boundary. Raw operator hashes, alpha filter, geometry,
// full-frame comparison and private custody are the actual implementation.
const code=readFileSync(new URL('../src/native-protected-neighbor-optical.mjs',import.meta.url),'utf8').replace(/^import .+;$/gmu,'').replace(/export (async )?function /gu,(_,a)=>(a??'')+'function ');
const deps={atomicSourceProtectedGeometry,reviewedSingletonSelectedRawSHAs,adjacentOperatorSnapshot,bindAdaptiveAlphaPaintFilter,prepareReviewedSingletonHostRasterContext,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,captureBoundedNativeLogicalOmissionTranscript:(_p,l)=>l.transcript};
const create=()=>new Function(...Object.keys(deps),code+'\nreturn {captureNativeProtectedNeighborPlan,prepareNativeProtectedNeighborSupport,nativeProtectedNeighborTargetCurrent}')( ...Object.values(deps));
const w=40,h=40,view=[0,0,w,h],transform=[1,0,0,-1,0,h],OPS={dependency:1,showText:44,constructPath:91,fill:22,eoFill:23,stroke:20};
const source=new Uint8Array(16).fill(1),clean=new Uint8Array(16).fill(2),H=b=>createHash('sha256').update(b).digest('hex');
const originalRow={str:'Heading',transform:[4,0,0,4,8,24],width:6,height:4},neighbor={str:'Neighbor',transform:[4,0,0,4,9,20],width:6,height:4};
const glyph=s=>[{unicode:s,fontChar:s,width:600,isSpace:false}];
const pixels=()=>new Uint8ClampedArray(w*h*4).fill(255);
const set=(p,x,y,n)=>p.set([n,n,n,255],(y*w+x)*4);
const point=(x,y)=>[x,h-y];
function specimen({foreignChanged=false,exteriorChanged=false,wrongCleanShow=false,duplicate=false,includeVector=false,vectorChanged=false,noncrossingNative=false,renderListMismatch=false,displayDifferent=false,displayStateChanged=false,displayTaskForeign=false,sourceListDrift=false}={}){
 const api=create(),scope=[8,21,14,27],selectedRaw=[0],selectedShows=[0],sourceRows=[structuredClone(originalRow),structuredClone(neighbor)],cleanRows=[structuredClone(neighbor)];
 if(noncrossingNative){sourceRows[1].transform[5]=16;cleanRows[0].transform[5]=16;}
 const nativeY=noncrossingNative?23:19;
 const sourceRaw={items:sourceRows},cleanRaw={items:cleanRows},sourceList={fnArray:[44,44],argsArray:[[glyph('Heading')],[glyph('Neighbor')]],transcript:{out:[{i:0,text:'Heading',eligible:true,bounds:[8,23.12,14,27.52]},{i:1,text:'Neighbor',eligible:true,bounds:noncrossingNative?[9,15.12,15,19.52]:[9,19.12,15,23.52]}]}},cleanList={fnArray:[44],argsArray:[[glyph(wrongCleanShow?'Other':'Neighbor')]],transcript:{out:[{i:0,text:'Neighbor',eligible:true,bounds:noncrossingNative?[9,15.12,15,19.52]:[9,19.12,15,23.52]}]}};
 if(includeVector){const args=[OPS.eoFill,[[0,8,23,1,18,23,1,18,23.3,1,8,23.3,4]],[8,23,18,23.3]];for(const l of [sourceList,cleanList]){l.fnArray.push(OPS.constructPath);l.argsArray.push(structuredClone(args));}}
 if(duplicate){sourceList.fnArray.push(44);sourceList.argsArray.push([glyph('Neighbor')]);sourceList.transcript.out.push({i:2,text:'Neighbor',eligible:true,bounds:noncrossingNative?[9,15.12,15,19.52]:[9,19.12,15,23.52]});}
 let live=true,lastCanvas=null,terminalMutate=false,rendered=false,reopenedSourceList=null;
 function canvas(){let width=w,height=h,p=pixels();const ctx={globalAlpha:1,getContextAttributes:()=>({alpha:true,colorSpace:'srgb'}),fillRect(){p.fill(255);},getImageData(){return {data:p.slice()};},paint(x,y,n){if(this.globalAlpha>0)set(p,x,y,n);},forcePaint(x,y,n){set(p,x,y,n);}};return {get width(){return width;},set width(v){width=v;},get height(){return height;},set height(v){height=v;},getContext:()=>ctx};}
 function page(mode,reopened=false){
  const raw=mode==='original'?sourceRaw:cleanRaw,stored=mode==='original'?sourceList:cleanList,list=reopened?structuredClone(stored):stored;
  if(reopened&&mode==='original')reopenedSourceList=list;
  const display={fnArray:[...(displayDifferent?[OPS.dependency]:[]),...list.fnArray],argsArray:[...(displayDifferent?[[['synthetic-resource']]]:[]),...structuredClone(list.argsArray)],lastChunk:true};
  if(displayStateChanged){const i=display.fnArray.indexOf(OPS.constructPath);display.argsArray[i][2][2]++;}
  const commonObjs={},objs={},p={rotate:0,view,pageNumber:1,commonObjs,objs,getViewport:()=>({transform,width:w,height:h,scale:1,viewBox:view,convertToViewportPoint:point}),getTextContent:async()=>raw,getOperatorList:async()=>list,render({canvas,viewport,background,operationsFilter}){
   const ctx=canvas.getContext('2d');ctx.fillRect();
   const actual=renderListMismatch?{...display,argsArray:display.argsArray.map((a,j)=>j===0?[[{unicode:'Different',fontChar:'Different',width:600,isSpace:false}]]:a)}:display;
   for(let i=0;i<display.fnArray.length;i++)if(!operationsFilter||operationsFilter(i,actual)){
    if(display.fnArray[i]===OPS.dependency)continue;
    if(display.fnArray[i]===OPS.constructPath){for(let x=8;x<18;x++)ctx.paint(x,17,mode==='clean'&&vectorChanged?20:0);continue;}
    const n=list.transcript.out[i-(displayDifferent?1:0)].text;if(n==='Heading')ctx.paint(9,15,0);else ctx.paint(10,nativeY,mode==='clean'&&foreignChanged?20:0);
   }
   if(operationsFilter&&sourceListDrift&&mode==='original'&&reopened)list.argsArray[0]=[[{unicode:'Mutated source',fontChar:'Mutated source',width:600,isSpace:false}]];
   if(operationsFilter&&exteriorChanged)ctx.forcePaint(38,38,0);rendered=true;
   return{promise:Promise.resolve(),_internalRenderTask:{running:false,cancelled:false,graphicsReady:true,_pageIndex:0,commonObjs:displayTaskForeign?{}:commonObjs,objs,params:{canvas,viewport,background,transform:null},_operationsFilter:operationsFilter??null,operatorList:display,operatorListIdx:display.fnArray.length}};
  }};return p;
 }
 const sourcePage=page('original'),current=()=>{if(terminalMutate&&rendered&&lastCanvas)lastCanvas.getContext('2d').forcePaint(38,38,0);return live;};
 const planArgs={page:sourcePage,raw:sourceRaw,list:sourceList,view,OPS,sourceScope:scope,selectedRaw,selectedShows,sourceSha:H(source),pageNumber:1,current};
 const plan=api.captureNativeProtectedNeighborPlan(planArgs);
 const before=pixels(),after=pixels();set(before,9,15,0);set(before,10,nativeY,0);set(after,10,nativeY,foreignChanged?20:0);if(includeVector)for(let x=8;x<18;x++){set(before,x,17,0);set(after,x,17,vectorChanged?20:0);}
 const frame=(raw,p)=>({pages:1,view,items:raw.items.map(r=>[r.str,r.transform,r.width,r.height]),renders:[{w,h,pixels:p,point,viewportTransform:transform.slice()}]});
 const expectedOriginal=frame(sourceRaw,before),expectedClean=frame(cleanRaw,after);
 const args={plan,source,cleanPdf:clean,sourceSha:H(source),cleanSha:H(clean),pageNumber:1,expectedOriginal,expectedClean,open:b=>({promise:Promise.resolve({numPages:1,getPage:async()=>page(b[0]===1?'original':'clean',true)}),destroy:async()=>{}}),createCanvas:()=>lastCanvas=canvas(),scale:1,current};
 return {api,args,plan,planArgs,before,after,sourceRaw,sourceList,reopenedSourceList:()=>reopenedSourceList,liveOff:()=>{live=false;},setTerminalMutation:()=>{terminalMutate=true;}};
}
test('unique native neighbor counterfactual protects true glyph pixels, not authority to paint',async()=>{
 const x=specimen();assert.ok(x.plan);const token=await x.api.prepareNativeProtectedNeighborSupport(x.args);assert.ok(token?.sourceOnly);assert.equal(token.paintAuthority,false);
 const target=x.after.slice();set(target,9,15,42);
 assert.equal(x.api.nativeProtectedNeighborTargetCurrent(token,{target,current:()=>true}),true);
 set(target,10,19,42);assert.equal(x.api.nativeProtectedNeighborTargetCurrent(token,{target,current:()=>true}),false);
 set(target,10,19,0);assert.equal(x.api.nativeProtectedNeighborTargetCurrent(token,{target,current:()=>true}),false);
});
test('foreign ink drift, raw counterfactual exterior, source duplicate and clean raw identity all hold',async()=>{
 for(const opts of [{foreignChanged:true},{exteriorChanged:true},{wrongCleanShow:true},{duplicate:true}]){
  const x=specimen(opts);assert.equal(await x.api.prepareNativeProtectedNeighborSupport(x.args),null,JSON.stringify(opts));
 }
});
test('observed source/actual frame alias drift is sticky; no issued token can survive mutation',async()=>{
 const x=specimen();const token=await x.api.prepareNativeProtectedNeighborSupport(x.args);assert.ok(token);
 const old=x.args.expectedOriginal.renders[0].pixels;x.args.expectedOriginal.renders[0].pixels=old.slice();
 assert.equal(x.api.nativeProtectedNeighborTargetCurrent(token,{target:x.after,current:()=>true}),false);
 x.args.expectedOriginal.renders[0].pixels=old;assert.equal(x.api.nativeProtectedNeighborTargetCurrent(token,{target:x.after,current:()=>true}),false);
 const z=specimen();z.sourceRaw.items[1]={...z.sourceRaw.items[1],str:'Different'};assert.equal(await z.api.prepareNativeProtectedNeighborSupport(z.args),null);
 const y=specimen();y.setTerminalMutation();assert.equal(await y.api.prepareNativeProtectedNeighborSupport(y.args),null);
 const f=specimen();assert.equal(await f.api.prepareNativeProtectedNeighborSupport({...f.args,sourceSha:H(clean)}),null);
 const mismatched=specimen();mismatched.args.expectedClean.items.push(mismatched.args.expectedOriginal.items[0]);assert.equal(await mismatched.api.prepareNativeProtectedNeighborSupport(mismatched.args),null);
});

const makeCombined=(x,overrideVector)=>{
 const combinedCode=readFileSync(new URL('../src/native-retained-heading-optical.mjs',import.meta.url),'utf8').replace(/^import .+;$/gmu,'').replace(/export (async )?function /gu,(_,a)=>(a??'')+'function ');
 const dependencies={atomicSourceProtectedGeometry,retainedHeadingProtectedOverlap,rasterBounds,sourceGraphicInventory,adjacentOperatorSnapshot,captureNativeVectorOpticalSelection,prepareNativeVectorRenderedSupport:overrideVector??prepareNativeVectorRenderedSupport,nativeProtectedVectorTargetCurrent,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,...x.api};
 return new Function(...Object.keys(dependencies),combinedCode+'\nreturn {captureRetainedHeadingOpticalPlan,prepareRetainedHeadingOpticalSupport,readRetainedHeadingOpticalSource,retainedHeadingOpticalTargetCurrent,retainedHeadingEffectiveProtectedScopes,captureRetainedHeadingHostScopeCurrent}')( ...Object.values(dependencies));};
test('combined retained heading admits exact native and vector source refinement only, never changed protected ink',async()=>{
 const run=async options=>{const x=specimen({includeVector:true,...options}),api=makeCombined(x),plan=api.captureRetainedHeadingOpticalPlan({...x.planArgs,baseline:24,height:4,annotations:[]});assert.ok(plan);return {x,api,token:await api.prepareRetainedHeadingOpticalSupport({...x.args,plan})};};
 const {x,api,token}=await run({});assert.ok(token?.sourceOnly);const proof=api.readRetainedHeadingOpticalSource(token);assert.equal(proof.paintAuthority,false);assert.equal(proof.allProtectedScopes.length,2);assert.equal(proof.verifiedRefinableEnvelopes.length,2);
 const target=x.after.slice();set(target,9,15,42);assert.ok(api.retainedHeadingOpticalTargetCurrent(token,{target,current:()=>true}));
 set(target,12,17,42);assert.equal(api.retainedHeadingOpticalTargetCurrent(token,{target,current:()=>true}),false);set(target,12,17,0);assert.equal(api.retainedHeadingOpticalTargetCurrent(token,{target,current:()=>true}),false);
 const native=await run({});const altered=native.x.after.slice();set(altered,10,19,42);assert.equal(native.api.retainedHeadingOpticalTargetCurrent(native.token,{target:altered,current:()=>true}),false);
 assert.equal((await run({foreignChanged:true})).token,null);assert.equal((await run({vectorChanged:true})).token,null);assert.equal((await run({exteriorChanged:true})).token,null);
});

// The production carrier is exercised at the precise actual failing branch,
// with genuine private combined optical tokens from the controlled renderer.
test('actual retained heading fallback refines only complete independently retained envelopes; old held and forged or changed retained ink held',async()=>{
 const x=specimen({includeVector:true}),api=makeCombined(x);
 const plan=api.captureRetainedHeadingOpticalPlan({...x.planArgs,baseline:24,height:4,annotations:[]});assert.ok(plan);
 const {expectedOriginal:original,expectedClean:clean}=x.args,sourceScopes=[x.planArgs.sourceScope];
 original.renders[0].sourcePaintSupport=[sourceScopes.map(q=>q.slice())];
 const protectedScopes=atomicSourceProtectedGeometry(x.sourceRaw,new Set(x.planArgs.selectedRaw),x.sourceList,view,OPS,{fillGeometry:true,records:true}).map(r=>r.scope);
 const old=deriveAdaptiveMeasuredSourceScopes({sourceScopes,protectedScopes,sourcePaintSupport:original.renders[0].sourcePaintSupport,page:view,original:original.renders[0],clean:clean.renders[0],current:()=>true});
 assert.equal(old.reason,'protected-delta-held');
 const carrier=readFileSync(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8'),begin=carrier.indexOf('  let effectiveProtectedScopes=sourceProof.protectedScopes'),end=carrier.indexOf('  const vacancyFrames=',begin);assert.ok(begin>=0&&end>begin);
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const run=(token,label=false,scopes=protectedScopes)=>{
  const stages=[],deps={...api,borrowRetainedAdaptiveVectorBaseline,deriveAdaptiveRecordedSourceScopes,deriveAdaptiveMeasuredSourceScopes,clipAdaptivePreviewFrame,sourceProof:{sourceScopes,protectedScopes:scopes,sourceSha:H(source),cleanSha:H(x.args.cleanPdf),page:1,retainedHeadingOpticalPlan:token},label,original,clean,originalBytes:source,cleanBytes:x.args.cleanPdf,open:x.args.open,createCanvas:x.args.createCanvas,signal:undefined,previewScale:1,current:()=>true,stage:s=>{stages.push(s);return true;}};
  return new AsyncFunction(...Object.keys(deps),carrier.slice(begin,end)+'return {sourceScopes,effectiveProtectedScopes,headingControl,headingSourceWitness,cleanClip};')(...Object.values(deps)).then(value=>({value,stages}));
 };
 assert.equal((await run(null)).value,null);
 assert.equal((await run(Object.freeze({sourceOnly:true,paintAuthority:false}))).value,null);
 assert.equal((await run(plan,true)).value,null);
 const good=await run(plan);assert.ok(good.value?.headingControl&&good.value.cleanClip);assert.deepEqual(good.value.effectiveProtectedScopes,[]);assert.ok(good.stages.includes('adaptive-preview-retained-heading-optical-current'));
 const optical=good.value.headingControl;
 const invalid=api.retainedHeadingEffectiveProtectedScopes(optical,{sourceScopes,protectedScopes:protectedScopes.slice(1),current:()=>true});assert.equal(invalid,null);
 let actual=x.after.slice();const scopeCurrent=api.captureRetainedHeadingHostScopeCurrent({token:optical,scopeCurrent:()=>true,readActual:()=>actual.slice()});
 assert.ok(scopeCurrent());set(actual,38,38,55);assert.ok(scopeCurrent(),'disjoint subsequent merge retains optical ink');set(actual,12,17,43);assert.equal(scopeCurrent(),false);set(actual,12,17,0);assert.equal(scopeCurrent(),false,'observed protected drift is sticky');
});
test('heading-only planner checks complete target vacancy including source-owned pixels, generic existing policy unchanged',()=>{
 const args={target:'中',sourceScopes:[[10,20,60,34]],page:[0,0,100,100],nominalSize:10,baseStyle:{ink:'#000000',bold:false,italic:false},measure:()=>({width:5,left:0,right:5,ascent:8,descent:2}),current:()=>true,isVacant:(_q,owned)=>!owned?.length};
 assert.ok(planAdaptivePdfParagraph(args),'existing generic source-owned vacancy route');
 assert.equal(planAdaptivePdfParagraph({...args,wholeOwnedVacancy:true}),null);
 assert.ok(planAdaptivePdfParagraph({...args,wholeOwnedVacancy:true,isVacant:()=>true}));
});

test('actual heading vector-only crossing holds zero native refinements, current native envelope and measured foreign protection remain',async()=>{
 const x=specimen({includeVector:true,noncrossingNative:true}),api=makeCombined(x),stages=[];
 const plan=api.captureRetainedHeadingOpticalPlan({...x.planArgs,baseline:24,height:4,annotations:[],onStage:s=>stages.push(s)});
 assert.ok(plan,'complete vector-only inventory is not a failed native selection');
 assert.ok(stages.includes('native-plan-none-current'));assert.equal(stages.includes('native-plan-current'),false);
 const token=await api.prepareRetainedHeadingOpticalSupport({...x.args,plan});assert.ok(token);
 const proof=api.readRetainedHeadingOpticalSource(token);assert.equal(proof.allProtectedScopes.length,2);assert.equal(proof.verifiedRefinableEnvelopes.length,1);
 const sourceScopes=[x.planArgs.sourceScope],protectedScopes=proof.allProtectedScopes;
 const remaining=api.retainedHeadingEffectiveProtectedScopes(token,{sourceScopes,protectedScopes,current:()=>true});assert.equal(remaining.length,1);assert.deepEqual(remaining[0],protectedScopes[0]);
 assert.equal(api.retainedHeadingEffectiveProtectedScopes(token,{sourceScopes,protectedScopes:protectedScopes.slice(1),current:()=>true}),null);
 const changed=x.args.expectedClean.renders[0].pixels.slice();set(changed,10,23,42);
 const sourcePaintSupport=[sourceScopes.map(q=>q.slice())],original=x.args.expectedOriginal.renders[0],clean={...x.args.expectedClean.renders[0],pixels:changed};
 const measured=deriveAdaptiveMeasuredSourceScopes({sourceScopes,protectedScopes:remaining,sourcePaintSupport,page:view,original,clean,current:()=>true});
 assert.equal(measured.reason,'protected-delta-held');assert.equal(measured.scopes,null);
 const bad=specimen({includeVector:true,noncrossingNative:true,vectorChanged:true}),badApi=makeCombined(bad),badPlan=badApi.captureRetainedHeadingOpticalPlan({...bad.planArgs,baseline:24,height:4,annotations:[]});assert.ok(badPlan);
 assert.equal(await badApi.prepareRetainedHeadingOpticalSupport({...bad.args,plan:badPlan}),null);
 const hidden=specimen({includeVector:true,noncrossingNative:true}),hiddenApi=makeCombined(hidden),hiddenArgs={...hidden.planArgs,baseline:24,height:4,annotations:[]};
 const pending=hiddenApi.captureRetainedHeadingOpticalPlan(hiddenArgs);assert.ok(pending);
 hidden.sourceRaw.items[1].transform[5]=20;
 assert.equal(await hiddenApi.prepareRetainedHeadingOpticalSupport({...hidden.args,plan:pending}),null);
 hidden.sourceRaw.items[1].transform[5]=16;
 assert.equal(await hiddenApi.prepareRetainedHeadingOpticalSupport({...hidden.args,plan:pending}),null);
});

test('terminal retained vector refusal distinguishes measured protected drift, raw exterior and original baseline, never emits on success',async()=>{
 const run=async(options={},alter)=>{const x=specimen({includeVector:true,noncrossingNative:true,...options}),api=makeCombined(x),stages=[];
  const plan=api.captureRetainedHeadingOpticalPlan({...x.planArgs,baseline:24,height:4,annotations:[]});assert.ok(plan);
  alter?.(x);const token=await api.prepareRetainedHeadingOpticalSupport({...x.args,plan,onStage:s=>stages.push(s)});
  return {token,refusals:stages.filter(s=>s.startsWith('vector-refusal-'))};
 };
 const yes=await run();assert.ok(yes.token);assert.deepEqual(yes.refusals,[]);
 for(const [options,alter,expected] of [[{vectorChanged:true},null,'support-protected-delta-held'],[{exteriorChanged:true},null,'support-exterior-held'],[{renderListMismatch:true},null,'original-filter-list-held'],[{},x=>set(x.args.expectedOriginal.renders[0].pixels,38,38,42),'original-baseline-held']]){
  const bad=await run(options,alter);assert.equal(bad.token,null);assert.deepEqual(bad.refusals,['vector-refusal-'+expected]);
 }
});

test('vector path state refusals emit once after exact independent inventory failure; current proof never invokes diagnostics',()=>{
 const x=specimen({includeVector:true,noncrossingNative:true});
 const index=x.sourceList.fnArray.indexOf(OPS.constructPath),plan=captureNativeVectorOpticalSelection({list:x.sourceList,OPS,view,indices:[index],current:()=>true});assert.ok(plan);
 const refusals=[],changed=structuredClone(x.sourceList);changed.argsArray[index][2][2]++;
 assert.equal(bindNativeVectorCounterfactual(plan,{list:changed,view,ordinal:0,mode:'clean',current:()=>true,onRefusal:s=>refusals.push(s)}),null);
 assert.deepEqual(refusals,['path-state-held']);refusals.length=0;
 assert.ok(bindNativeVectorCounterfactual(plan,{list:x.sourceList,view,ordinal:0,mode:'original',current:()=>true,onRefusal:s=>refusals.push(s)}));
 assert.deepEqual(refusals,[]);
});

test('completed actual display list may differ from source OPLIST but selected vector and full graphics state must match independently',async()=>{
 const run=async opts=>{const x=specimen({includeVector:true,noncrossingNative:true,displayDifferent:true,...opts}),api=makeCombined(x),stages=[];
  const plan=api.captureRetainedHeadingOpticalPlan({...x.planArgs,baseline:24,height:4,annotations:[]});assert.ok(plan);
  const token=await api.prepareRetainedHeadingOpticalSupport({...x.args,plan,onStage:s=>stages.push(s)});return {x,api,token,stages};
 };
 const good=await run({});assert.ok(good.token,'same completed display list and independent source vector state');
 const stale=await run({});assert.ok(stale.token);const raw=stale.x.reopenedSourceList();assert.notEqual(raw,stale.x.sourceList);const originalArg=raw.argsArray[0];
 const terminal=()=>{raw.argsArray[0]=[[{unicode:'Changed source after successful proof',fontChar:'Changed source',width:600,isSpace:false}]];return true;};
 assert.equal(stale.api.retainedHeadingOpticalTargetCurrent(stale.token,{target:stale.x.after,current:terminal}),false);raw.argsArray[0]=originalArg;
 assert.equal(stale.api.retainedHeadingOpticalTargetCurrent(stale.token,{target:stale.x.after,current:()=>true}),false);
 const target=good.x.after.slice();set(target,9,15,42);assert.ok(good.api.retainedHeadingOpticalTargetCurrent(good.token,{target,current:()=>true}));
 set(target,12,17,42);assert.equal(good.api.retainedHeadingOpticalTargetCurrent(good.token,{target,current:()=>true}),false);
 for(const [opts,reason] of [[{displayStateChanged:true},'original-path-state-held'],[{renderListMismatch:true},'original-filter-list-held'],[{displayTaskForeign:true},'original-baseline-held'],[{sourceListDrift:true},'original-filter-held'],[{exteriorChanged:true},'support-exterior-held']]){
  const bad=await run(opts);assert.equal(bad.token,null);assert.ok(bad.stages.includes('vector-refusal-'+reason),reason);
 }
});

test('retained heading may search bounded minimal vacant space upward at original size before reducing font; occupied/colliding space holds',()=>{
 const nominalSize=12,sourceScopes=[[10,20,70,33.2]],page=[0,0,100,100],underline=[10,19,85,23.5],baseStyle={ink:'#000000',bold:true,italic:false},target='定期維護';
 const overlaps=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
 const measure=(_text,size)=>({width:size*2,left:0,right:size*2,ascent:size*.9,descent:size*.2});
 const isVacant=q=>!overlaps(q,underline);
 const args={target,sourceScopes,page,nominalSize,measure,baseStyle,isVacant,wholeOwnedVacancy:true,current:()=>true};
 assert.equal(planAdaptivePdfParagraph(args),null,'old fixed-top nominal and smaller candidates cannot clear retained underline');
 const plan=planAdaptivePdfParagraph({...args,retainedHeadingUpward:true});assert.ok(plan?.headingUpward);
 assert.equal(plan.size,nominalSize);assert.equal(plan.lines[0].runs[0].bold,true);assert.equal(plan.lines.map(x=>x.text).join(''),target);
 assert.equal(plan.lines.length,1);assert.deepEqual(plan.sourceScopes,sourceScopes);assert.ok(plan.lines[0].scope[3]>sourceScopes[0][3]);assert.ok(plan.lines[0].scope[3]-sourceScopes[0][3]<=nominalSize);
 assert.ok(!overlaps(plan.lines[0].scope,underline));assert.equal(plan.paintAuthority,false);
 const blocked=q=>isVacant(q)&&q[3]<=sourceScopes[0][3];assert.equal(planAdaptivePdfParagraph({...args,retainedHeadingUpward:true,isVacant:blocked}),null);
 assert.equal(planAdaptivePdfParagraph({...args,retainedHeadingUpward:true,protectedScopes:[[9,34,95,60]]}),null);
 assert.equal(planAdaptivePdfParagraph({...args,retainedHeadingUpward:true,wholeOwnedVacancy:false}),null);
 assert.equal(planAdaptivePdfParagraph({...args,retainedHeadingUpward:true,sourceScopes:[...sourceScopes,[10,5,70,10]]}),null);
 assert.equal(planAdaptivePdfParagraph({...args,retainedHeadingUpward:true,area:[10,20,70,45]}),null);
 assert.equal(planAdaptivePdfParagraph({...args,retainedHeadingUpward:true,maxCharsPerLine:3}),null,'existing per-line character guard still applies to alternate nominal placement');
 // A genuinely still-current normal fit does not move the title.
 const ordinary=planAdaptivePdfParagraph({...args,isVacant:()=>true,retainedHeadingUpward:true});assert.ok(ordinary);assert.equal(ordinary.headingUpward,undefined);
});

test('exact retained clipped occupancy matches every old query and nominal plan, and final old vacancy plus sticky current remains mandatory',()=>{
 const W=80,H=80,T=[1,0,0,-1,0,H],point=(x,y)=>[x,H-y],a=new Uint8ClampedArray(W*H*4).fill(255),b=a.slice(),sourceScopes=[[10,20,70,33.2]],page=[0,0,W,H];
 const mark=(p,x,y)=>p.set([0,0,0,255],(y*W+x)*4);
 for(let y=56;y<=61;y++)for(let x=10;x<70;x++){mark(a,x,y);mark(b,x,y);}
 for(let y=48;y<52;y++)for(let x=20;x<30;x++)mark(a,x,y);
 const before={w:W,h:H,pixels:a,point},derived={w:W,h:H,pixels:b,point};
 const geo=frame=>({transform:T,current:()=>frame.w===W&&frame.h===H&&frame.point===point});
 const clip=clipAdaptivePreviewFrame({original:before,derived,scopes:sourceScopes,captureOccupancyGeometry:true});assert.ok(clip);
 const old=prepareAdaptiveParagraphVacancy([{before,clean:clip.frame}]),fast=prepareAdaptiveClippedPixelOccupancy({before,derived,clipped:clip.frame,beforeGeometry:geo(before),derivedGeometry:geo(derived)});assert.ok(old&&fast);
 for(let n=0;n<48;n++){const q=[10,20+n*.25,70,33.2+n*.25];for(const scopes of [[],sourceScopes])assert.equal(fast.isVacant(q,scopes),old.isVacant(q,scopes));}
 const args={target:'定期維護',sourceScopes,page,nominalSize:12,baseStyle:{ink:'#000000',bold:true,italic:false},measure:(_text,size)=>({width:size*2,left:0,right:size*2,ascent:size*.9,descent:size*.2}),wholeOwnedVacancy:true,retainedHeadingUpward:true,current:()=>true};
 const oldPlan=planAdaptivePdfParagraph({...args,isVacant:(q,o)=>old.isVacant(q,o)}),fastPlan=planAdaptivePdfParagraph({...args,isVacant:(q,o)=>fast.isVacant(q,o),memoizedMeasurement:true});assert.deepEqual(fastPlan,oldPlan);assert.ok(fastPlan?.headingUpward);assert.ok(verifyAdaptiveParagraphPlannedVacancy({plan:fastPlan,vacancy:old,wholeOwnedVacancy:true}));
 assert.equal(prepareAdaptiveClippedPixelOccupancy({before,derived,clipped:{...clip.frame},beforeGeometry:geo(before),derivedGeometry:geo(derived)}),null);
 const clip2=clipAdaptivePreviewFrame({original:before,derived,scopes:sourceScopes,captureOccupancyGeometry:true}),rawFast=prepareAdaptiveClippedPixelOccupancy({before,derived,clipped:clip2.frame,beforeGeometry:geo(before),derivedGeometry:geo(derived)});assert.ok(rawFast?.current());
 const rawOld=derived.pixels[0];derived.pixels[0]=0;assert.equal(rawFast.current(),false);derived.pixels[0]=rawOld;assert.equal(rawFast.current(),false);
 const oldPixel=clip.frame.pixels[0];clip.frame.pixels[0]=0;assert.equal(fast.current(),false);clip.frame.pixels[0]=oldPixel;assert.equal(fast.current(),false);
 const invalidPlan={...oldPlan,targetScopes:[[10,19,70,27]]};assert.equal(verifyAdaptiveParagraphPlannedVacancy({plan:invalidPlan,vacancy:old,wholeOwnedVacancy:true}),false);
 const mutable=structuredClone(oldPlan);assert.equal(verifyAdaptiveParagraphPlannedVacancy({plan:mutable,vacancy:{current:()=>true,isVacant:()=>{mutable.targetScopes[0][1]--;return true;}},wholeOwnedVacancy:true}),false);
});

test('actual retained-heading carrier uses one private prefix, exact legacy selected vacancy, and holds missing geometry or terminal drift',()=>{
 const carrier=readFileSync(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8'),begin=carrier.indexOf('  const vacancyFrames='),end=carrier.indexOf('  const rows=plan.lines',begin);assert.ok(begin>=0&&end>begin);
 const run=({missingGeometry=false,terminalDrift=false}={})=>{
  const W=80,H=80,T=[1,0,0,-1,0,H],point=(x,y)=>[x,H-y],a=new Uint8ClampedArray(W*H*4).fill(255),b=a.slice(),sourceScopes=[[10,20,70,33.2]],page=[0,0,W,H];
  const mark=(p,x,y)=>p.set([0,0,0,255],(y*W+x)*4);for(let y=56;y<=61;y++)for(let x=10;x<70;x++){mark(a,x,y);mark(b,x,y);}for(let y=48;y<52;y++)for(let x=20;x<30;x++)mark(a,x,y);
  const before={w:W,h:H,pixels:a,point},derived={w:W,h:H,pixels:b,point},cleanClip=clipAdaptivePreviewFrame({original:before,derived,scopes:sourceScopes,captureOccupancyGeometry:true});
  const original={renders:[before],view:page},clean={renders:[derived]},stages=[];let checks=0;
  const geometry=frame=>missingGeometry?null:{transform:T,current:()=>frame.w===W&&frame.h===H&&frame.point===point};
  const context={font:'',measureText(text){const size=Number(/([0-9.]+)px/u.exec(this.font)?.[1]);return {width:size*.5*text.length,actualBoundingBoxLeft:0,actualBoundingBoxRight:size*.5*text.length,actualBoundingBoxAscent:size*.9,actualBoundingBoxDescent:size*.2};}};
  const sourceProof={target:'定期維護',nominalSize:12,baseStyle:{ink:'#000000',bold:true,italic:false}};
  const deps={original,clean,cleanClip,sourceScopes,effectiveProtectedScopes:[],sourceProof,headingControl:{},current:()=>{checks++;return true;},signal:undefined,headingPixelsCurrent:()=>true,readReviewedVisiblePreviewFrameGeometry:geometry,createCanvas:()=>({getContext:()=>context}),font:'sans-serif',stage:x=>{stages.push(x);if(terminalDrift&&x==='adaptive-target-fit-exact-occupancy-current')cleanClip.frame.pixels[0]=0;return true;},deriveAdaptiveParagraphBackdrop,prepareAdaptiveParagraphVacancy,prepareAdaptiveClippedPixelOccupancy,verifyAdaptiveParagraphPlannedVacancy,planAdaptivePdfParagraph};
  const plan=new Function(...Object.keys(deps),'let measuring;'+carrier.slice(begin,end)+'return plan;')(...Object.values(deps));return {plan,stages,checks};
 };
 const yes=run();assert.ok(yes.plan?.headingUpward);assert.equal(yes.plan.size,12);assert.ok(yes.stages.includes('adaptive-target-fit-exact-occupancy-current'));assert.ok(yes.stages.includes('adaptive-target-fit-heading-nominal-upward-current'));assert.ok(yes.checks<12,'no full external source callback for each private quarter-point candidate');
 const missing=run({missingGeometry:true});assert.equal(missing.plan,null);assert.deepEqual(missing.stages,['adaptive-target-fit-heading-occupancy-held']);
 const stale=run({terminalDrift:true});assert.equal(stale.plan,null);assert.ok(stale.stages.includes('adaptive-target-fit-exact-occupancy-current'));
});

test('retained vector structural boundary shares each same-list seal but rejects later callback mutation',async()=>{
 const vectorCode=readFileSync(new URL('../src/native-vector-optical-protection.mjs',import.meta.url),'utf8').replace(/^import .+;$/gmu,'').replace(/export (async )?function /gu,(_,a)=>(a??'')+'function ');
 let snapshots=0;const exactSnapshot=list=>{snapshots++;return adjacentOperatorSnapshot(list);};
 const vectorDeps={atomicSourceProtectedGeometry,adjacentOperatorSnapshot:exactSnapshot,displayProtectedRect,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes,finishedVectorRenderTask,takeNativeVectorRetainedBaseline};
 const api=new Function(...Object.keys(vectorDeps),vectorCode+'\nreturn {captureNativeVectorOpticalSelection,prepareNativeVectorRenderedSupport,nativeProtectedVectorTargetCurrent}')(...Object.values(vectorDeps));
 const x=specimen({includeVector:true,noncrossingNative:true,displayDifferent:true});
 // Long authentic-shaped native display list, no additional paint.
 for(let i=0;i<256;i++){x.sourceList.fnArray.push(OPS.dependency);x.sourceList.argsArray.push([[String(i)]]);}
 let mutate=false;
 const current=()=>{if(mutate)x.reopenedSourceList().argsArray[0]=[[{unicode:'Changed',fontChar:'Changed',width:600,isSpace:false}]];return true;};
 const plan=api.captureNativeVectorOpticalSelection({list:x.sourceList,OPS,view,indices:[2],current});assert.ok(plan);
 const token=await api.prepareNativeVectorRenderedSupport({...x.args,plan,current});assert.ok(token);
 snapshots=0;const target=new Uint8Array(x.after);assert.equal(api.nativeProtectedVectorTargetCurrent(token,{target,current}),true);
 assert.ok(snapshots<=130,'bounded same-list seals: '+snapshots);
 const raw=x.reopenedSourceList(),before=raw.argsArray[0];mutate=true;
 assert.equal(api.nativeProtectedVectorTargetCurrent(token,{target,current}),false);mutate=false;raw.argsArray[0]=before;
 assert.equal(api.nativeProtectedVectorTargetCurrent(token,{target,current}),false,'observed callback drift remains sticky after restoring exact OPLIST');
});

test('structural memo never invokes caller view toJSON or accessor that could mutate a previously sealed actual display list',()=>{
 for(const kind of ['toJSON','getter']){
  const x=specimen({includeVector:true,noncrossingNative:true}),sourceView=view.slice(),boundView=view.slice(),list=structuredClone(x.sourceList);
  const plan=captureNativeVectorOpticalSelection({list:x.sourceList,OPS,view:sourceView,indices:[2],current:()=>true});assert.ok(plan);
  const token=bindNativeVectorCounterfactual(plan,{list,view:boundView,ordinal:0,mode:'original',current:()=>true});assert.ok(token);assert.equal(token.filter(2,list),false);assert.equal(token.current(),true);
  const original=list.argsArray[0];let calls=0;const drift=()=>{if(++calls===4)list.argsArray[0]=[[{unicode:'Changed',fontChar:'Changed',width:600,isSpace:false}]];};
  if(kind==='toJSON')Object.defineProperty(boundView,'toJSON',{configurable:true,value:()=>{drift();return view.slice();}});
  else Object.defineProperty(boundView,'0',{configurable:true,enumerable:true,get(){drift();return view[0];}});
  assert.equal(token.current(),false,kind);assert.equal(calls,0,'unexpected caller geometry callback');
  if(kind==='toJSON')delete boundView.toJSON;else Object.defineProperty(boundView,'0',{configurable:true,enumerable:true,writable:true,value:view[0]});
  list.argsArray[0]=original;assert.equal(token.current(),false,'sticky revoked structural token');
 }
});

// The heading wrapper adds its own sticky source/clean current fence.
// A genuine retained source token is still bound to the original carrier
// current identity, not the newly wrapped function.
test('heading vector borrow receives original bound identity and distinct live current',async()=>{
 const x=specimen({includeVector:true,noncrossingNative:true}),borrowOriginal=()=>null,prior=x.args.current;let called=0;
 const api=makeCombined(x,args=>{called++;assert.equal(args.borrowOriginal,borrowOriginal);assert.equal(args.borrowSourceCurrent,prior);assert.notEqual(args.current,prior);return prepareNativeVectorRenderedSupport(args);});
 const plan=api.captureRetainedHeadingOpticalPlan({...x.planArgs,baseline:24,height:4,annotations:[]});assert.ok(plan);
 const token=await api.prepareRetainedHeadingOpticalSupport({...x.args,plan,borrowOriginal});assert.ok(token);assert.equal(called,1);
});
