import test from 'node:test';
import assert from 'node:assert/strict';
import {captureNativeVectorOpticalSelection,bindNativeVectorCounterfactual,proveNativeVectorOpticalSupport,nativeProtectedVectorTargetCurrent,prepareNativeVectorRenderedSupport,captureNativeVectorHostScopeCurrent,nativeProtectedVectorHostCoveredBoxes,nativeProtectedVectorProposedHostRetains} from '../src/native-vector-optical-protection.mjs';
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

import {nativeRasterLabelOwnerRefusalStage,prepareNativeRasterLabelPreviewCandidate,prepareAdaptiveParagraphPreviewCandidate,resolveAdaptivePreviewSourceSupport} from '../src/pdf-adaptive-paragraph-carrier.mjs';
test('typed raster carrier owner refusal is closed and ordinal bounded',()=>{assert.equal(nativeRasterLabelOwnerRefusalStage(4,'backdrop-held'),'native-raster-label-owner-4-backdrop-held');assert.equal(nativeRasterLabelOwnerRefusalStage(4,'vector-original-filter-list-held'),'native-raster-label-owner-4-vector-original-filter-list-held');for(const v of ['raw-source','arbitrary-held','vector-foreign-held','backdrop-held-private'])assert.equal(nativeRasterLabelOwnerRefusalStage(4,v),null);for(const n of [-1,2048,4.5,'4'])assert.equal(nativeRasterLabelOwnerRefusalStage(n,'backdrop-held'),null);});

test('typed terminal carrier reason emits once only on refused typed path',async()=>{const a=[],b=[];assert.equal(await prepareNativeRasterLabelPreviewCandidate({source:null,onStage:s=>a.push(s)}),null);assert.deepEqual(a,['native-raster-label-carrier-reason:entry-held']);assert.equal(await prepareAdaptiveParagraphPreviewCandidate({source:null,onStage:s=>b.push(s)}),null);assert.deepEqual(b,[]);});

import {bindReviewedRasterLabelDisplayShows,readRetainedAdaptiveAuthoredSourcePageAtScale,prepareAdaptiveAuthoredSourceFilterSession,releaseRetainedAdaptiveAuthoredReadback} from '../src/pdf-native-display-replacement.mjs';
import {reviewedSingletonSelectedRawSHAs} from '../src/pdf-native-scoped-omission.mjs';
test('typed native recorded display mapping binds actual source state and exact shifted selected show only',()=>{
 const ops={save:1,restore:2,transform:3,paintFormXObjectBegin:4,paintFormXObjectEnd:5,paintImageXObject:6,paintInlineImageXObject:7,paintImageMaskXObject:8,paintImageXObjectRepeat:9,paintInlineImageXObjectGroup:10,paintImageMaskXObjectGroup:11,paintImageMaskXObjectRepeat:12},dep=13,show=14,matrix=15;
 const glyph=[[{unicode:'A',width:500,fontChar:'A',isSpace:false}]],source=()=>({fnArray:[dep,matrix,show,ops.paintImageXObject,show],argsArray:[[['font']],[1,0,0,1,2,3],glyph,[['image']],[[{unicode:'B',width:500,fontChar:'B',isSpace:false}]]]}),display=()=>({fnArray:[matrix,dep,ops.paintInlineImageXObject,dep,show,show],argsArray:[[1,0,0,1,2,3],[['font']],[['display-image']],[['other']],structuredClone(glyph),[[{unicode:'B',width:500,fontChar:'B',isSpace:false}]]]}),original=source();
 const proof={ownerRole:'reviewed-native-raster-label-v1',sourceDisplayDependencyOpCode:dep,sourceShowOpCode:show,sourceOperatorCount:5,sourceRasterOps:ops,sourceShowGroups:[[2]],sourceShowHashes:reviewedSingletonSelectedRawSHAs(original,{showText:show},[[2]])};
 const actual=display(),good=bindReviewedRasterLabelDisplayShows({sourceList:original,displayList:actual,proof});assert.ok(good);assert.deepEqual(good.groups,[[4]]);assert.equal(good.count,6);assert.equal(good.operationCurrent(4,actual),true);assert.equal(good.sourceMatches(source()),true);assert.equal(good.displayMatches(actual),true);assert.equal(good.paintAuthority,false);
 // Old assumption uses source OPLIST ordinal2, which is an actual image.
 assert.equal(actual.fnArray[2]===show,false);assert.equal(actual.fnArray[good.groups[0][0]],show);
 for(const alter of [x=>x.argsArray[0][4]++,x=>x.argsArray[4][0][0].width++,x=>x.fnArray.splice(3,1,99),x=>x.argsArray[5][0][0].unicode='C']){
  const bad=display();alter(bad);assert.equal(bindReviewedRasterLabelDisplayShows({sourceList:original,displayList:bad,proof}),null);
 }
 const foreign=display(),b=bindReviewedRasterLabelDisplayShows({sourceList:original,displayList:foreign,proof});assert.ok(b);assert.equal(b.operationCurrent(4,structuredClone(foreign)),false);assert.equal(b.current(),false);
 const stale=display(),c=bindReviewedRasterLabelDisplayShows({sourceList:original,displayList:stale,proof});assert.ok(c);const before=stale.argsArray[4];stale.argsArray[4]=[[{unicode:'C',width:500,fontChar:'C',isSpace:false}]];assert.equal(c.operationCurrent(4,stale),false);stale.argsArray[4]=before;assert.equal(c.current(),false);
 const changedSource=source(),d=bindReviewedRasterLabelDisplayShows({sourceList:changedSource,displayList:display(),proof});assert.ok(d);changedSource.argsArray[1][4]++;assert.equal(d.current(),false);changedSource.argsArray[1][4]--;assert.equal(d.current(),false);
});

