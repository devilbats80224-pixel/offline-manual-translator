import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import {screenReviewedSingleMemberMainRole} from '../src/source-semantic-group.mjs';
import {nativeLineSourceProjection,recordNativeItemOwnership,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),role='reviewed-typed-label-v1';
test('explicit reviewed typed label does not require invented complete prose and cannot consume a real procedure',()=>{
 for(const [s,t] of [['Alignment reference mark','對準參考標記'],['Particle residue','微粒殘留物'],['Inspection port 2','檢查孔 2']])assert.equal(screenReviewedSingleMemberMainRole(s,t,role),true,s);
 assert.equal(screenReviewedSingleMemberMainRole('Alignment reference mark','對準參考標記',null),false);
 for(const [s,t] of [['Inspection port 2','檢查孔 3'],['Alignment reference mark','Alignment reference mark'],['Inspect the component.','檢查零組件。'],['1. Inspect the component.','1. 檢查零組件。'],['a. Inspect the component.','a. 檢查零組件。'],['Do not clean the component.','清潔零組件。'],['Chamber wall','腔體壁']])assert.equal(screenReviewedSingleMemberMainRole(s,t,role),false,s);
});
test('typed role still requires exact private source owner, target and reviewed data, not ordinary target memory',async()=>{
 const url=new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),code=await readFile(url,'utf8');
 const compile=await compileSourceExtraction({sourceURL:url,source:code,body:code.replace(/^import .*;$/gmu,'').replace(/^export /gmu,''),mockImports:['catalog','reviewedComplete'],suffix:'return {snapshot,reviewedFontNames,fontPartitionSHA,reviewedOwnerSHA,preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading};'});
 const source=Uint8Array.of(5,8,0,4),edition=H(source),texts=['Intro row','Alignment reference mark','Next row'];
 const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,100-i*16],width:70,height:10,hasEOL:true,fontName:'f'}))};
 const view={width:220,height:140,rotation:0,transform:[1,0,0,-1,0,140],viewBox:[0,0,220,140],convertToPdfPoint:(x,y)=>[x,140-y]};
 const boxes=raw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false}));const section={p:1,label:'PDF 第 1 頁',view,units:boxes.map(b=>({text:b.text,orig:b.text,boxes:[b],tr:null}))};recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
 const basis=compile({catalog:[],reviewedComplete:{ownerProofVersion:2,pages:[]}}),s=basis.snapshot(raw,section),names=basis.reviewedFontNames(s),owner=nativeItemOwnershipForPage(section),row={index:1,sourceSHA:H(texts[1]),ownerSHA:basis.reviewedOwnerSHA(owner.rows[1],s,names)},target='對準參考標記';
 const pin={edition,page:1,pageCount:1,rotation:0,rawCount:raw.items.length,rawSHA:H(s.rawShape),nativeSHA:H(s.nativeShape),fontPartitionSHA:basis.fontPartitionSHA(names),groups:[{rows:[row],sourceSHA:row.sourceSHA,targetSHA:H(target),target,previousSHA:H(texts[0]),nextSHA:H(texts[2]),singleMemberMainRole:role}]};
 const run=pages=>compile({catalog:[],reviewedComplete:{ownerProofVersion:2,pages:structuredClone(pages)}});const args={source,edition,pageCount:1,raw,section,sections:[section]};
 const api=run([pin]),token=await api.preparePublicReconstructedBodyReading(args);assert.ok(token);const proof=api.readPublicReconstructedBodyReading(token);assert.equal(proof.readings.length,1);assert.equal(proof.readings[0].target,target);assert.equal(proof.paintAuthority,false);assert.equal(proof.ownerApproved,false);assert.equal(proof.automaticStore,false);
 for(const mutate of [p=>p.groups[0].rows[0].ownerSHA='0'.repeat(64),p=>p.groups[0].previousSHA='0'.repeat(64),p=>p.groups[0].targetSHA='0'.repeat(64),p=>p.groups[0].singleMemberMainRole='arbitrary']){const other=structuredClone(pin);mutate(other);const a=run([other]);assert.ok(!a.readPublicReconstructedBodyReading(await a.preparePublicReconstructedBodyReading(args))?.readings.length);}
 assert.equal(await run([]).preparePublicReconstructedBodyReading(args),null);assert.equal(await api.preparePublicReconstructedBodyReading({...args,source:Uint8Array.of(7)}),null);
});
