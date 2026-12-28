import test from 'node:test';
import assert from 'node:assert/strict';
import {captureNativeVectorOpticalSelection,bindNativeVectorCounterfactual,proveNativeVectorOpticalSupport,nativeProtectedVectorTargetCurrent,prepareNativeVectorRenderedSupport,captureNativeVectorHostScopeCurrent} from '../src/native-vector-optical-protection.mjs';
const OPS={save:1,restore:2,transform:3,constructPath:4,fill:5,stroke:6,clip:7,eoClip:8,endPath:9,setLineWidth:10,setMiterLimit:11},view=[0,0,40,40],width=40,height=40,viewport={width,height,scale:1,rotation:0,viewBox:view,transform:[1,0,0,1,0,0],convertToViewportPoint:(x,y)=>[x,y]};
const path=(l,b,r,t)=>[[0,l,b,1,r,b,1,r,t,1,l,t,4]];
const list=()=>({fnArray:[OPS.clip,OPS.constructPath,OPS.constructPath,OPS.constructPath],argsArray:[null,[OPS.endPath,path(1,1,38,38),[1,1,38,38]],[OPS.fill,path(6,6,8,8),[6,6,8,8]],[OPS.stroke,path(26,26,28,28),[26,26,28,28]]]});
const frame=()=>new Uint8Array(width*height*4).fill(255);
const mark=(a,x,y,v=0)=>a.fill(v,(y*width+x)*4,(y*width+x)*4+3);
function probesFor(p,l,ordinal,mode='original'){
 const a=bindNativeVectorCounterfactual(p,{list:l,view,ordinal,mode,current:()=>true});
 assert.ok(a);assert.equal(a.filter(0,l),true);assert.equal(a.filter(ordinal+2,l),false);assert.equal(a.current(),true);return a;
}
test('exact actual-path selection excludes neutral clip and ambiguous/foreign graph',()=>{
 const l=list(),a=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2,3],current:()=>true});assert.ok(a);
 assert.equal(captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[1],current:()=>true}),null);
 const foreign=list();foreign.argsArray[2]=[OPS.fill,path(5,6,8,8),[5,6,8,8]];assert.equal(bindNativeVectorCounterfactual(a,{list:foreign,view,ordinal:0,mode:'original',current:()=>true}),null);
 const duplicate=list();duplicate.fnArray.push(OPS.constructPath);duplicate.argsArray.push(duplicate.argsArray[2]);assert.equal(captureNativeVectorOpticalSelection({list:duplicate,OPS,view,indices:[2],current:()=>true}),null);
 const direct=list();direct.fnArray.push(OPS.stroke);direct.argsArray.push(null);assert.equal(captureNativeVectorOpticalSelection({list:direct,OPS,view,indices:[2],current:()=>true}),null);
});
test('independent true fill and stroke union is preserved, protected target mutation and restore stay held',()=>{
 const original=frame(),clean=frame();mark(original,7,7);mark(clean,7,7);mark(original,27,27);mark(clean,27,27);mark(original,20,20,70);
 const l=list(),p=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2,3],current:()=>true}),cleanList=list();
 const oa=original.slice(),ob=original.slice(),ca=clean.slice(),cb=clean.slice();mark(oa,7,7,255);mark(ca,7,7,255);mark(ob,27,27,255);mark(cb,27,27,255);
 const args={plan:p,original,clean,width,height,viewport,current:()=>true,originalProbes:[{token:probesFor(p,l,0),pixels:oa},{token:probesFor(p,l,1),pixels:ob}],cleanProbes:[{token:probesFor(p,cleanList,0,'clean'),pixels:ca},{token:probesFor(p,cleanList,1,'clean'),pixels:cb}]};
 const receipt=proveNativeVectorOpticalSupport(args);assert.ok(receipt);
 assert.equal(proveNativeVectorOpticalSupport({...args,cleanProbes:[{token:probesFor(p,cleanList,0,'original'),pixels:ca},args.cleanProbes[1]]}),null);
 assert.equal(proveNativeVectorOpticalSupport({...args,originalProbes:[{...args.originalProbes[0],pixels:new Uint8Array(original.buffer)},args.originalProbes[1]]}),null);
 const target=clean.slice();mark(target,20,20,0);assert.equal(nativeProtectedVectorTargetCurrent(receipt,{target,current:()=>true}),true);
 mark(target,7,7,255);assert.equal(nativeProtectedVectorTargetCurrent(receipt,{target,current:()=>true}),false);mark(target,7,7);assert.equal(nativeProtectedVectorTargetCurrent(receipt,{target,current:()=>true}),false);
 const foreign=oa.slice();mark(foreign,39,0,0);assert.equal(proveNativeVectorOpticalSupport({...args,originalProbes:[{...args.originalProbes[0],pixels:foreign},args.originalProbes[1]]}),null);
});
test('current callback mutation and duplicate filter cannot produce reusable support',()=>{
 const l=list();let change=false;const plan=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2],current:()=>{if(change)l.argsArray[2][2][0]=5;return true;}});assert.ok(plan);
 const probe=bindNativeVectorCounterfactual(plan,{list:l,view,ordinal:0,mode:'original',current:()=>true});assert.ok(probe);assert.equal(probe.filter(2,l),false);assert.equal(probe.filter(2,l),true);assert.equal(probe.current(),false);
 change=true;assert.equal(bindNativeVectorCounterfactual(plan,{list:l,view,ordinal:0,mode:'original',current:()=>true}),null);change=false;l.argsArray[2][2][0]=6;assert.equal(bindNativeVectorCounterfactual(plan,{list:l,view,ordinal:0,mode:'original',current:()=>true}),null);
});

