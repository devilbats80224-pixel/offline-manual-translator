import test from 'node:test';import assert from 'node:assert/strict';
import {beginProtectedOwnerPdf,attemptProtectedOwnerPdf,stageProtectedOwnerPdfCommit,protectedOwnerPdfCommitState} from '../src/pdf-native-scoped-layout.mjs';
const views=[1,1.5].map(scale=>({convertToViewportPoint:(x,y)=>[x*scale,-y*scale]}));
const tx=(current=()=>true)=>beginProtectedOwnerPdf({protectedScopes:[[20,20,30,30]],viewports:views,current});
test('private genuine PDF owner command runs only through committed finish, never copied or rewound owner',async()=>{
 let calls=0;const good=tx(),fake={add(_b,fn){fn();}};
 assert.equal(protectedOwnerPdfCommitState(fake),null);assert.equal(stageProtectedOwnerPdfCommit(fake,[1,1,2,2],()=>calls++),false);assert.equal(calls,0);
 assert.equal(stageProtectedOwnerPdfCommit({...good},[1,1,2,2],()=>calls++),false);
 assert.equal(protectedOwnerPdfCommitState(good),'pending');assert.equal(stageProtectedOwnerPdfCommit(good,[1,1,2,2],()=>calls++),true);assert.equal(calls,0);
 const arrays=[[],[],[]];assert.equal(await attemptProtectedOwnerPdf({transaction:good,arrays,paint:()=>{assert.equal(stageProtectedOwnerPdfCommit(good,[3,3,4,4],()=>calls+=100),true);return false;}}),false);
 assert.equal(good.finish(),'committed');assert.equal(protectedOwnerPdfCommitState(good),'committed');assert.equal(calls,1);
 assert.equal(stageProtectedOwnerPdfCommit(good,[1,1,2,2],()=>calls++),false);assert.equal(good.finish(),'invalid');assert.equal(protectedOwnerPdfCommitState(good),'invalid');
 const held=tx();assert.equal(stageProtectedOwnerPdfCommit(held,[20,20,22,22],()=>calls+=10),true);assert.equal(held.finish(),'held');assert.equal(protectedOwnerPdfCommitState(held),'held');assert.equal(calls,1);
 let active=true;const completed=tx(()=>active);assert.equal(completed.finish(),'committed');assert.equal(protectedOwnerPdfCommitState(completed),'committed');active=false;assert.equal(protectedOwnerPdfCommitState(completed),null);active=true;assert.equal(protectedOwnerPdfCommitState(completed),null);const stale=tx(()=>active);assert.equal(stageProtectedOwnerPdfCommit(stale,[1,1,2,2],()=>calls+=10),true);active=false;assert.equal(stale.finish(),'stale');assert.equal(calls,1);
 const replaced=tx();replaced.add=fake.add;assert.equal(stageProtectedOwnerPdfCommit(replaced,[1,1,2,2],()=>calls+=10),false);assert.equal(protectedOwnerPdfCommitState(replaced),null);assert.equal(calls,1);
});

