import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,captureNativeOwnedOrdinaryLineMemberships,nativeOwnedOrdinaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner} from '../src/native-item-ownership.mjs';
import {captureOrdinaryDraftNativeOwner,readOrdinaryDraftNativeOwner} from '../src/ordinary-native-draft-owner.mjs';
test('actual current ordinary native draft owner requires current real extracted source and committed Chinese, no approval or Save',async()=>{
 const pdf=await PDFDocument.create(),page=pdf.addPage([600,800]),font=await pdf.embedFont(StandardFonts.Helvetica);
 page.drawText('Verify that the cover is',{x:54,y:720,font,size:12});
 page.drawText('closed before operating the tool.',{x:54,y:705,font,size:12});
 const bytes=await pdf.save(),fileDigest=createHash('sha256').update(bytes).digest('hex'),task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false});
 try{
  const original=await task.promise,pg=await original.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS});
  const u=section.units.find(q=>q.boxes.length>=2);assert.ok(u);const ordinal=section.units.indexOf(u);
  assert.equal(u.orig,'Verify that the cover is closed before operating the tool.');
  const sections=[section],doc={sections,fileDigest,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,fileDigest)};
  const body={lines:section.units.map(q=>q.orig),result:section.units.map(q=>q.orig),unresolved:section.units.map(()=>false)},terms=new Map();
  const context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:view.rotation,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(q=>q.text),maintenanceContext:true,documentDigest:fileDigest});
  const target='操作設備前，確認外蓋已關閉。';u.tr=target;body.result[ordinal]=target;let live=true;
  const args={doc,section,body,ordinal,terms,context,current:()=>live},read={doc,section,ordinal,target,terms,context};
  const roster=captureNativeOwnedOrdinaryLineMemberships(doc,1,section.units.map((_,i)=>i));assert.ok(roster?.get(ordinal));const direct=nativeOwnedOrdinaryLineIndicesForDocument(doc,1,ordinal);assert.equal(roster.get(ordinal).anchorSHA,direct.anchorSHA);assert.deepEqual(readNativeOwnedMultilineLineIndicesAndOwner(roster.get(ordinal),{doc,page:1,ordinal}).owner,readNativeOwnedMultilineLineIndicesAndOwner(direct,{doc,page:1,ordinal}).owner);assert.equal(captureOrdinaryDraftNativeOwner({...args,membership:{...roster.get(ordinal)}}),null);
  const owner=captureOrdinaryDraftNativeOwner({...args,membership:roster.get(ordinal)});assert.ok(owner);
  const proof=readOrdinaryDraftNativeOwner(owner,read);assert.ok(proof);assert.equal(proof.membership.lines.length,2);
  assert.equal(proof.previewOnly,true);assert.equal(proof.paintAuthority,false);assert.equal(proof.semanticApproved,false);assert.equal(proof.saveVerified,false);
  assert.equal(readOrdinaryDraftNativeOwner({...owner},read),null);assert.equal(readOrdinaryDraftNativeOwner(owner,{...read,doc:{...doc}}),null);
  assert.equal(readOrdinaryDraftNativeOwner(owner,{...read,target:'不同翻譯'}),null);
  body.result[ordinal]='不同翻譯';assert.equal(readOrdinaryDraftNativeOwner(owner,read),null);body.result[ordinal]=target;assert.equal(readOrdinaryDraftNativeOwner(owner,read),null);
  const second=captureOrdinaryDraftNativeOwner(args);assert.ok(second);const item=raw.items.find(x=>x.str.includes('Verify'));const old=item.transform[4];item.transform[4]++;assert.equal(readOrdinaryDraftNativeOwner(second,read),null);item.transform[4]=old;assert.equal(readOrdinaryDraftNativeOwner(second,read),null);
  body.unresolved[ordinal]=true;assert.equal(captureOrdinaryDraftNativeOwner(args),null);body.unresolved[ordinal]=false;
  // Ordinary BODY deliberately omits the compact unresolved array when
  // every row resolves (including intentional literal retention).
  const complete={lines:body.lines.slice(),result:body.result.slice()},completeArgs={...args,body:complete};
  const compact=captureOrdinaryDraftNativeOwner(completeArgs);assert.ok(compact,'a fully resolved authentic body keeps ordinary ownership');
  assert.ok(readOrdinaryDraftNativeOwner(compact,read));
  complete.unresolved=complete.lines.map(()=>false);assert.equal(readOrdinaryDraftNativeOwner(compact,read),null);delete complete.unresolved;assert.equal(readOrdinaryDraftNativeOwner(compact,read),null,'observed unresolved representation change sticks');
  for(const malformed of [undefined,null,false,[],[true]])assert.equal(captureOrdinaryDraftNativeOwner({...completeArgs,body:{...complete,unresolved:malformed}}),null);
  const inherited=Object.assign(Object.create({unresolved:[false]}),complete);
  assert.equal(captureOrdinaryDraftNativeOwner({...completeArgs,body:inherited}),null);
  u.tr='確認外蓋已關閉。';body.result[ordinal]=u.tr;assert.equal(captureOrdinaryDraftNativeOwner(args),null,'missing operating-before condition must remain held');
 }finally{await task.destroy();}
});
test('actual app cover accepts ordinary owner without prior catalogue or arbitrary four-owner cap',async()=>{
 const {readFile}=await import('node:fs/promises'),s=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=s.indexOf('function prepareOrdinaryAdaptivePreviewCover('),end=s.indexOf('function prepareReviewedDamagedExportCover',start),slice=s.slice(start,end);
 assert.match(slice,/capture=u\.boxes\.length===1\?captureOrdinarySingleLineDraftNativeOwner:captureOrdinaryDraftNativeOwner,token=capture\(\{doc,section,body,ordinal,terms,context:ownerContext,current:/u);
 assert.match(slice,/ordinaryDraftOwner\?!!readOrdinaryDraftNativeOwner/u);assert.doesNotMatch(slice,/rows\.length\s*>\s*4/u);
});
test('actual ordinary cover correction gate accepts agreeing current target, holds competing or unidentified correction',async()=>{
 const {readFile}=await import('node:fs/promises'),{findScopedCorrection,isReviewedCorrection}=await import('../src/translation-memory.mjs'),s=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=s.indexOf('const draftBlocked=u=>{'),end=s.indexOf('const draftCurrent=',start);assert.ok(start>=0&&end>start);
 const draftScope='fab:amat-endura-degas',draftExactScope='fab:document-'+'a'.repeat(64),u={text:'Clean the cover.',tr:'清潔外蓋。'},j={docConsumables:null},terms=new Map();
 const resolve=(corrections,override=false,conflict=false)=>new Function('corrections','draftScope','draftExactScope','j','terms','sourceConflictFor','reviewedMemoryOverride','findScopedCorrection','isReviewedCorrection',s.slice(start,end)+'return draftBlocked;')(corrections,draftScope,draftExactScope,j,terms,()=>conflict,()=>override,findScopedCorrection,isReviewedCorrection)(u);
 const agreeing={scope:draftScope,source:u.text,translation:u.tr};
 assert.equal(resolve([agreeing],true),false);assert.equal(resolve([{...agreeing,translation:'擦拭外蓋。'}],true),true);assert.equal(resolve([],true),true);assert.equal(resolve([agreeing],true,true),true);assert.equal(resolve([]),false);
});

test('actual current single native line draft has distinct private admission, no semantic or paint authority',async()=>{
 const {captureOrdinarySingleLineDraftNativeOwner}=await import('../src/ordinary-native-draft-owner.mjs');
 assert.equal(typeof captureOrdinarySingleLineDraftNativeOwner,'function','single native line owner has independent entry');
 const pdf=await PDFDocument.create(),page=pdf.addPage([600,800]),font=await pdf.embedFont(StandardFonts.Helvetica);
 page.drawText('Inspect the cover.',{x:54,y:720,font,size:12});
 const bytes=await pdf.save(),fileDigest=createHash('sha256').update(bytes).digest('hex'),task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false});
 try{
  const original=await task.promise,pg=await original.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS}),u=section.units.find(q=>q.orig==='Inspect the cover.');
  assert.ok(u&&u.boxes.length===1);const ordinal=section.units.indexOf(u),sections=[section],doc={sections,fileDigest,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,fileDigest)};
  const target='檢查外蓋。',body={lines:section.units.map(q=>q.orig),result:section.units.map(q=>q.orig),unresolved:section.units.map(()=>false)},terms=new Map();
  const context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:view.rotation,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(q=>q.text),maintenanceContext:true,documentDigest:fileDigest});
  let live=true;u.tr=target;body.result[ordinal]=target;
  const args={doc,section,body,ordinal,terms,context,current:()=>live},read={doc,section,ordinal,target,terms,context};
  assert.equal(captureOrdinaryDraftNativeOwner(args),null,'existing multiline entry still rejects one line');
  const capture=()=>captureOrdinarySingleLineDraftNativeOwner(args),owner=capture();assert.ok(owner);
  const proof=readOrdinaryDraftNativeOwner(owner,read);assert.ok(proof?.singleNativeLine===true&&proof.membership.lines.length===1&&proof.previewOnly===true&&proof.paintAuthority===false&&proof.semanticApproved===false&&proof.saveVerified===false);
  assert.equal(readOrdinaryDraftNativeOwner({...owner},read),null);assert.equal(readOrdinaryDraftNativeOwner(owner,{...read,doc:{...doc}}),null);assert.equal(readOrdinaryDraftNativeOwner(owner,{...read,target:'不同翻譯'}),null);
  body.result[ordinal]='不同翻譯';assert.equal(readOrdinaryDraftNativeOwner(owner,read),null);body.result[ordinal]=target;assert.equal(readOrdinaryDraftNativeOwner(owner,read),null,'restored target cannot revive spent lease');
  const next=capture();assert.ok(next);const item=raw.items.find(q=>q.str==='Inspect the cover.'),x=item.transform[4];item.transform[4]++;assert.equal(readOrdinaryDraftNativeOwner(next,read),null);item.transform[4]=x;assert.equal(readOrdinaryDraftNativeOwner(next,read),null);
  const fresh=capture();assert.ok(fresh);live=false;assert.equal(readOrdinaryDraftNativeOwner(fresh,read),null);live=true;assert.equal(readOrdinaryDraftNativeOwner(fresh,read),null);
  body.unresolved[ordinal]=true;assert.equal(capture(),null);body.unresolved[ordinal]=false;u.boxes[0].noOverlay=true;assert.equal(capture(),null);
 }finally{await task.destroy();}
});

