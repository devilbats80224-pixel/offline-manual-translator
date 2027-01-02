import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {domainCandidateIndex} from '../src/domain-candidate-admission.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import reviewed from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {publicReviewedCrossPageSourcePages,prepareReviewedCrossPageSourcePage} from '../src/public-reconstructed-body-reading.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
const bytes=new Uint8Array([17,31,52,79]),edition=H(bytes);
const view=()=>({width:612,height:792,rotation:0,transform:[1,0,0,-1,0,792],viewBox:[0,0,612,792]});
const run=(str,y,width=330,x=72)=>({str,dir:'ltr',transform:[12,0,0,12,x,y],width,height:12,hasEOL:true,fontName:'synthetic-f'});
async function page(p,items){const raw={items},section=(await extractNativePdfPageText({pg:{rotate:0},raw,view:view(),p,OPS:{}})).section;assert.ok(section.units.length);return {raw,section};}
function facts(page,index,neighbor){const {raw,section:s}=page,rawRows=raw.items.map(u=>[u.str,u.dir,u.transform,u.width,u.height,u.hasEOL]),nativeRows=s.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])]),v=s.view,owner=nativeItemOwnershipForPage(s).rows[index],names=raw.items.map(x=>x.fontName),ids=new Map(),fontPartitionSHA=H(JSON.stringify(names.map(n=>{if(!ids.has(n))ids.set(n,ids.size);return ids.get(n)}))),fields=owner.indices.map(i=>[...rawRows[i],names[i]]),lines=[];let start=0;
 for(const hash of owner.lineItemSHAs){let end=start+1;for(;end<=fields.length;end++)if(H(JSON.stringify(fields.slice(start,end)))===hash)break;assert.ok(end<=fields.length);lines.push(end-start);start=end;}assert.equal(start,fields.length);
 return {page:s.p,index,rotation:v.rotation,rawCount:raw.items.length,rawSHA:H(JSON.stringify(rawRows)),nativeSHA:H(JSON.stringify([s.p,v.rotation,nativeRows])),fontPartitionSHA,viewSHA:H(JSON.stringify([v.width,v.height,v.rotation,v.transform,v.viewBox])),sourceSHA:owner.sourceSHA,ownerSHA:H(JSON.stringify([owner.ordinal,owner.sourceSHA,owner.geometrySHA,owner.indices,owner.role,lines])),neighborSHA:neighbor===null?null:H(s.units[neighbor].text)};
}
const url=new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),moduleSource=await readFile(url,'utf8');
const compile=await compileSourceExtraction({sourceURL:url,source:moduleSource,body:moduleSource.replace(/^import .*;$/gmu,'').replace(/export /gu,''),mockImports:['reviewedComplete'],suffix:'return {prepareReviewedCrossPageSourcePage,readReviewedCrossPageSourceGroup,preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readReviewedCompleteNativeSingleton};'});
async function cross(mutate=()=>{},shapes=g=>[g]){const a=await page(1,[run('Background information.',720,150),run('The operator should prepare the alignment',90)]),b=await page(2,[run('marks before exposing the wafer.',710),run('Independent next instructions.',650,190)]);assert.equal(a.section.units.length,2);assert.equal(b.section.units.length,2);const sections=[a.section,b.section],doc={fileDigest:edition,sections},source=[a.section.units[1].text,b.section.units[0].text].join(' '),target='操作人員應在曝光晶圓之前準備對位標記。';const g={edition,pageCount:2,profile:'fab',scope:null,left:facts(a,1,0),right:facts(b,0,1),sourceSHA:H(source),target,targetSHA:H(target)};mutate(g);const api=compile({reviewedComplete:{ownerProofVersion:2,pages:[],crossPageGroups:shapes(g)}});const prepare=q=>api.prepareReviewedCrossPageSourcePage({source:bytes,edition,pageCount:2,raw:q.raw,section:q.section,sections});return {a,b,doc,g,api,prepare};}
test('cross-page group requires separately authenticated adjacent original boundary sides, complete source and immutable review target',async()=>{
 assert.equal(new Set(publicReviewedCrossPageSourcePages.map(p=>p.edition+':'+p.page)).size,6,'three logical independently reviewed cross-page source groups');assert.equal(reviewed.crossPageReviewReceiptSHA,'9296b3f52473caacdd59fdbee01b0cd7405d19742bcce063445e8ca9f5a4daa5');assert.equal(reviewed.crossPageGroups.length,6);assert.equal(H(JSON.stringify(reviewed.crossPageGroups.slice(0,3))),'37628f01be44f7456fa35934499258642f5570cc2b6e528b93c55d9a3eb1be1e');assert.deepEqual(reviewed.crossPageGroups.slice(3,5).map(g=>H(JSON.stringify(g))),["693dd759dce66ba30e1926f22e56f13adabdf81799246c4e9ea387c36dfd0698","8c1bcdfa9ed4c10ffa801a2c056c82c5f8241ca097f81c6c699e3c3c7a08204a"]);for(const variant of reviewed.crossPageGroups.slice(3,5)){const prior=reviewed.crossPageGroups.slice(0,3).find(g=>g.edition===variant.edition&&g.sourceSHA===variant.sourceSHA);assert.ok(prior);assert.equal(variant.targetSHA,prior.targetSHA);for(const key of ['left','right']){assert.equal(variant[key].rawSHA,prior[key].rawSHA);assert.equal(variant[key].fontPartitionSHA,prior[key].fontPartitionSHA);assert.equal(variant[key].viewSHA,prior[key].viewSHA);assert.notEqual(variant[key].nativeSHA,prior[key].nativeSHA);}}const actual=reviewed.crossPageGroups[5],prior=reviewed.crossPageGroups[2];assert.equal(H(JSON.stringify(actual)),'f20259b2040c6fac9aa5a7d1a0e59334ca3e4fa04fca949198ac678fdeaf044f');assert.deepEqual(actual.right,prior.right);assert.deepEqual(actual.left,{...prior.left,index:6,nativeSHA:'0c8d71d5938eb6c10d8635189e0147e2066b2cba2e9e5f3383ac52ef8e8fc02d',ownerSHA:'28101c16eac264a96aef6e44a094c4fb73bf8bb683267b590fa0e58ea04f9dba'});assert.equal(actual.sourceSHA,prior.sourceSHA);assert.equal(actual.targetSHA,prior.targetSHA);for(const g of reviewed.crossPageGroups){assert.equal(H(g.target),g.targetSHA);assert.equal(g.profile,'litho');assert.equal(g.scope,null);assert.equal(g.left.page+1,g.right.page);}assert.equal(await prepareReviewedCrossPageSourcePage({}),null);
 const {a,b,doc,api,prepare,g}=await cross(),left=await prepare(a),right=await prepare(b);assert.ok(left&&right);
 assert.equal(api.readReviewedCrossPageSourceGroup(left,null,doc),null);assert.equal(api.readReviewedCrossPageSourceGroup(right,left,doc),null);assert.equal(api.readReviewedCrossPageSourceGroup({...left},right,doc),null);
 const result=api.readReviewedCrossPageSourceGroup(left,right,doc);assert.ok(result?.current());assert.equal(H(result.source),g.sourceSHA);assert.equal(H(result.target),g.targetSHA);assert.deepEqual(result.members,[{page:1,index:1},{page:2,index:0}]);assert.equal(result.paintAuthority,false);assert.equal(result.automaticStore,false);assert.equal(result.ownerApproved,false);
 assert.equal(api.readReviewedCrossPageSourceGroup(left,right,{...doc,sections:[...doc.sections]}),null);
 b.section.units[1].orig+=' drift';assert.equal(result.current(),false);b.section.units[1].orig=b.section.units[1].text;assert.equal(result.current(),false);assert.equal(api.readReviewedCrossPageSourceGroup(left,right,doc),null);
});
test('cross-page rejects unknown original, changed page geometry, source/owner/neighbor/target proof and omitted condition',async()=>{
 for(const mutate of [g=>g.left.rawSHA='0'.repeat(64),g=>g.right.ownerSHA='0'.repeat(64),g=>g.right.neighborSHA='0'.repeat(64),g=>g.left.viewSHA='0'.repeat(64),g=>g.sourceSHA='0'.repeat(64),g=>g.targetSHA='0'.repeat(64),g=>{g.target='準備對位標記。';g.targetSHA=H(g.target);},g=>g.right.page=3]){const {a,b,doc,api,prepare}=await cross(mutate),left=await prepare(a),right=await prepare(b);assert.equal(api.readReviewedCrossPageSourceGroup(left,right,doc),null);}
 const {a,b,doc,api,prepare}=await cross(),left=await prepare(a),right=await prepare(b);assert.ok(left&&right);const accepted=api.readReviewedCrossPageSourceGroup(left,right,doc);assert.ok(accepted);
 b.section.view.width++;assert.equal(accepted.current(),false);b.section.view.width--;assert.equal(accepted.current(),false);
 assert.equal(await api.prepareReviewedCrossPageSourcePage({source:new Uint8Array([1]),edition,pageCount:2,raw:a.raw,section:a.section,sections:doc.sections}),null);
 const altered=new Uint8Array([1,2,3,4]);let calls=0;Object.defineProperty(altered,Symbol.iterator,{value:function*(){calls++;yield* bytes;}});
 const args={edition,pageCount:2,raw:a.raw,section:a.section,sections:doc.sections};
 const fixedBacking=new Uint8Array([99,...bytes,88]);const fixedView=fixedBacking.subarray(1,1+bytes.length);const fixedToken=await api.prepareReviewedCrossPageSourcePage({...args,source:fixedView});assert.ok(fixedToken);
 const another=await prepare(b);const held=api.readReviewedCrossPageSourceGroup(fixedToken,another,doc);assert.ok(held?.current());fixedView[0]^=1;assert.equal(held.current(),false);fixedView[0]^=1;assert.equal(held.current(),false);
 assert.equal(await api.prepareReviewedCrossPageSourcePage({...args,source:altered}),null);assert.equal(calls,0);
 const getter=new Uint8Array(bytes);Object.defineProperty(getter,'length',{get(){calls++;return bytes.length;}});
 assert.equal(await api.prepareReviewedCrossPageSourcePage({...args,source:getter}),null);assert.equal(calls,0);
 const shared=new Uint8Array(new SharedArrayBuffer(bytes.length));shared.set(bytes);assert.equal(await api.prepareReviewedCrossPageSourcePage({...args,source:shared}),null);
 const resized=new ArrayBuffer(bytes.length,{maxByteLength:bytes.length*2});if(resized.resizable===true){const variable=new Uint8Array(resized);variable.set(bytes);assert.equal(await api.prepareReviewedCrossPageSourcePage({...args,source:variable}),null);}
 class Foreign extends Array{};const native=a.raw.items;a.raw.items=Foreign.from(native);assert.equal(await api.prepareReviewedCrossPageSourcePage({...args,source:bytes}),null);a.raw.items=native;

});

