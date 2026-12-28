import test from 'node:test';
import assert from 'node:assert/strict';
import {captureOrdinaryAdaptiveSourceBytes,prepareOrdinaryPrimaryAdaptiveSource,resolveOrdinaryPrimaryAdaptiveTarget} from '../src/native-ordinary-primary-adaptive-source.mjs';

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
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
test('named closed primary header only uses exact current complete committed target, no fragment or arbitrary draft',()=>{
 const source='TEL Lithius Cleantrack Scheduled PM:',target='TEL Lithius Cleantrack 定期保養：',terms=parseGlossary(defaultTerms('fab')),mark=Object.freeze({primaryOnly:true,paintAuthority:false,literal:false,sourceSHA:sha(source),targetSHA:sha(target),text:target});
 const args={source,committed:target,mark,nativeLines:[source,'Other heading'],ordinal:0,context:{maintenanceContext:true},terms,profile:'fab'};
 assert.equal(resolveOrdinaryPrimaryAdaptiveTarget(args)?.kind,'closed-relation');
 for(const wrong of [{committed:'其他譯文'},{nativeLines:[source,source]},{mark:{...mark,sourceSHA:'0'.repeat(64)}},{mark:{...mark,targetSHA:'0'.repeat(64)}},{mark:{...mark,nativeOnly:true}},{source:source.slice(0,-4)}])assert.equal(resolveOrdinaryPrimaryAdaptiveTarget({...args,...wrong}),null);
 const fragment='Using proper procedures and safety guidelines, prepare equipment for',fmark={...mark,sourceSHA:sha(fragment),text:'依程序準備設備',targetSHA:sha('依程序準備設備')};
 assert.equal(resolveOrdinaryPrimaryAdaptiveTarget({...args,source:fragment,committed:fmark.text,mark:fmark,nativeLines:[fragment]}),null);
});
test('ordinary primary singleton source owner retains exact private raw membership, never broadens existing multiline API',()=>{
 const run={str:'Named synthetic heading',dir:'ltr',transform:[10,0,0,10,12,80],width:100,height:10,hasEOL:true,fontName:'synthetic-font'},raw={items:[run]},box={...nativeLineSourceProjection([run]),noOverlay:false},unit={text:box.text,orig:box.text,boxes:[box]},section={p:1,view:{width:240,height:120,rotation:0,viewBox:[0,0,240,120],transform:[1,0,0,-1,0,120]},units:[unit]},sections=[section],edition='a'.repeat(64),doc={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
 recordNativeItemOwnership(raw,section,new Map([[box,[0]]]));
 assert.equal(nativeOwnedMultilineLineIndicesForDocument(doc,1,0),null);
 const exact=nativeOwnedPrimaryLineIndicesForDocument(doc,1,0),args={doc,page:1,ordinal:0};assert.ok(exact?.current());assert.deepEqual(readNativeOwnedMultilineLineIndicesAndOwner(exact,args)?.owner.indices,[0]);
 assert.equal(readNativeOwnedMultilineLineIndicesAndOwner({...exact},args),null);assert.equal(readNativeOwnedMultilineLineIndicesAndOwner(exact,{...args,doc:{...doc}}),null);
 run.fontName='foreign';assert.equal(exact.current(),false);run.fontName='synthetic-font';assert.equal(exact.current(),false);
});

import {retainedHeadingProtectedOverlap} from '../src/pdf-native-atomic-removal-proof.mjs';
import {screenReconstructedConditionalWholePrimaryDraft,screenClosedSourceOnlyDraft} from '../src/source-semantic-group.mjs';
test('exact retained heading vector and lower neighbor remain protected; candidate only for independent measured pixels',()=>{
 const OPS={constructPath:9,fill:10},bounds=[10,17,45,18],path=[0,10,17,1,45,17,1,45,18,1,10,18,4],list={fnArray:[9],argsArray:[[10,[path],bounds]]},scope=[10,16,50,40],vector={kind:'vector',index:0,scope:[9,16,46,19]},neighbor={kind:'native',index:1,scope:[11,5,13,16.1]},params={sourceScope:scope,baseline:20,height:12,protectedRecords:[vector,neighbor],raster:[],list,OPS};
 assert.equal(retainedHeadingProtectedOverlap(params),true);
 assert.equal(retainedHeadingProtectedOverlap({...params,raster:[[0,0,30,20]]}),false);
 assert.equal(retainedHeadingProtectedOverlap({...params,protectedRecords:[vector,{...neighbor,scope:[11,10,13,30]}]}),false);
 assert.equal(retainedHeadingProtectedOverlap({...params,protectedRecords:[vector,{...vector,index:1}]}),false);
 assert.equal(retainedHeadingProtectedOverlap({...params,list:{...list,argsArray:[[11,[path],bounds]]}}),false);
 // Actual exact p2 shape: even-odd rectangle extends beyond source right;
 // the entire unmodified vector scope remains protected downstream.
 const long=[10,17,54,18],longPath=[0,10,17,1,54,17,1,54,18,1,10,18,4],even={...params,OPS:{...OPS,eoFill:11},list:{fnArray:[9],argsArray:[[11,[longPath],long]]},protectedRecords:[{...vector,scope:[9,16,55,19]},neighbor]};
 assert.equal(retainedHeadingProtectedOverlap(even),true);
 assert.equal(retainedHeadingProtectedOverlap({...even,list:{fnArray:[9],argsArray:[[12,[longPath],long]]}}),false);
 assert.equal(retainedHeadingProtectedOverlap({...even,protectedRecords:[{...vector,scope:[9,16,54,19]},neighbor]}),false);

 assert.equal(retainedHeadingProtectedOverlap({...params,protectedRecords:[{...vector,scope:[8,16,46,19]},neighbor]}),false);
});
test('reviewed conditional whole source with absent printed last punctuation is not an arbitrary fragment waiver',()=>{
 const source='If the chamber is dirty, clean the chamber. Use DI water to rinse the chamber',target='若腔室髒污，請清潔腔室。使用去離子水沖洗腔室。';
 assert.equal(screenClosedSourceOnlyDraft(source,target,{maintenance:true}),false);
 assert.equal(screenReconstructedConditionalWholePrimaryDraft(source,target,{maintenance:true}),true);
 assert.equal(screenReconstructedConditionalWholePrimaryDraft(source+' and',target,{maintenance:true}),false);
 assert.equal(screenReconstructedConditionalWholePrimaryDraft('If the chamber is dirty. Use DI water to rinse the chamber',target,{maintenance:true}),false);
 assert.equal(screenReconstructedConditionalWholePrimaryDraft(source,'清潔腔室。',{maintenance:true}),false);
 const method='Using DI water helps clean the chamber. Rinse the chamber',translated='使用去離子水有助清潔腔室。沖洗腔室。';
 assert.equal(screenReconstructedConditionalWholePrimaryDraft(method,translated,{maintenance:true}),true);
 assert.equal(screenReconstructedConditionalWholePrimaryDraft('Using DI water that helps clean the chamber. Rinse the chamber',translated,{maintenance:true}),false);
 assert.equal(screenReconstructedConditionalWholePrimaryDraft('Using DI water. Rinse the chamber',translated,{maintenance:true}),false);
 const imperative='Using DI water prepare the chamber. Inspect the chamber',prepared='使用去離子水準備腔室。檢查腔室。';
 assert.equal(screenReconstructedConditionalWholePrimaryDraft(imperative,prepared,{maintenance:true}),true);
 assert.equal(screenReconstructedConditionalWholePrimaryDraft('Using DI water that prepare the chamber. Inspect the chamber',prepared,{maintenance:true}),false);
 assert.equal(screenReconstructedConditionalWholePrimaryDraft('Using DI water prepare the. Inspect the chamber',prepared,{maintenance:true}),false);
 assert.equal(screenReconstructedConditionalWholePrimaryDraft('Using DI water prepare. Inspect the chamber',prepared,{maintenance:true}),false);

});
