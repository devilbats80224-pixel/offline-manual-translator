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
  const start=raw.indexOf('    if(!frame&&!bodyOnly&&retain&&retainNativeBodyOnlyFrameOnRefusal'),end=raw.indexOf('    const cs=pendingCanvases=frame?.canvases??settledFallback?.canvases??allocate();',start);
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
test('ordinary visual draft Save snapshots the genuine mounted preview-only graphic, no native re-export or mutable alias',async()=>{
 const prior=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const {prepareGraphicDraftPreview,bindGraphicDraftPreview,readGraphicDraftPreview}=await import('../src/graphic-draft-preview.mjs');
  async function fixture({fake=false,noReading=false,noLayout=false,base=true}={}){
   let exportCalls=0,active=true;
   const entry={kind:'label',confidence:95,text:'TEST LABEL',rect:{x:55,y:55,w:180,h:38},box:[55,H-93,235,H-55],figure:[30,H-110,260,H-40]},notes={lines:[entry.text],result:['清潔標籤'],unresolved:[false],labelBoxes:[]};
   const label=prepareGraphicDraftPreview({entry,draft:{text:notes.result[0]},labels:[entry],ordinal:0,maintenance:true,current:()=>active});assert.ok(label);
   if(!noReading)assert.ok(bindGraphicDraftPreview(notes,[label]));
   const section={p:1,units:[],view:{rotation:0,viewBox:[0,0,W,H]}},doc={fileDigest:'a'.repeat(64),sections:[section],renderComparison(){},async export(images,_rep,p,canvases){
    exportCalls++;assert.equal(p,1);assert.equal(images[0],notes);
    const [before,after]=canvases;before.getContext('2d').drawImage(create(),0,0);after.getContext('2d').drawImage(before,0,0);
    const mask=proveOwnedTightGraphicMask({pixels:crop(before),width:regionWidth,height:regionHeight,frame:[0,0,regionWidth,regionHeight],source:[25,15,205,53],words:[[25,15,205,53]]});assert.ok(mask);
    const composed=composeOwnedTightGraphicTarget({host:mask,translation:notes.result[0],createCanvas,current:()=>active});assert.ok(composed);
    const tx=commit(after,composed.pixels,()=>active),owner=vectors.captureNativeVectorPriorOwner({before,after,region:rect,composition:composed,transaction:tx,current:()=>active});assert.ok(owner);
    const reading=readGraphicDraftPreview(notes)?.rows[0],result={direct:true,blob:null,layout:[{page:1,state:'ocr-image-text-replaced',source:notes.lines[0],translation:notes.result[0],sourceBox:reading?.box??label.box,anchor:reading?.figure??label.figure,previewDraft:!noLayout,tightMask:true,sourceMaskPixels:mask.count,sourceMaskMode:'tight',semanticApproved:false,saveVerified:false}],overflow:[],nativeRegion:{width:W,height:H,rows:[],placements:[]}};
    assert.equal(vectors.bindNativeGraphicDisplayFrame(result,{before,after,owners:[fake?{}:owner]}),!fake);return result;
   }};
   const j={doc,sections:[{lines:[],result:[],unresolved:[]}],imageSections:[notes],repairs:[],glossary:'known'};
   const createPair=()=>Array.from({length:2},()=>{const c=createCanvas(W,H);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;});
   const first=await scope.getPdfDirectPreview(j,1,createPair,{nativeScopedPreview:true,nativeBasePreviewOnly:base,uiCurrent:()=>true});
   const [before,after]=first.canvases;for(const c of first.canvases)bindCommittedRenderFrame(c,first.generation);
   assert.equal(scope.noteMountedNativeGraphicFrame(j,1,first,before,after,{epoch:2,surface:'normal',current:()=>true}),!fake);
   let selected=true;const args={job:j,page:1,before,after,epoch:2,surface:'normal',current:()=>selected,figureRevision:()=>['known']};
   return {j,args,first,notes,before,after,exportCalls:()=>exportCalls,stop:()=>{selected=false;},stale:()=>{active=false;}};
  }
  // The existing native Save is not dispatched at all. The image comes
  // from the actual protected mounted preview; even its base-only route
  // is sufficient for a visual (not native) draft.
  for(const base of [true,false]){
   const f=await fixture({base}),lease=scope.reservePdfPreviewForSave(f.j,{current:()=>true},()=>true);assert.ok(lease);
   try{
    assert.equal(await scope.captureMountedGraphicVisualDraftForSave({...f.args,reservation:lease}),null,'undrained lease cannot read frame');
    assert.ok(await lease.ready());const captured=await scope.captureMountedGraphicVisualDraftForSave({...f.args,reservation:lease});
    assert.ok(captured?.current());assert.equal(captured.reusedCurrentPreview,true);assert.equal(captured.saveVerified,false);assert.equal(captured.sourceOnly,true);assert.equal(captured.rows.length,0);
    assert.equal(captured.layout[0].translation,'清潔標籤');assert.equal(captured.layout[0].previewOnly,undefined);
    const actual=f.after.toBuffer('image/png');assert.deepEqual(Buffer.from(captured.png),actual);assert.equal(f.exportCalls(),1);
    f.before.width=f.before.height=f.after.width=f.after.height=1;assert.equal(captured.current(),true,'later canvas disposal cannot alter the sealed current visual draft');
    f.notes.result[0]='新譯文';assert.equal(captured.current(),false);f.notes.result[0]='清潔標籤';assert.equal(captured.current(),false);
   }finally{lease.release();}
  }
  for(const [opts,mutate] of [
   [{fake:true},()=>({})],[{noReading:true},()=>({})],[{noLayout:true},()=>({})],[{},()=>({epoch:3})],
   [{},()=>({surface:'mobile'})],[{},f=>({after:clone(f.after)})],[{},f=>{f.first.pdf.layout[0].translation='其他';return {};}],
   [{},f=>{f.notes.result[0]='新譯文';return {};}],[{},f=>{f.after.getContext('2d').fillRect(0,0,1,1);return {};}],
   [{},f=>{f.stop();return {};}],[{},f=>{f.stale();return {}; }]
  ]){
   const f=await fixture(opts),lease=scope.reservePdfPreviewForSave(f.j,{current:()=>true},()=>true);assert.ok(lease);assert.ok(await lease.ready());
   try{assert.equal(await scope.captureMountedGraphicVisualDraftForSave({...f.args,...mutate(f),reservation:lease}),null);assert.equal(f.exportCalls(),1);}finally{lease.release();}
  }
 }finally{if(prior===undefined)delete globalThis.ImageData;else globalThis.ImageData=prior;}
});