test('operator code callback drift is not a fresh vector selection',()=>{const l=list(),ops={...OPS};let mutate=false;const p=captureNativeVectorOpticalSelection({list:l,OPS:ops,view,indices:[2],current:()=>{if(mutate)ops.fill=99;return true;}});assert.ok(p);mutate=true;assert.equal(bindNativeVectorCounterfactual(p,{list:l,view,ordinal:0,mode:'original',current:()=>true}),null);mutate=false;ops.fill=OPS.fill;assert.equal(bindNativeVectorCounterfactual(p,{list:l,view,ordinal:0,mode:'original',current:()=>true}),null);});

test('all actual source aliases are sealed before first callback and observed mutation cannot remint',()=>{
 const l=list(),original=frame(),clean=frame(),oa=frame(),ca=frame();mark(original,7,7);mark(clean,7,7);
 let armed=false;
 const p=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2],current:()=>{if(armed)for(const f of [original,clean,oa,ca])mark(f,35,35,60);return true;}});
 const args={plan:p,original,clean,width,height,viewport,current:()=>true,originalProbes:[{token:probesFor(p,l,0),pixels:oa}],cleanProbes:[{token:probesFor(p,list(),0,'clean'),pixels:ca}]};
 armed=true;assert.equal(proveNativeVectorOpticalSupport(args),null);armed=false;for(const f of [original,clean,oa,ca])mark(f,35,35,255);
 assert.equal(proveNativeVectorOpticalSupport(args),null);
});
test('last external callback cannot mutate private original list or actual renderer list before target proof',()=>{
 for(const targetList of ['source','render']){
  const l=list(),cl=list(),original=frame(),clean=frame(),oa=frame(),ca=frame();mark(original,7,7);mark(clean,7,7);
  const p=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2],current:()=>true});let armed=false,calls=0;
  const change=()=>{if(armed&&++calls===2)(targetList==='source'?l:cl).argsArray[2][2][0]=5;return true;};
  const args={plan:p,original,clean,width,height,viewport,current:change,originalProbes:[{token:probesFor(p,l,0),pixels:oa}],cleanProbes:[{token:probesFor(p,cl,0,'clean'),pixels:ca}]};
  const receipt=proveNativeVectorOpticalSupport(args);assert.ok(receipt);armed=true;
  assert.equal(nativeProtectedVectorTargetCurrent(receipt,{target:clean.slice(),current:()=>true}),false);armed=false;(targetList==='source'?l:cl).argsArray[2][2][0]=6;
  assert.equal(nativeProtectedVectorTargetCurrent(receipt,{target:clean.slice(),current:()=>true}),false);
 }
});
test('incoming renderer list must already be exact before its first external active callback',()=>{
 const l=list(),p=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2],current:()=>true});
 const foreign=list();foreign.argsArray[2][2][0]=5;
 let armed=false,calls=0;
 const a=bindNativeVectorCounterfactual(p,{list:l,view,ordinal:0,mode:'original',current:()=>{if(armed){calls++;foreign.argsArray[2][2][0]=6;}return true;}});
 assert.ok(a);armed=true;
 assert.equal(a.filter(2,foreign),true);assert.equal(calls,0);
 foreign.argsArray[2][2][0]=6;
 assert.equal(a.filter(2,foreign),true);assert.equal(a.current(),false);
});
test('numeric-clean vector renderer binds exact source and clean baselines separately, changed original or foreign stroke held',async()=>{
 const originalBytes=new Uint8Array(16).fill(1),cleanBytes=new Uint8Array(16).fill(2);
 const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
 const ov=frame(),cv=frame();mark(ov,7,7);mark(cv,7,7);mark(ov,20,20,70);
 const read=pixels=>({items:[],pages:1,view,renders:[{w:width,h:height,pixels:new Uint8ClampedArray(pixels),viewportTransform:viewport.transform}]});
 const l=list(),p=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2],current:()=>true});
 let wrong=false,opens=0,renders=0,destroys=0;
 const createCanvas=()=>{let pixels;const ctx={getContextAttributes:()=>({alpha:true,colorSpace:'srgb'}),fillRect(){},getImageData(){return {data:new Uint8ClampedArray(pixels)};}};
  return {width,height,getContext:()=>ctx,set:p=>{pixels=p;}};};
 const open=bytes=>{opens++;const raw=list(),display={...structuredClone(raw),lastChunk:true},isOriginal=bytes[0]===1,commonObjs={},objs={},pg={pageNumber:1,rotate:0,view,commonObjs,objs,getViewport:()=>viewport,getTextContent:async()=>({items:[]}),getOperatorList:async()=>raw,
   render:({canvas,viewport,background,operationsFilter})=>({promise:(async()=>{renders++;const pixels=(isOriginal?ov:cv).slice();
    if(wrong&&!operationsFilter)mark(pixels,38,38,0);
    if(operationsFilter)for(let i=0;i<display.fnArray.length;i++)if(!operationsFilter(i,display))mark(pixels,7,7,255);
    canvas.set(pixels);})(),_internalRenderTask:{running:false,cancelled:false,graphicsReady:true,_pageIndex:0,commonObjs,objs,params:{canvas,viewport,background,transform:null},_operationsFilter:operationsFilter??null,operatorList:display,operatorListIdx:display.fnArray.length}})};
  return {promise:Promise.resolve({numPages:1,getPage:async()=>pg}),destroy:async()=>{destroys++;}};};
 const args={plan:p,source:originalBytes,cleanPdf:cleanBytes,sourceSha:await hash(originalBytes),cleanSha:await hash(cleanBytes),pageNumber:1,expectedOriginal:read(ov),expectedClean:read(cv),open,createCanvas,scale:1,current:()=>true};
 const support=await prepareNativeVectorRenderedSupport(args);assert.ok(support);assert.equal(opens,2);assert.equal(renders,4);assert.equal(destroys,2);
 const target=cv.slice();mark(target,20,20,0);assert.equal(nativeProtectedVectorTargetCurrent(support,{target,current:()=>true}),true);mark(target,7,7,255);assert.equal(nativeProtectedVectorTargetCurrent(support,{target,current:()=>true}),false);
 wrong=true;assert.equal(await prepareNativeVectorRenderedSupport(args),null);assert.equal(destroys,3);
 assert.equal(await prepareNativeVectorRenderedSupport({...args,cleanSha:args.sourceSha}),null);assert.equal(opens,3);
 wrong=false;for(const kind of ['pixels','renders']){const expectedOriginal=read(ov);let calls=0;const swap=()=>{calls++;if(kind==='pixels')expectedOriginal.renders[0].pixels=new Uint8ClampedArray(expectedOriginal.renders[0].pixels);else expectedOriginal.renders=expectedOriginal.renders.slice();return true;};
  assert.equal(await prepareNativeVectorRenderedSupport({...args,expectedOriginal,current:swap}),null);assert.equal(calls,1);assert.equal(opens,3);}

});
test('host vector scope remains current for disjoint owner only, late callback mutation and restore stay held',()=>{
 const l=list(),original=frame(),clean=frame(),oa=frame(),ca=frame();mark(original,7,7);mark(clean,7,7);
 const p=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2],current:()=>true});
 const args={plan:p,original,clean,width,height,viewport,current:()=>true,originalProbes:[{token:probesFor(p,l,0),pixels:oa}],cleanProbes:[{token:probesFor(p,list(),0,'clean'),pixels:ca}]};
 const token=proveNativeVectorOpticalSupport(args);assert.ok(token);
 const actual=clean.slice();let armed=false,calls=0;const scopeCurrent=()=>{if(armed&&++calls===2)mark(actual,7,7,255);return true;};
 const current=captureNativeVectorHostScopeCurrent({token,scopeCurrent,readActual:()=>actual.slice()});
 assert.equal(current(),true);mark(actual,20,20,0);assert.equal(current(),true);
 armed=true;assert.equal(current(),false);armed=false;mark(actual,7,7);assert.equal(current(),false);
});

