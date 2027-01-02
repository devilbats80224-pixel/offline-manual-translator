import {nativeTemperatureRangeSource} from '../src/native-temperature-range-source.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {captureOrdinaryAdaptiveSourceBytes,prepareOrdinaryPrimaryAdaptiveSource} from '../src/native-ordinary-primary-adaptive-source.mjs';

test('ordinary adaptive source byte lease rejects own accessor without dispatch',()=>{
 const source=new Uint8Array(20);let calls=0;
 Object.defineProperty(source,'length',{get(){calls++;return 20;}});
 assert.equal(captureOrdinaryAdaptiveSourceBytes(source),null);assert.equal(calls,0);
});
test('ordinary adaptive source byte lease rejects observed source mutation permanently',()=>{
 const source=new Uint8Array(20).fill(3),lease=captureOrdinaryAdaptiveSourceBytes(source);
 assert.ok(lease?.current());const copy=lease.read();assert.deepEqual(copy,source);
 copy[1]=7;assert.ok(lease.current());assert.equal(lease.read()[1],3);
 source[2]=4;assert.equal(lease.current(),false);source[2]=3;
 assert.equal(lease.current(),false);assert.equal(lease.read(),null);
});
test('ordinary adaptive source byte lease rejects late own aliases without dispatch or ABA',()=>{
 const source=new Uint8Array(new ArrayBuffer(33),1,20).fill(3),lease=captureOrdinaryAdaptiveSourceBytes(source);
 assert.ok(lease?.current());assert.equal(lease.read()[0],3);let calls=0;
 Object.defineProperty(source,'slice',{configurable:true,get(){calls++;return Uint8Array.prototype.slice;}});
 assert.equal(lease.current(),false);delete source.slice;
 assert.equal(lease.current(),false);assert.equal(lease.read(),null);assert.equal(calls,0);
});

test('ordinary adaptive source snapshots before first caller current or document read',async()=>{
 const source=new Uint8Array(20).fill(3);source[0]=4;let currentCalls=0,docReads=0,opens=0;
 const section={p:1,view:{rotation:0}},doc={get sections(){docReads++;return [section];}};
 const result=await prepareOrdinaryPrimaryAdaptiveSource({source,doc,section,ordinal:0,OPS:{},open(){opens++;throw Error('unexpected open');},current(){currentCalls++;source[0]=3;return true;}});
 assert.equal(result,null);assert.equal(currentCalls,1);assert.equal(docReads,0);assert.equal(opens,0);
});