import {PDFDocument,PDFName} from 'pdf-lib';
import {makeInventedGenericTargetTileFixture} from './native-generic-target-tile-fixture.mjs';
import {readReviewedGenericNativeTargetTile} from '../src/native-generic-target-tile.mjs';
import {createReviewedGenericCommitCollector,readReviewedGenericCommittedFullOwnerPages,composeReviewedGenericCommittedFullOwnerPages} from '../src/native-generic-commit-collector.mjs';
import {readOwnedGenericPagePaint} from '../src/native-generic-page-paint.mjs';
import {proveNativeLogicalRoleCarrierPreservation,proveNativeMultiPageCarrierPreservation} from '../src/native-original-resource-preservation.mjs';
import {noteRenderUnitChange} from '../src/render-unit-revision.mjs';
const load=b=>PDFDocument.load(b.slice(),{updateMetadata:false,throwOnInvalidObject:true});
const scope=p=>readReviewedGenericNativeTargetTile(p.tileToken).scope.slice();
const ownerTx=(p,held=false,current=()=>true)=>beginProtectedOwnerPdf({protectedScopes:[held?scope(p):[140,85,150,95]],viewports:views,current});
const boundTx=(c,p,held=false,current=()=>true,protectedScopes=[held?scope(p):[140,85,150,95]])=>c.beginOwner({pageToken:p.pageToken,ordinal:0,protectedScopes,viewports:[1,1.5].map(scale=>p.args.originalPage.getViewport({scale})),current});
const expected=(...pages)=>pages.map(p=>({page:p.page,scopes:[scope(p)]}));
const collector=(f,doc,current=()=>true)=>createReviewedGenericCommitCollector({doc,sourceSha:f.sourceSha,candidate:f.source,candidateSha:f.sourceSha,current});
test('actual current owner commit defers PNG and preserves complete graph, unlike prior normalized multi-page stamp',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
  const [p1,p2,p3]=f.pages,old=await load(f.source);
  // Real previous deferred paint commands: successful owners call drawImage;
  // rejected owner must not contribute an operator.
  for(const p of [p1,p2]){const t=readReviewedGenericNativeTargetTile(p.tileToken),image=await old.embedPng(t.readPng()),o=ownerTx(p);o.add(t.scope,()=>old.getPage(p.page-1).drawImage(image,{x:t.bounds[0],y:t.bounds[1],width:t.bounds[2]-t.bounds[0],height:t.bounds[3]-t.bounds[1]}));assert.equal(o.finish(),'committed');}
  const prior=await old.save();let reason;
  assert.equal(await proveNativeLogicalRoleCarrierPreservation({clean:f.source,cleanSha:f.sourceSha,candidate:prior,selectedPage:1,current:()=>true,onRefusal:r=>reason=r}),null);
  assert.equal(reason,'object-inventory');
  const doc=await load(f.source),c=collector(f,doc),a=boundTx(c,p1),b=boundTx(c,p2),held=boundTx(c,p3,true);assert.ok(c);
  const refs=doc.context.enumerateIndirectObjects().length;
  assert.ok(c.stage(a,p1.pageToken,p1.tileToken));assert.ok(c.stage(b,p2.pageToken,p2.tileToken));assert.ok(c.stage(held,p3.pageToken,p3.tileToken));
  assert.equal(doc.context.enumerateIndirectObjects().length,refs);assert.equal(a.finish(),'committed');assert.equal(b.finish(),'committed');assert.equal(held.finish(),'held');
  assert.equal(doc.context.enumerateIndirectObjects().length,refs,'actual completed owners still not embedded');
  const seal=await c.finalize(expected(p1,p2));assert.ok(seal,'actual committed tiles only');const r=readOwnedGenericPagePaint(seal);assert.ok(r);
  assert.deepEqual(r.pages.map(p=>p.page),[1,2]);assert.ok(r.pages.every(p=>p.operations.length===1));
  const reopened=await load(r.readOutput()),before=await load(f.source);assert.equal(String(reopened.getPage(2).node),String(before.getPage(2).node));
  assert.ok(await proveNativeMultiPageCarrierPreservation({clean:f.source,cleanSha:f.sourceSha,candidate:r.readOutput(),selectedPages:[1,2],current:()=>true}));
  assert.equal(reopened.context.enumerateIndirectObjects().filter(([,v])=>v.dict?.get(PDFName.of('Subtype'))===PDFName.of('Image')).length,before.context.enumerateIndirectObjects().filter(([,v])=>v.dict?.get(PDFName.of('Subtype'))===PDFName.of('Image')).length+2);
  assert.equal(await c.finalize(expected(p1,p2)),null);assert.equal(readOwnedGenericPagePaint(seal).outputSHA,r.outputSHA);
  noteRenderUnitChange(p1.unit);p1.unit.put('其他');assert.equal(readOwnedGenericPagePaint(seal),null);p1.unit.put('測試');assert.equal(readOwnedGenericPagePaint(seal),null);
 }finally{await f.close();}
});
test('genuine rewind, only committed ledger, foreign and stale owner/unsupported all fail closed',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
  const [p1,p2,p3]=f.pages;
  const doc=await load(f.source),c=collector(f,doc),a=boundTx(c,p1),b=boundTx(c,p2),arrays=[[],[],[]];assert.ok(c.stage(a,p1.pageToken,p1.tileToken));
  assert.equal(await attemptProtectedOwnerPdf({transaction:b,arrays,paint:()=>{assert.ok(c.stage(b,p2.pageToken,p2.tileToken));return false;}}),false);
  assert.equal(a.finish(),'committed');assert.equal(b.finish(),'committed');const seal=await c.finalize(expected(p1));assert.ok(seal);assert.deepEqual(readOwnedGenericPagePaint(seal).pages.map(p=>p.page),[1]);
  // Other cases use only independent not-yet-admitted tokens; false output
  // must be decided by the collector, not fabricated physical success.
  for(const mode of ['pending','foreign','unsupported','duplicate','missing','stale']){
   const d=await load(f.source);let current=true;const q=collector(f,d,()=>current),o=boundTx(q,p3);
   if(mode==='foreign'){assert.equal(q.stage(o,p2.pageToken,p3.tileToken),false);assert.equal(o.finish(),'stale');}
   else {assert.ok(q.stage(o,p3.pageToken,p3.tileToken));if(mode==='duplicate')assert.equal(q.stage(o,p3.pageToken,p3.tileToken),false);if(mode!=='pending')assert.equal(o.finish(),mode==='duplicate'?'stale':'committed');}
   if(mode==='unsupported')assert.equal(q.holdUnsupported(),false);
   if(mode==='stale')current=false;
   assert.equal(await q.finalize(mode==='missing'?expected(p2):expected(p3)),null,mode);
  }
 }finally{await f.close();}
});

