import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import * as vectors from '../src/native-vector-optical-protection.mjs';
import {proveOwnedTightGraphicMask,composeOwnedTightGraphicTarget} from '../src/ocr-flat-label-layout.mjs';
import {createPreviewSourcePlaneCache} from '../src/native-preview-source-plane-cache.mjs';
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
test('one actual prior graphic composition reused only after exact current source and fresh owner transaction',async()=>{
 const previous=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const before=create(),after=clone(before),nextBefore=clone(before),nextAfter=clone(before),document={},pageObject={pageNumber:1},section={p:1},notes={},edition='a'.repeat(64),key='invented source target owner and protected geometry';let oldCurrent=true,nowCurrent=true,expensive=0;
  const old={document,pageObject,section,notes,glossary:'exact glossary 1',edition,page:1,before,after,viewport,current:()=>oldCurrent};
  const next={...old,before:nextBefore,after:nextAfter,current:()=>nowCurrent};
  const high=crop(before),fresh=(c,guard)=>{expensive++;const mask=proveOwnedTightGraphicMask({pixels:crop(c),width:regionWidth,height:regionHeight,frame:[0,0,regionWidth,regionHeight],source:[25,15,205,53],words:[[25,15,205,53]]});assert.ok(mask);const composed=composeOwnedTightGraphicTarget({host:mask,translation:'清潔標籤',createCanvas,current:guard});assert.ok(composed);return {mask,composed};};
  const first=fresh(before,old.current),tx=commit(after,first.composed.pixels,old.current),token=vectors.captureNativeVectorPriorOwner({before,after,region:rect,composition:first.composed,transaction:tx,current:old.current});assert.ok(token);
  const started=performance.now(),planes=createPreviewSourcePlaneCache(),white=clone(before);assert.equal((await planes.remember(old,[{kind:'white',canvas:white,viewport}])).size,1);old.plane=planes.graphicBaseLease?.();const reuse=vectors.createNativeGraphicOwnerReuse?.();
  const entry={token,key,high,count:first.mask.count,mode:first.mask.mode==='varied'?'varied':'tight',size:first.composed.size,current:old.current};
  const saved=reuse?.remember(old,[entry]);if(reuse)assert.equal(saved,true);
  oldCurrent=false;const sourceReuse=await planes.take(next);assert.ok(sourceReuse);assert.equal(await sourceReuse.read('white',viewport),white);next.plane=sourceReuse.graphicLease?.();
  const taken=reuse?.take(next),candidate=taken?.read({key,region:rect,high:crop(nextBefore),current:next.current,after:nextAfter});
  const second=candidate?null:fresh(nextBefore,next.current);
  const target=candidate?.target??second.composed.pixels,tx2=commit(nextAfter,target,next.current);
  if(candidate){
    // Execute the actual layout durable/rebind branch, not a replacement
    // callback: on reuse there is deliberately no new host mask object.
    const src=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),begin=src.indexOf('const durable=()=>{try{return validSource=validSource&&sourceCanvas===directCanvases[0]'),end=src.indexOf('if(reused&&!priorVectorOwner)',begin);
    assert.ok(begin>=0&&end>begin);
    const actual=new Function('sourceCanvas','directCanvases','host','hostPlane','draftCurrent','reused','ownerTarget','region','composed','tx','captureNativeVectorPriorOwner','procedureGuards','reject','let validSource=true;'+src.slice(begin,end)+'return {durable,priorVectorOwner};');
    const hostPlane={current:()=>nowCurrent},guard=[];
    const result=actual(nextBefore,[nextBefore,nextAfter],null,hostPlane,next.current,candidate,nextAfter.getContext('2d'),rect,null,tx2,vectors.captureNativeVectorPriorOwner,guard,()=>null);
    assert.ok(result?.priorVectorOwner,'actual layout reuse must bind a current new graphic owner even without a freshly computed host mask');assert.equal(result.durable(),true);assert.equal(candidate.verify(),true);assert.deepEqual(guard,[]);
    const freshGuard=[];const freshBranch=()=>actual(before,[before,after],{current:()=>oldCurrent},{current:()=>oldCurrent},()=>true,null,after.getContext('2d'),rect,first.composed,tx,vectors.captureNativeVectorPriorOwner,freshGuard,()=>null);
    oldCurrent=true;assert.ok(freshBranch()?.priorVectorOwner,'actual fresh branch still binds genuine composition and committed crop');assert.deepEqual(freshGuard,[]);
    oldCurrent=false;assert.equal(freshBranch(),null);assert.equal(freshGuard.length,1,'actual fallback held when prior owner is stale');
   }
  console.log(JSON.stringify({actualSecondOwnerMs:Math.round((performance.now()-started)*1000)/1000,expensive}));assert.equal(expensive,1,'second actual graphic mask and target composition must not repeat');
  assert.deepEqual(bytes(nextAfter),bytes(after));assert.notDeepEqual(crop(nextBefore),crop(nextAfter));const oldTarget=crop(nextAfter);nextAfter.getContext('2d').fillRect(40,45,1,1);assert.equal(candidate.verify(),false);nextAfter.getContext('2d').putImageData(new ImageData(oldTarget,regionWidth,regionHeight),rect[0],rect[1]);assert.equal(candidate.verify(),false);assert.equal(taken.read({key,region:rect,high,current:next.current,after:nextAfter}),null);
  taken.close();oldCurrent=true;
  for(const bad of [{...next,glossary:'changed'},{...next,notes:{}},{...next,edition:'b'.repeat(64)}]){assert.equal(reuse.remember(old,[entry]),true);assert.equal(reuse.take(bad),null);}
  assert.equal(reuse.remember(old,[entry]),true);const third=clone(before),t=reuse.take({...next,after:third});assert.ok(t);const modified=high.slice();modified[0]^=1;
  assert.equal(t.read({key,region:rect,high:modified,current:next.current,after:third}),null);assert.equal(t.read({key,region:rect,high,current:next.current,after:third}),null);
  t.close();
  assert.equal(reuse.remember(old,[entry]),true);const fourth=clone(before),u=reuse.take({...next,after:fourth});assert.ok(u);reuse.clear();assert.equal(u.read({key,region:rect,high,current:next.current,after:fourth}),null);
  assert.equal(reuse.remember(old,[{...entry,token:{}}]),false);
  const fifth=clone(before),live5={...next,after:fifth};assert.equal(reuse.remember(old,[entry]),true);const f=reuse.take(live5);assert.ok(f);fifth.getContext('2d').fillRect(40,45,1,1);assert.equal(f.read({key,region:rect,high,current:()=>true,after:fifth}),null);f.close();
  const sixth=clone(before),w=nextBefore,live6={...next,after:sixth};assert.equal(reuse.remember(old,[entry]),true);const h=reuse.take(live6);assert.ok(h);let mutation=true;const guard=()=>{if(mutation){mutation=false;w.getContext('2d').fillRect(5,5,1,1);}return true;};assert.equal(h.read({key,region:rect,high,current:guard,after:sixth}),null);h.close();sourceReuse.close();
 }finally{if(previous===undefined)delete globalThis.ImageData;else globalThis.ImageData=previous;}
});