import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument,nativeOwnedMultilineLineIndicesForDocument,nativeOwnedPrimaryLineIndicesForDocument,readNativeOwnedMultilineLineIndices,readNativeOwnedMultilineLineIndicesAndOwner} from '../src/native-item-ownership.mjs';
test('same current private multiline verification supplies exact owner row and membership; raw or geometry drift sticky',()=>{
 const run=(str,y)=>({str,dir:'ltr',transform:[10,0,0,10,12,y],width:str.length*5,height:10,hasEOL:true,fontName:'synthetic-font'});
 const items=[run('Invented source first',80),run('and second line.',65),run('Unrelated row',30)],raw={items},boxes=items.slice(0,2).map(r=>({...nativeLineSourceProjection([r]),noOverlay:false})),other={...nativeLineSourceProjection([items[2]]),noOverlay:false},text=boxes.map(b=>b.text).join(' '),unit={text,orig:text,boxes},section={p:1,view:{width:240,height:120,rotation:0,viewBox:[0,0,240,120],transform:[1,0,0,-1,0,120]},units:[unit,{text:other.text,orig:other.text,boxes:[other]}]},sections=[section],edition='a'.repeat(64),doc={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
 recordNativeItemOwnership(raw,section,new Map([[boxes[0],[0]],[boxes[1],[1]],[other,[2]]]));
 const args={doc,page:1,ordinal:0},make=()=>nativeOwnedMultilineLineIndicesForDocument(doc,1,0),fresh=make();assert.ok(fresh?.current());
 const both=readNativeOwnedMultilineLineIndicesAndOwner(fresh,args);assert.equal(both.receipt,fresh);assert.deepEqual(both.owner,nativeItemOwnershipForDocument(doc,1).rows[0]);assert.equal(readNativeOwnedMultilineLineIndices(fresh,args),fresh);assert.deepEqual(both.owner.indices,[0,1]);assert.ok(Object.isFrozen(both.owner));
 assert.equal(readNativeOwnedMultilineLineIndicesAndOwner({...fresh},args),null);assert.equal(readNativeOwnedMultilineLineIndicesAndOwner(fresh,{...args,ordinal:1}),null);
 const oldFont=items[1].fontName;items[1].fontName='foreign';assert.equal(readNativeOwnedMultilineLineIndicesAndOwner(fresh,args),null);items[1].fontName=oldFont;assert.equal(readNativeOwnedMultilineLineIndicesAndOwner(fresh,args),null);assert.equal(readNativeOwnedMultilineLineIndices(fresh,args),null);
 const next=make();assert.ok(next);const x=boxes[0].x;boxes[0].x+=.25;assert.equal(readNativeOwnedMultilineLineIndicesAndOwner(next,args),null);boxes[0].x=x;assert.equal(next.current(),false);assert.ok(readNativeOwnedMultilineLineIndicesAndOwner(make(),args));
});

import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
test('ordinary primary singleton source owner retains exact private raw membership, never broadens existing multiline API',()=>{
 const run={str:'Named synthetic heading',dir:'ltr',transform:[10,0,0,10,12,80],width:100,height:10,hasEOL:true,fontName:'synthetic-font'},raw={items:[run]},box={...nativeLineSourceProjection([run]),noOverlay:false},unit={text:box.text,orig:box.text,boxes:[box]},section={p:1,view:{width:240,height:120,rotation:0,viewBox:[0,0,240,120],transform:[1,0,0,-1,0,120]},units:[unit]},sections=[section],edition='a'.repeat(64),doc={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
 recordNativeItemOwnership(raw,section,new Map([[box,[0]]]));
 assert.equal(nativeOwnedMultilineLineIndicesForDocument(doc,1,0),null);
 const exact=nativeOwnedPrimaryLineIndicesForDocument(doc,1,0),args={doc,page:1,ordinal:0};assert.ok(exact?.current());assert.deepEqual(readNativeOwnedMultilineLineIndicesAndOwner(exact,args)?.owner.indices,[0]);
 assert.equal(readNativeOwnedMultilineLineIndicesAndOwner({...exact},args),null);assert.equal(readNativeOwnedMultilineLineIndicesAndOwner(exact,{...args,doc:{...doc}}),null);
 run.fontName='foreign';assert.equal(exact.current(),false);run.fontName='synthetic-font';assert.equal(exact.current(),false);
});


import {readFile as readOwnershipSource} from 'node:fs/promises';
import {denseOwnDataArray as ownershipDense} from '../src/source-graphic-inventory.mjs';
import {pdfRaisedUnitExponentText as ownershipExponent} from '../src/pdf-grouping.mjs';
import {readNativeTypedRole as ownershipTypedRole} from '../src/native-typed-role-source.mjs';
test('private selected membership reuses only exact verified preimages, no repeated SHA and sticky mutation',async()=>{
 const code=(await readOwnershipSource(new URL('../src/native-item-ownership.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gm,'').replaceAll('export function ','function ');
 let digests=0,rosters=0;const actual=new Function('denseOwnDataArray','boundedSourceSHA256','pdfRaisedUnitExponentText','readNativeTypedRole','nativeTemperatureRangeSource','countRoster',code.replace('function nativeItemOwnershipForPage(section){','function nativeItemOwnershipForPage(section){countRoster();')+'return {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument,nativeOwnedPrimaryLineIndicesForDocument,nativeOwnedMultilineLineIndicesForDocument,nativeOwnedMultilineAnchorForDocument,nativeItemOwnershipForDocument,captureNativeItemOwnershipRowsForDocument,captureNativeItemOwnershipRowForDocument,readNativeOwnedMultilineLineIndicesAndOwner};')(ownershipDense,x=>{digests++;return sha(x);},ownershipExponent,ownershipTypedRole,nativeTemperatureRangeSource,()=>rosters++);
 const run=(str,y)=>({str,dir:'ltr',transform:[10,0,0,10,12,y],width:str.length*5,height:10,hasEOL:true,fontName:'synthetic-font'});
 const items=[run('Synthetic source first',80),run('and second line.',65),run('Another row',30)],raw={items},boxes=items.slice(0,2).map(r=>({...actual.nativeLineSourceProjection([r]),noOverlay:false})),other={...actual.nativeLineSourceProjection([items[2]]),noOverlay:false},text=boxes.map(b=>b.text).join(' '),unit={text,orig:text,boxes},section={p:1,view:{width:240,height:120,rotation:0,viewBox:[0,0,240,120],transform:[1,0,0,-1,0,120]},units:[unit,{text:other.text,orig:other.text,boxes:[other]}]},sections=[section],edition='b'.repeat(64),doc={fileDigest:edition,sections,nativeSourceItemAt:actual.bindNativeItemOwnershipDocument(sections,edition)};
 actual.recordNativeItemOwnership(raw,section,new Map([[boxes[0],[0]],[boxes[1],[1]],[other,[2]]]));
 const args={doc,page:1,ordinal:0},make=()=>actual.nativeOwnedMultilineLineIndicesForDocument(doc,1,0),read=t=>actual.readNativeOwnedMultilineLineIndicesAndOwner(t,args);
 digests=0;const exact=make();assert.ok(exact);assert.equal(digests,5,'initial independently verified raw, stable line and complete anchor digests');
 assert.equal(actual.nativeOwnedMultilineAnchorForDocument(doc,1,0),exact.anchorSHA);assert.equal(digests,10,'standalone unbound reader still computes all digests');
 digests=0;const firstOwner=read(exact)?.owner;assert.ok(firstOwner);for(let i=0;i<40;i++){assert.equal(read(exact)?.receipt,exact);assert.equal(read(exact)?.owner,firstOwner);assert.deepEqual(firstOwner.indices,[0,1]);}
 assert.equal(digests,0,'current selected receipt literal preimages match; old performs 405 digests');
 assert.equal(Object.hasOwn(exact,'preimages'),false);assert.equal(read({...exact}),null);assert.equal(actual.readNativeOwnedMultilineLineIndicesAndOwner(exact,{...args,doc:{...doc}}),null);
 items[1].fontName='foreign';assert.equal(read(exact),null);items[1].fontName='synthetic-font';assert.equal(read(exact),null);
 const transform=make();assert.ok(transform);items[1].transform[4]+=1;assert.equal(read(transform),null);items[1].transform[4]-=1;assert.equal(read(transform),null);
 const alias=make();assert.ok(alias);const old=items[1];items[1]={...old};assert.equal(read(alias),null);items[1]=old;assert.equal(read(alias),null);
 const geometry=make();assert.ok(geometry);boxes[0].x+=1;assert.equal(read(geometry),null);boxes[0].x-=1;assert.equal(read(geometry),null);
 const fresh=make();assert.ok(read(fresh));const selected=actual.captureNativeItemOwnershipRowForDocument(doc,1,0);assert.deepEqual(selected?.owner,read(fresh)?.owner);assert.equal(selected.read(),selected.owner);
 digests=0;rosters=0;const one=actual.captureNativeItemOwnershipRowForDocument(doc,1,0),two=actual.captureNativeItemOwnershipRowForDocument(doc,1,1),oldDigests=digests;assert.equal(rosters,2);
 assert.ok(one?.current()&&two?.current());digests=0;rosters=0;
 const batch=actual.captureNativeItemOwnershipRowsForDocument(doc,1,[0,1]);assert.equal(batch.size,2);assert.deepEqual(batch.get(0).owner,one.owner);assert.deepEqual(batch.get(1).owner,two.owner);assert.equal(rosters,1,'single actual roster for selected batch');assert.ok(digests<=oldDigests);
 assert.equal(actual.captureNativeItemOwnershipRowsForDocument(doc,1,[0,0]),null);
 for(let i=0;i<20;i++){assert.equal(batch.get(0).read(),batch.get(0).owner);assert.equal(batch.get(1).read(),batch.get(1).owner);}
 other.x++;assert.equal(batch.get(1).read(),null);other.x--;assert.equal(batch.get(1).read(),null);assert.equal(batch.get(0).read(),batch.get(0).owner);
 // A foreign row's own geometry may become unbound without changing this
 // selected original owner (old whole-page roster also allowed this).
 other.x+=1;assert.ok(read(fresh));assert.equal(selected.read(),selected.owner);assert.equal(actual.nativeItemOwnershipForDocument(doc,1).rows[1],null);other.x-=1;
 const rerecord=make();assert.ok(read(rerecord));actual.recordNativeItemOwnership(raw,section,new Map([[boxes[0],[0]],[boxes[1],[1]],[other,[2]]]));assert.equal(read(rerecord),null);assert.equal(selected.read(),null);const currentSelected=actual.captureNativeItemOwnershipRowForDocument(doc,1,0);assert.ok(currentSelected?.current());boxes[0].x+=1;assert.equal(currentSelected.read(),null);boxes[0].x-=1;assert.equal(currentSelected.current(),false);
 const pageRef=make();assert.ok(pageRef);const savedSection=sections[0];sections[0]={...savedSection};assert.equal(read(pageRef),null);sections[0]=savedSection;assert.equal(read(pageRef),null);
 const replacement=actual.nativeOwnedPrimaryLineIndicesForDocument(doc,1,1);assert.ok(replacement?.current());assert.equal(read(replacement),null);
});