test('typed recorded source and isolated alpha use same completed shifted display operator and preserve sibling area',async()=>{
 const w=40,h=40,ops={save:1,restore:2,transform:3,paintFormXObjectBegin:4,paintFormXObjectEnd:5,paintImageXObject:6,paintInlineImageXObject:7,paintImageMaskXObject:8,paintImageXObjectRepeat:9,paintInlineImageXObjectGroup:10,paintImageMaskXObjectGroup:11,paintImageMaskXObjectRepeat:12},dep=13,show=14,matrix=15;
 const g=c=>[[{unicode:c,width:500,fontChar:c,isSpace:false}]],sourceList={fnArray:[dep,matrix,show,ops.paintImageXObject,show],argsArray:[[['font']],[1,0,0,1,2,3],g('A'),[['image']],g('B')]},display={fnArray:[matrix,dep,ops.paintInlineImageXObject,dep,show,show],argsArray:[[1,0,0,1,2,3],[['font']],[['display-image']],[['other']],g('A'),g('B')],lastChunk:true};
 const bytes=new Uint8Array(16).fill(1),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join(''),proof={ownerRole:'reviewed-native-raster-label-v1',sourceSha:sha,sourceDisplayDependencyOpCode:dep,sourceShowOpCode:show,sourceOperatorCount:5,sourceRasterOps:ops,sourceShowGroups:[[2]],sourceShowHashes:reviewedSingletonSelectedRawSHAs(sourceList,{showText:show},[[2]])},current=()=>true;
 const vp={width:w,height:h,scale:1,rotation:0,viewBox:[0,0,w,h],transform:[1,0,0,-1,0,h],convertToViewportPoint:(x,y)=>[x,h-y],convertToPdfPoint:(x,y)=>[x,h-y]},native=[{str:'A',dir:'ltr',transform:[4,0,0,4,8,30],width:2,height:4},{str:'B',dir:'ltr',transform:[4,0,0,4,20,20],width:2,height:4}],commonObjs={},objs={},bounds=[[0,0,0,0],[0,0,0,0],[25,25,35,35],[0,0,0,0],[7,9,10,12],[19,19,22,22]];
 let renders=0,destroys=0;
 const createCanvas=(width,height)=>{let pixels=new Uint8ClampedArray(width*height*4).fill(255),ctx={globalAlpha:1,getContextAttributes:()=>({alpha:true,colorSpace:'srgb'}),fillRect(){pixels.fill(255);},getImageData(){return {data:pixels.slice()};},paint(x,y){if(this.globalAlpha>0)pixels.set([0,0,0,255],(y*width+x)*4);}};return {width,height,getContext:()=>ctx};};
 const page={pageNumber:1,rotate:0,view:vp.viewBox,commonObjs,objs,recordedBBoxes:null,getTextContent:async()=>({items:native}),getOperatorList:async()=>sourceList,getViewport:()=>vp,cleanup:()=>true,render({canvas,viewport,background,operationsFilter,recordOperations}){
  renders++;const ctx=canvas.getContext('2d');ctx.fillRect();for(let i=0;i<display.fnArray.length;i++)if(!operationsFilter||operationsFilter(i,display)){if(i===2)ctx.paint(26,26);if(i===4)ctx.paint(8,10);if(i===5)ctx.paint(20,20);}
  if(recordOperations)this.recordedBBoxes={length:bounds.length,isEmpty:i=>bounds[i][0]===bounds[i][2],minX:i=>bounds[i][0]/w,minY:i=>bounds[i][1]/h,maxX:i=>bounds[i][2]/w,maxY:i=>bounds[i][3]/h};
  return {promise:Promise.resolve(),_internalRenderTask:{running:false,cancelled:false,graphicsReady:true,_pageIndex:0,commonObjs,objs,params:{canvas,viewport,background,transform:null},_operationsFilter:operationsFilter??null,operatorList:display,operatorListIdx:display.fnArray.length}};
 }};
 const open=()=>({promise:Promise.resolve({numPages:1,getPage:async()=>page}),destroy:async()=>{destroys++;}});
 const expected=await readRetainedAdaptiveAuthoredSourcePageAtScale(open,bytes,1,createCanvas,undefined,1,proof,current);
 assert.ok(expected);try{
  // Old source ordinal2 reads unrelated image [25,5,35,15].
  assert.deepEqual(expected.renders[0].sourcePaintSupport,[[[7,28,10,31]]]);
  const session=await prepareAdaptiveAuthoredSourceFilterSession({open,source:bytes,pageNumber:1,createCanvas,scale:1,proof,expected,sourceScopes:[[7,28,10,31]],current});
  assert.ok(session);try{const isolated=await session.read(0);assert.ok(isolated);assert.equal(isolated.pixels[(10*w+8)*4],255);assert.equal(isolated.pixels[(20*w+20)*4],0);assert.equal(isolated.pixels[(26*w+26)*4],0);assert.equal(renders,2);}finally{await session.close();}
 }finally{await releaseRetainedAdaptiveAuthoredReadback(expected);}
 assert.equal(destroys,1);
 page.recordedBBoxes=null;const refused=await readRetainedAdaptiveAuthoredSourcePageAtScale(open,bytes,1,createCanvas,undefined,1,proof,current,phase=>{if(phase==='source-paint-recorded-bounds')page.recordedBBoxes={...page.recordedBBoxes};});assert.equal(refused,null);assert.equal(destroys,2);
 const nonretained={...expected};const noCrop=await prepareAdaptiveAuthoredSourceFilterSession({open,source:bytes,pageNumber:1,createCanvas,scale:1,proof,expected:nonretained,sourceScopes:[[7,28,10,31]],current});assert.equal(noCrop,null);assert.equal(renders,3);assert.equal(destroys,3);
});