test('singleton exact opt-in has only private original source reading and refuses copied proof, foreign role, stale content',async()=>{
 const p=await page(1,[run('Introduction.',710,100),run('Inspect the panel after cleaning.',670,240),run('Next instruction.',640,110)]);assert.equal(p.section.units.length,3);const sections=[p.section],doc={fileDigest:edition,sections},unit=p.section.units[1],f=facts(p,1,0),target='清潔後檢查面板。';const pin={edition,page:1,pageCount:1,rotation:0,rawCount:f.rawCount,rawSHA:f.rawSHA,nativeSHA:f.nativeSHA,fontPartitionSHA:f.fontPartitionSHA,groups:[{rows:[{index:1,sourceSHA:f.sourceSHA,ownerSHA:f.ownerSHA}],sourceSHA:f.sourceSHA,target,targetSHA:H(target),previousSHA:f.neighborSHA,nextSHA:H(p.section.units[2].text),singletonBeforeProvider:{profile:'fab',scope:null}}]};const api=compile({reviewedComplete:{ownerProofVersion:2,pages:[pin]}}),token=await api.preparePublicReconstructedBodyReading({source:bytes,edition,pageCount:1,raw:p.raw,section:p.section,sections}),proof=api.readPublicReconstructedBodyReading(token),args={doc,page:1,ordinal:1,unit,profile:'fab',scope:null};assert.ok(proof);
 const malformed=new Uint8Array([...bytes,99]);let aliasCalls=0;Object.defineProperty(malformed,'length',{get(){aliasCalls++;return bytes.length;}});Object.defineProperty(malformed,Symbol.iterator,{value:function*(){aliasCalls++;yield* bytes;}});
 const malformedToken=await api.preparePublicReconstructedBodyReading({source:malformed,edition,pageCount:1,raw:p.raw,section:p.section,sections});assert.equal(api.readReviewedCompleteNativeSingleton(api.readPublicReconstructedBodyReading(malformedToken),args),null);assert.equal(aliasCalls,0);
 const read=api.readReviewedCompleteNativeSingleton(proof,args);assert.ok(read?.current());assert.equal(read.text,target);assert.equal(read.reading.paintAuthority,false);assert.equal(api.readReviewedCompleteNativeSingleton({...proof},args),null);assert.equal(api.readReviewedCompleteNativeSingleton(proof,{...args,scope:'fab:foreign'}),null);assert.equal(api.readReviewedCompleteNativeSingleton(proof,{...args,unit:{...unit}}),null);
 const groupURL=new URL('../src/source-semantic-group.mjs',import.meta.url),groupSource=await readFile(groupURL,'utf8');
 const build=await compileSourceExtraction({sourceURL:groupURL,source:groupSource,body:groupSource.replace(/^import .*;$/gmu,'').replace(/export /gu,''),mockImports:['readReviewedCompleteNativeSingleton'],suffix:'return reviewedNativeSingletonReading;'});
 const route=build({readReviewedCompleteNativeSingleton:api.readReviewedCompleteNativeSingleton}),terms=domainCandidateIndex(parseGlossary(defaultTerms('fab'))),options={...args,proof,terms,context:{nativePageLines:p.section.units.map(u=>u.text)},current:()=>true,blocked:()=>false};
 const reading=await route(options);assert.equal(reading?.text,target);assert.equal(reading.paintAuthority,false);assert.equal(reading.automaticMemory,false);
 assert.equal(await route({...options,blocked:()=>true}),null);assert.equal(await route({...options,current:()=>false}),null);assert.equal(await route({...options,proof:{...proof}}),null);
 const changed=new Map(terms);changed.set('panel','測試');assert.equal(await route({...options,terms:changed}),null);
 unit.orig+=' change';assert.equal(read.current(),false);assert.equal(reading.current(),false);unit.orig=unit.text;assert.equal(read.current(),false);
});