test('genuine wrong-page, unrelated ordinary transaction, held replacement and scope ABA cannot rebind native target',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
  const [p1,p2]=f.pages;
  for(const wrong of ['other-page','ordinary','held-replacement','scope-ABA']){
   const d=await load(f.source),c=collector(f,d);
   const rightful=boundTx(c,p2,true);assert.ok(rightful);
   const foreign=wrong==='other-page'?boundTx(c,p1):ownerTx(p1);
   if(wrong==='scope-ABA'){
    // Independent collector to exercise the exact captured protected scope.
    const q=collector(f,await load(f.source)),scopes=[[140,85,150,95]],o=boundTx(q,p2,false,()=>true,scopes);
    assert.ok(q.stage(o,p2.pageToken,p2.tileToken));scopes[0][0]=139;
    assert.equal(protectedOwnerPdfCommitState(o),null);scopes[0][0]=140;
    assert.equal(protectedOwnerPdfCommitState(o),null);assert.equal(o.finish(),'stale');assert.equal(await q.finalize(expected(p2)),null);continue;
   }
   if(wrong==='held-replacement'){
    assert.ok(c.stage(rightful,p2.pageToken,p2.tileToken));assert.equal(rightful.finish(),'held');assert.equal(boundTx(c,p2),null);
   }else{
    assert.equal(c.stage(foreign,p2.pageToken,p2.tileToken),false,'old collector accepted genuine unrelated owner');
   }
   assert.equal(await c.finalize(expected(p2)),null);
  }
 }finally{await f.close();}
});