test('shared typed source support preserves exact measured neighbor guard and rejects stale callback',()=>{
 const w=40,h=40,point=(x,y)=>[x,h-y],a=new Uint8ClampedArray(w*h*4).fill(255),b=a.slice(),p=(x,y)=>4*(y*w+x);a.set([0,0,0,255],p(8,10));
 const original={view:[0,0,w,h],renders:[{w,h,pixels:a,point,sourcePaintSupport:[[[7,28,20,31]]]}]},clean={renders:[{w,h,pixels:b,point}]},sourceProof={sourceScopes:[[7,28,10,31]],protectedScopes:[[18,28,22,31]]};
 const stages=[],reasons=[],current=()=>true,good=resolveAdaptivePreviewSourceSupport({sourceProof,original,clean,current,stage:s=>{stages.push(s);return true;},label:true,onRefusal:r=>reasons.push(r)});assert.ok(good?.sourceOnly);assert.equal(good.reason,'measured-current');assert.equal(good.paintAuthority,false);assert.equal(stages.some(s=>s.startsWith('asp-')),false);assert.deepEqual(reasons,[]);
 const held=resolveAdaptivePreviewSourceSupport({sourceProof,original,clean,current,stage:s=>{if(s==='adaptive-preview-source-paint-measured-current')a[p(8,10)]=7;return true;},label:true,onRefusal:r=>reasons.push(r)});assert.equal(held,null);assert.equal(reasons.at(-1),'source-support-measured-stage-held');
 a.set([0,0,0,255],p(8,10));assert.equal(resolveAdaptivePreviewSourceSupport({sourceProof,original,clean,current,stage:s=>{if(s==='adaptive-preview-source-paint-support-current')a[p(8,10)]=7;return true;},label:true,onRefusal:r=>reasons.push(r)}),null);assert.equal(reasons.at(-1),'source-support-terminal-held');
 a.set([0,0,0,255],p(8,10));let armed=false,calls=0;const terminalCurrent=()=>{if(armed&&++calls===2)a[p(8,10)]=7;return true;};assert.equal(resolveAdaptivePreviewSourceSupport({sourceProof,original,clean,current:terminalCurrent,stage:s=>{if(s==='adaptive-preview-source-paint-support-current')armed=true;return true;},label:true,onRefusal:r=>reasons.push(r)}),null);assert.equal(reasons.at(-1),'source-support-terminal-held');assert.equal(calls,2);
 a.set([0,0,0,255],p(8,10));a.set([0,0,0,255],p(19,10));assert.equal(resolveAdaptivePreviewSourceSupport({sourceProof,original,clean,current,stage:()=>true,label:true,onRefusal:r=>reasons.push(r)}),null);assert.equal(reasons.at(-1),'source-support-measured-protected-delta-held');
});