test('same completed display list still needs exact independent source OPLIST, rejects equal-valued different list and terminal source drift',()=>{
 const l=list(),source=list(),display=list(),p=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2],current:()=>true});
 const sourceSelection=bindNativeVectorCounterfactual(p,{list:source,view,ordinal:0,mode:'original',current:()=>true});
 const good=bindNativeVectorCounterfactual(p,{list:display,view,ordinal:0,mode:'original',current:()=>true,requireSameList:true,sourceSelectionToken:sourceSelection});
 assert.ok(good);assert.equal(good.filter(2,display),false);assert.equal(good.current(),true);
 const bad=bindNativeVectorCounterfactual(p,{list:display,view,ordinal:0,mode:'original',current:()=>true,requireSameList:true,sourceSelectionToken:sourceSelection});
 assert.ok(bad);assert.equal(bad.filter(2,structuredClone(display)),true);assert.equal(bad.current(),false);
 source.argsArray[2][2][0]=5;assert.equal(good.current(),false);source.argsArray[2][2][0]=6;assert.equal(good.current(),false);
});

import {nativeRasterLabelOwnerRefusalStage,prepareNativeRasterLabelPreviewCandidate,prepareAdaptiveParagraphPreviewCandidate} from '../src/pdf-adaptive-paragraph-carrier.mjs';
test('typed raster carrier owner refusal is closed and ordinal bounded',()=>{assert.equal(nativeRasterLabelOwnerRefusalStage(4,'backdrop-held'),'native-raster-label-owner-4-backdrop-held');assert.equal(nativeRasterLabelOwnerRefusalStage(4,'vector-original-filter-list-held'),'native-raster-label-owner-4-vector-original-filter-list-held');for(const v of ['raw-source','arbitrary-held','vector-foreign-held','backdrop-held-private'])assert.equal(nativeRasterLabelOwnerRefusalStage(4,v),null);for(const n of [-1,2048,4.5,'4'])assert.equal(nativeRasterLabelOwnerRefusalStage(n,'backdrop-held'),null);});

test('typed terminal carrier reason emits once only on refused typed path',async()=>{const a=[],b=[];assert.equal(await prepareNativeRasterLabelPreviewCandidate({source:null,onStage:s=>a.push(s)}),null);assert.deepEqual(a,['native-raster-label-carrier-reason:entry-held']);assert.equal(await prepareAdaptiveParagraphPreviewCandidate({source:null,onStage:s=>b.push(s)}),null);assert.deepEqual(b,[]);});