test('ordinary operation uses selected owner but terminal retains all independent owner checks and sticky structure',async()=>{
 const {bindOrdinaryAdaptiveCoverOperation,readOrdinaryAdaptiveCoverOperation}=await import('../src/ordinary-native-draft-owner.mjs');
 const a=Object.freeze({ordinal:1}),b=Object.freeze({ordinal:2}),rows=Object.freeze([a,b]);let structural=true,foreign=true,reads=[];
 const check=r=>(reads.push(r.ordinal),r===a||foreign);
 const cover=Object.freeze({rows,current:()=>rows.every(check)});
 assert.equal(bindOrdinaryAdaptiveCoverOperation(cover,{structureCurrent:()=>structural,rowCurrent:check}),cover);
 const op=readOrdinaryAdaptiveCoverOperation(cover);assert.ok(op);assert.equal(readOrdinaryAdaptiveCoverOperation({...cover}),null);
 assert.equal(op.selected(a),true);assert.deepEqual(reads,[1]);assert.equal(op.selected({...a}),false);
 foreign=false;assert.equal(op.selected(a),true);assert.equal(op.terminal(),false);assert.deepEqual(reads,[1,1,1,2]);
 structural=false;assert.equal(op.current(),false);structural=true;assert.equal(op.current(),false);assert.equal(op.terminal(),false);
});