test('same actual vector support replaces only exact prior coarse box refs and never poisons prior on a rejected proposal',async()=>{
 const original=frame(),clean=frame();mark(original,7,7);mark(clean,7,7);mark(original,20,20,70);
 const l=list(),p=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2],current:()=>true}),oa=original.slice(),ca=clean.slice();mark(oa,7,7,255);mark(ca,7,7,255);
 const token=proveNativeVectorOpticalSupport({plan:p,original,clean,width,height,viewport,current:()=>true,originalProbes:[{token:probesFor(p,l,0),pixels:oa}],cleanProbes:[{token:probesFor(p,list(),0,'clean'),pixels:ca}]});assert.ok(token);
 const {atomicSourceProtectedGeometry}=await import('../src/pdf-native-atomic-removal-proof.mjs'),{displayProtectedRect}=await import('../src/rotated-native-frame.mjs');
 const geometry=atomicSourceProtectedGeometry({items:[]},new Set(),l,view,OPS,{fillGeometry:true,records:true});
 const projected=i=>displayProtectedRect(geometry.find(r=>r.index===i).scope,viewport);
 const coarse=Object.freeze(projected(2)),foreign=Object.freeze(projected(3)),sameButIndependent=Object.freeze(coarse.slice());
 assert.deepEqual(nativeProtectedVectorHostCoveredBoxes(token,{original,viewport,boxes:[coarse,foreign],current:()=>true}),[coarse]);
 const badView={...viewport,transform:viewport.transform.slice()};let calls=0;assert.equal(nativeProtectedVectorHostCoveredBoxes(token,{original,viewport:badView,boxes:[coarse],current:()=>{calls++;badView.transform=[1,0,0,1,0,0];return true;}}),null);assert.equal(calls,1);
 const changed=original.slice();mark(changed,35,35,66);assert.equal(nativeProtectedVectorHostCoveredBoxes(token,{original:changed,viewport,boxes:[coarse],current:()=>true}),null);
 const bad=original.slice();mark(bad,7,7,255);assert.equal(nativeProtectedVectorProposedHostRetains(token,{target:bad,current:()=>true}),false);assert.equal(nativeProtectedVectorTargetCurrent(token,{target:clean.slice(),current:()=>true}),true);
 const {readFile}=await import('node:fs/promises'),{mergeReviewedDamagedPreviewPixels}=await import('../src/native-reviewed-damaged-host.mjs');
 const code=await readFile(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8'),start=code.indexOf('function prepareAdaptivePriorVectorHostBoxes'),end=code.indexOf('// Apply only this independently proved optical owner delta',start);assert.ok(start>=0&&end>start);
 const proof=Object.freeze({protectedVectorBoxes:Object.freeze([coarse]),scopeCurrent:()=>true}),before={},after={},source={},candidate={binding:{sourceSha:'a'.repeat(64),pageNumber:1}},record={sourceProof:{ownerRole:'reviewed-native-raster-label-v1',graphicGraphSHA:'b'.repeat(64),sourceSha:'a'.repeat(64),page:1,sourceOrdinal:4,allVectorScopes:[coarse,foreign]}},priorRecord={sourceProof:{allVectorScopes:[coarse,foreign]},vectorControls:new Map([[1,token]]),composedSurfaces:new Set(['normal'])};
 const held={before,after,source,candidate,record:priorRecord,surface:'normal',row:{role:'reviewed-native-raster-label-v1',graphicGraphSHA:'b'.repeat(64),ordinal:3}},proofs=new WeakMap([[proof,held]]);
 const make=new Function('adaptivePlacementProofs','hash','same','ownData','currentRecord','nativeProtectedVectorHostCoveredBoxes','nativeProtectedVectorProposedHostRetains',code.slice(start,end)+'return prepareAdaptivePriorVectorHostBoxes;');
 const prepare=make(proofs,x=>/^[a-f0-9]{64}$/.test(x),(a,b)=>JSON.stringify(a)===JSON.stringify(b),(o,k)=>Object.getOwnPropertyDescriptor(o,k)?.value,(c,s)=>c===candidate&&s===source?priorRecord:null,nativeProtectedVectorHostCoveredBoxes,nativeProtectedVectorProposedHostRetains);
 const args={priorProofs:[proof],record,source,before,after,viewport,original,surface:'normal',current:()=>true,vectorControl:token};
 const base=original.slice(),visible=original.slice();mark(visible,6,6,20);assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,[coarse,foreign]),null);
 const allowed=prepare({...args,refs:[coarse,foreign],boxes:[coarse.slice(),foreign.slice()]});assert.ok(allowed);assert.deepEqual(allowed.remaining,[foreign]);const merged=mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,allowed.remaining);assert.ok(merged);assert.equal(allowed.prospective(merged.merged),true);
 const retained=prepare({...args,refs:[coarse,sameButIndependent,foreign],boxes:[coarse.slice(),sameButIndependent.slice(),foreign.slice()]});assert.ok(retained);assert.deepEqual(retained.remaining,[sameButIndependent,foreign]);assert.equal(mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,retained.remaining),null);
 const priorMutable=[proof];assert.equal(prepare({...args,refs:[coarse],boxes:[coarse.slice()],priorProofs:priorMutable,current:()=>{priorMutable.push(proof);return true;}}),null);
 assert.equal(prepare({...args,refs:[coarse],boxes:[coarse.slice()],before:{}}),null);assert.equal(prepare({...args,refs:[coarse],boxes:[coarse.slice()],priorProofs:[{...proof}]}),null);
 assert.equal(allowed.prospective(bad),false);assert.equal(nativeProtectedVectorTargetCurrent(token,{target:clean.slice(),current:()=>true}),true);
});
test('coincident unselected real vector geometry prevents coarse box exemption',async()=>{
 const l=list();l.fnArray.push(OPS.constructPath);l.argsArray.push([OPS.fill,[[0,8,8,1,6,8,1,6,6,1,8,6,4]],[6,6,8,8]]);
 const cl={fnArray:l.fnArray.slice(),argsArray:structuredClone(l.argsArray)},original=frame(),clean=frame();mark(original,7,7);mark(clean,7,7);mark(original,6,7,50);mark(clean,6,7,50);
 const p=captureNativeVectorOpticalSelection({list:l,OPS,view,indices:[2],current:()=>true}),oa=original.slice(),ca=clean.slice();mark(oa,7,7,255);mark(ca,7,7,255);assert.ok(p);
 const token=proveNativeVectorOpticalSupport({plan:p,original,clean,width,height,viewport,current:()=>true,originalProbes:[{token:probesFor(p,l,0),pixels:oa}],cleanProbes:[{token:probesFor(p,cl,0,'clean'),pixels:ca}]});assert.ok(token);
 const {atomicSourceProtectedGeometry}=await import('../src/pdf-native-atomic-removal-proof.mjs'),{displayProtectedRect}=await import('../src/rotated-native-frame.mjs');
 const geometry=atomicSourceProtectedGeometry({items:[]},new Set(),l,view,OPS,{fillGeometry:true,records:true}),box=displayProtectedRect(geometry.find(r=>r.index===2).scope,viewport);
 assert.deepEqual(displayProtectedRect(geometry.find(r=>r.index===4).scope,viewport),box);
 assert.deepEqual(nativeProtectedVectorHostCoveredBoxes(token,{original,viewport,boxes:[box],current:()=>true}),[]);
});