import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
const fullArgs=f=>({source:f.source,open,OPS,createCanvas});
test('actual two-phase multi-page full source omission routes committed target once on exact page-local clean',async()=>{
 const f=await makeInventedGenericTargetTileFixture();try{
  const [p1,p2,p3]=f.pages,doc=await load(f.source),c=collector(f,doc),a=boundTx(c,p1),b=boundTx(c,p2),held=boundTx(c,p3,true),want=expected(p1,p2),refs=doc.context.enumerateIndirectObjects().length;
  for(const [o,p] of [[a,p1],[b,p2],[held,p3]])assert.ok(c.stage(o,p.pageToken,p.tileToken));
  assert.equal(a.finish(),'committed');assert.equal(b.finish(),'committed');assert.equal(held.finish(),'held');
  const batch=await c.finalizeFullOwnerPages(want,fullArgs(f));assert.ok(batch);assert.ok(Object.isFrozen(batch));assert.deepEqual(Reflect.ownKeys(batch),[]);
  const observed=readReviewedGenericCommittedFullOwnerPages(batch),views=observed.proofs;assert.deepEqual(observed.pages,[1,2]);assert.deepEqual(views.map(v=>v.page),[1,2]);assert.equal("parts" in observed,false);
  assert.ok(views.every(v=>v.sourceSHA===f.sourceSha&&v.cleanSHA!==f.sourceSha&&v.finalSHA!==v.cleanSHA&&v.paintAuthority===false&&v.proofs.map(p=>p.scale).join(',')==='1,1.8,2.7,4,5'));
  assert.ok(views.every(v=>v.proofs.some(p=>p.removedExteriorPixels>0)));
  assert.equal(doc.context.enumerateIndirectObjects().length,refs,'no PNG ever embedded on worker candidate in full-source lane');
  assert.equal(await c.finalize(want),null,'structural replay after full path held');
  assert.equal(await c.finalizeFullOwnerPages(want,fullArgs(f)),null,'page target tokens cannot be rebound');
  assert.equal(readReviewedGenericCommittedFullOwnerPages({...batch}),null);
  assert.equal(await composeReviewedGenericCommittedFullOwnerPages({batch:{...batch},host:{},...fullArgs(f),current:()=>true}),null);
  assert.equal(await composeReviewedGenericCommittedFullOwnerPages({batch,host:{},...fullArgs(f),source:f.source.slice(),current:()=>true}),null);
  assert.ok(observed.current());
  noteRenderUnitChange(p2.unit);p2.unit.put('其他');assert.equal(readReviewedGenericCommittedFullOwnerPages(batch),null);p2.unit.put('測試');assert.equal(readReviewedGenericCommittedFullOwnerPages(batch),null);
 }finally{await f.close();}
});
test('full source lane never trusts caller clean, wrong ledger, later mutation or reused structural target',async()=>{
 for(const mode of ['foreign-bytes','missing-page','wrong-source-during-open','ledger-drift','prior-structural','later-page-held']){
  const f=await makeInventedGenericTargetTileFixture();try{
   const [p1,p2]=f.pages,doc=await load(f.source),c=collector(f,doc),a=boundTx(c,p1),b=boundTx(c,p2),want=expected(p1,p2);
   for(const [o,p] of [[a,p1],[b,p2]])assert.ok(c.stage(o,p.pageToken,p.tileToken));
   assert.equal(a.finish(),'committed');assert.equal(b.finish(),'committed');
   let count=0;
   const args=fullArgs(f);
   if(mode==='prior-structural'){assert.ok(await c.finalize(want));}
   if(mode==='foreign-bytes'){args.source=f.source.slice();args.source[0]^=1;}
   if(mode==='ledger-drift'||mode==='wrong-source-during-open'||mode==='later-page-held'){
    args.open=(data,extra)=>{count++;if(count===1&&mode==='wrong-source-during-open')args.source[0]^=1;if(count===1&&mode==='ledger-drift')want[1].scopes[0][0]--;if(count===24&&mode==='later-page-held'){noteRenderUnitChange(p2.unit);p2.unit.put('其他');}return open(data,extra);};
   }
   const result=await c.finalizeFullOwnerPages(mode==='missing-page'?expected(p1):want,args);assert.equal(result,null,mode);
   assert.equal(await c.finalizeFullOwnerPages(want,fullArgs(f)),null,mode+' cannot replay');
   if(mode==='later-page-held')assert.ok(count>=24,'second-page or late first-page drift exercised');
  }finally{await f.close();}
 }
});
