import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import * as scope from '../src/pdf-preview-scope.mjs';
import {bindCommittedRenderFrame,committedRenderFrameGeneration} from '../src/current-render-generation.mjs';
import * as vectors from '../src/native-vector-optical-protection.mjs';
import {proveOwnedTightGraphicMask,composeOwnedTightGraphicTarget} from '../src/ocr-flat-label-layout.mjs';
import {beginProtectedOwnerCanvas} from '../src/pdf-native-scoped-layout.mjs';
const W=928,H=1200,rect=[30,40,260,110],regionWidth=230,regionHeight=70;
const viewport={viewBox:[0,0,W,H],transform:[1,0,0,-1,0,H],rotation:0,scale:1,userUnit:1,offsetX:0,offsetY:0,width:W,height:H};
const create=()=>{const c=createCanvas(W,H),g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,W,H);g.fillStyle='black';g.font='24px Arial';g.fillText('TEST LABEL',65,84);g.fillRect(285,30,15,100);return c;};
const clone=c=>{const n=createCanvas(c.width,c.height);n.getContext('2d').drawImage(c,0,0);return n;};
const bytes=c=>c.getContext('2d').getImageData(0,0,W,H).data;
const crop=c=>c.getContext('2d').getImageData(rect[0],rect[1],regionWidth,regionHeight).data;
const outer=[[0,0,W,rect[1]],[0,rect[3],W,H],[0,rect[1],rect[0],rect[3]],[rect[2],rect[1],W,rect[3]]];
function commit(after,target,current){
 const tx=beginProtectedOwnerCanvas({target:after.getContext('2d'),createCanvas,footprints:outer,current,verify:current});assert.ok(tx);
 tx.context.putImageData(new ImageData(target,regionWidth,regionHeight),rect[0],rect[1]);
 assert.equal(tx.finish({captureRegion:rect,onCommit:()=>current()}),'committed');return tx;
}