test('one exact current cross-page shape wins, duplicate or mixed variants cannot grant a second reading',async()=>{
 const alt=g=>({...g,left:{...g.left,nativeSHA:'0'.repeat(64)},right:{...g.right,nativeSHA:'1'.repeat(64)}});
 const one=await cross(()=>{},g=>[alt(g),g]),left=await one.prepare(one.a),right=await one.prepare(one.b);assert.ok(left&&right);
 const read=one.api.readReviewedCrossPageSourceGroup(left,right,one.doc);assert.ok(read?.current());assert.equal(H(read.target),one.g.targetSHA);assert.equal(read.paintAuthority,false);
 const duplicate=await cross(()=>{},g=>[g,structuredClone(g)]),dl=await duplicate.prepare(duplicate.a),dr=await duplicate.prepare(duplicate.b);assert.ok(dl&&dr);assert.equal(duplicate.api.readReviewedCrossPageSourceGroup(dl,dr,duplicate.doc),null);
 const mixed=await cross(()=>{},g=>[{...g,right:alt(g).right},{...g,left:alt(g).left}]),ml=await mixed.prepare(mixed.a),mr=await mixed.prepare(mixed.b);assert.ok(ml&&mr);assert.equal(mixed.api.readReviewedCrossPageSourceGroup(ml,mr,mixed.doc),null);
});
test('exact original source-byte custody permits genuine buffers beyond the old 24 MiB gate without weakening stale/foreign rejection',async()=>{
 const {captureExactSourceBytes}=await import('../src/public-reconstructed-body-reading.mjs');
 const src=new Uint8Array(24*1024*1024+17);src[0]=3;src[src.length-1]=27;
 const proof=captureExactSourceBytes(src);assert.equal(proof?.current(),true);assert.equal(proof.bytes.length,src.length);assert.equal(proof.bytes.at(-1),27);
 src[src.length-1]=28;assert.equal(proof.current(),false);src[src.length-1]=27;assert.equal(proof.current(),false);
 const fake=new Uint8Array(1);Object.defineProperty(fake,'length',{value:src.length});assert.equal(captureExactSourceBytes(fake),null);
});