test('typed original borrow alias requires distinct exact bytes and sticky independent typed and carrier owner',async()=>{
 const {bindTypedVectorSourceAlias}=await import('../src/native-reviewed-raster-label-omission.mjs');
 const typed=new Uint8Array(16).fill(8),carrier=typed.slice(),yes=()=>true;
 assert.equal(bindTypedVectorSourceAlias({typedSource:typed,carrierSource:typed,typedCurrent:yes,carrierCurrent:yes}),null);
 assert.equal(bindTypedVectorSourceAlias({typedSource:typed,carrierSource:new Uint8Array(16).fill(7),typedCurrent:yes,carrierCurrent:yes}),null);
 for(const which of ['typed','carrier']){
  let armed=false;const callback=()=>{if(armed)carrier[4]=9;return true;};
  const alias=bindTypedVectorSourceAlias({typedSource:typed,carrierSource:carrier,typedCurrent:which==='typed'?callback:yes,carrierCurrent:which==='carrier'?callback:yes});assert.ok(alias?.());
  armed=true;assert.equal(alias(),false);carrier[4]=8;armed=false;assert.equal(alias(),false);
 }
 const another=bindTypedVectorSourceAlias({typedSource:typed,carrierSource:carrier,typedCurrent:yes,carrierCurrent:yes});assert.ok(another?.());
 typed[4]=9;assert.equal(another(),false);typed[4]=8;assert.equal(another(),false);
});