test('actual prior protected graphic stays visible when optional direct upgrade refuses, with no fresh committed generation',async()=>{
 const previous=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const raw=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layoutSource=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
  const bindLine=layoutSource.split('\n').find(l=>l.includes('if(result.direct&&!explicitSave&&graphicDisplayOwners.length'))??'';
  const finalize=new Function('result','explicitSave','graphicDisplayOwners','procedureGuards','bindNativeGraphicDisplayFrame','directCanvases',bindLine+'\nreturn result;');
  const start=raw.indexOf('    if(!frame&&!bodyOnly&&retain&&retainNativeBodyOnlyFrameOnRefusal'),end=raw.indexOf('    const cs=pendingCanvases=frame?.canvases??allocate();',start);
  assert.ok(start>=0&&end>start);const selection=raw.slice(start,end);
  // Actual app's fallback selection, ending at allocation of the replacement.
  const run=new Function('frame','bodyOnly','retain','retainNativeBodyOnlyFrameOnRefusal','retainNativeGraphicFrameOnRefusal','j','p','$','generation','uiCurrent','cancelled','nativeSelectionEpoch','graphicRetainEpoch','graphicUiCurrent','stage','matchMedia','adaptiveSurface','hasReviewedRaster','previewPartial','attemptedDeferredNativeFrames', 'let normalReviewReady=true,sopWarmComparison={};'+selection+'return "fallback";');
  async function fixture({fake=false,mountedEpoch=2,mountedSurface='normal'}={}){
   let active=true,pass=0,ticket=1,revision='base';
   const doc={nativeNormalPreviewRevision:()=>revision,fileDigest:'a'.repeat(64),sections:[{p:1,units:[],view:{rotation:0,viewBox:[0,0,W,H]}}],export:async(_im,_re,_p,canvases)=>{
    if(++pass>1){active=false;return null;}
    const [before,after]=canvases;before.getContext('2d').drawImage(create(),0,0);after.getContext('2d').drawImage(before,0,0);
    const mask=proveOwnedTightGraphicMask({pixels:crop(before),width:regionWidth,height:regionHeight,frame:[0,0,regionWidth,regionHeight],source:[25,15,205,53],words:[[25,15,205,53]]});assert.ok(mask);
    const composed=composeOwnedTightGraphicTarget({host:mask,translation:'清潔標籤',createCanvas,current:()=>active});assert.ok(composed);
    const tx=commit(after,composed.pixels,()=>active),token=vectors.captureNativeVectorPriorOwner({before,after,region:rect,composition:composed,transaction:tx,current:()=>active});assert.ok(token);
    const result={direct:true,blob:null,layout:[],nativeRegion:{placements:[]}};
    return finalize(result,false,[fake?{}:token],[()=>active],vectors.bindNativeGraphicDisplayFrame,canvases);
   }};
   const j={doc,sections:[{p:1,lines:['body'],result:['正文']}],imageSections:[{lines:['TEST LABEL'],result:['清潔標籤']}],repairs:[],glossary:'known'};
   const alloc=()=>[createCanvas(W,H),createCanvas(W,H)],first=await scope.getPdfDirectPreview(j,1,alloc,{nativeBasePreviewOnly:true,uiCurrent:()=>ticket===1,nativeNormalPreviewReady:()=>{}});
   assert.ok(first?.pdf?.direct);const [before,after]=first.canvases;bindCommittedRenderFrame(before,first.generation);bindCommittedRenderFrame(after,first.generation);
   assert.equal(scope.noteNativeNormalPreviewFrame(j,1,first,before,after),true);
   if(scope.noteMountedNativeGraphicFrame)assert.equal(scope.noteMountedNativeGraphicFrame(j,1,first,before,after,{epoch:mountedEpoch,surface:mountedSurface,current:()=>true}),!fake);
   const original=bytes(before).slice(),painted=bytes(after).slice();assert.notDeepEqual(original,painted);
   ticket=2;revision='new';const refused=await scope.getPdfDirectPreview(j,1,alloc,{nativeBasePreviewOnly:false,uiCurrent:()=>ticket===2,nativeNormalPreviewReady:()=>{}});assert.equal(refused,null);assert.equal(scope.nativeNormalPreviewUpgradeNeeded(j,1,before,after),true);
   const attempted=new WeakSet(),stage={dataset:{page:'1',ready:'true',imagesReady:'true',updating:'true'}},note={textContent:''},select={value:'1'};
   const invoke=({job=j,p=1,source=before,target=after,ui=()=>true,epoch=2,surface='normal',generation=scope.capturePdfPageRenderGeneration(j,1)}={})=>run(refused,false,true,scope.retainNativeBodyOnlyFrameOnRefusal,scope.retainNativeGraphicFrameOnRefusal??(()=>false),job,p,id=>({'pdf-compare-before':source,'pdf-compare-after':target,'pdf-compare-stage':stage,'pdf-compare-page':select,'pdf-compare-note':note}[id]),generation,ui,false,epoch,2,()=>ui()&&epoch===2&&surface==='normal',stage,()=>({matches:surface==='mobile'}),'normal',false,()=> '',attempted);
   return {j,before,after,stage,invoke,original,painted,first,attempted};
  }
  const one=await fixture();assert.equal(one.invoke(),undefined,'actual optional refusal must not reach replacement allocation');
  assert.equal(one.stage.dataset.nativeProofDeferred,'true');assert.equal(one.stage.dataset.updating,undefined);assert.equal(one.attempted.has(one.before),true);assert.equal(scope.nativeNormalPreviewUpgradeNeeded(one.j,1,one.before,one.after),false);assert.match(one.stage.dataset.pageNote,/完整更新尚未通過/u);
  assert.deepEqual(bytes(one.before),one.original);assert.deepEqual(bytes(one.after),one.painted);assert.equal(committedRenderFrameGeneration(one.before),one.first.generation,'no new physical authority');
  for(const mutate of [
   f=>({job:{...f.j}}),f=>({source:clone(f.before)}),f=>{bindCommittedRenderFrame(f.after,{current:()=>true});return {}},f=>({ui:()=>false}),f=>({epoch:3}),f=>({surface:'mobile'}),
   f=>{f.j.glossary='changed';return {}},f=>{f.j.sections[0].result[0]='changed';return {}},f=>{f.j.imageSections[0].result[0]='changed';return {}},
   f=>{f.before.getContext('2d').fillRect(0,0,1,1);return {}},f=>{f.after.getContext('2d').fillRect(0,0,1,1);return {}},f=>{f.after.width-=1;return {}},
   f=>({ui:()=>{f.after.getContext('2d').fillRect(0,0,1,1);return true;}})
  ]){const f=await fixture();assert.equal(f.invoke(mutate(f)),'fallback');}
  const fake=await fixture({fake:true});assert.equal(fake.invoke(),'fallback','metadata alone cannot retain a graphic frame');
  for(const mount of [{mountedEpoch:1},{mountedSurface:'mobile'}]){const f=await fixture(mount);assert.equal(f.invoke(),'fallback','new attempt current on its own but different from original mount');}
 }finally{if(previous===undefined)delete globalThis.ImageData;else globalThis.ImageData=previous;}
});