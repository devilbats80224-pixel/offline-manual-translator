import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {renderText} from '../src/core.mjs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {nativeLineSourceProjection,recordNativeItemOwnership} from '../src/native-item-ownership.mjs';
import {contextualPageDigest,createContextualReviewEntry,contextualReviewPack,admitContextualReviewPack,verifyContextualSlot} from '../src/private-contextual-reviewed-batch.mjs';
import {readReviewedContextualNative} from '../src/private-reviewed-source-association.mjs';
import {readReviewedLogicalContextBinding as actualRead,resolveReviewedLogicalSource as actualResolve} from '../src/logical-contextual-source.mjs';

// Controlled interface-level test only. Production imports the actual
// runtime WeakMap and has no injection or mint API. The real glyph token
// still requires the separate hosted source fixture; this test exercises
// adapter policy with a synthetic trusted-boundary response, not PDF proof.
const fixtureURL=new URL('../src/logical-contextual-source.mjs?controlled-token-fixture',import.meta.url).href;
const name='__logicalContextualTestBoundary';
const claims=new WeakMap();
globalThis[name]=(token,doc,page,unit)=>{
 const r=claims.get(token);
 return r?.doc===doc&&r.page===page&&r.unit===unit&&r.live? r.proof:null;
};
const stub='data:text/javascript,'+encodeURIComponent('export function readSplitClipNativeInput(...args){return globalThis.'+name+'(...args)}');
const hook=registerHooks({resolve(spec,ctx,next){if(ctx.parentURL===fixtureURL&&spec==='./native-split-clip-runtime.mjs')return {url:stub,shortCircuit:true};return next(spec,ctx);}});
const {readReviewedLogicalContextBinding:read,resolveReviewedLogicalSource:resolve}=await import(fixtureURL);
hook.deregister();

const target='開始操作之前，確認工具清潔。';
function makePage(p,texts){
 const view={width:612,height:792,rotation:0,transform:[1,0,0,-1,0,792],viewBox:[0,0,612,792]};
 const items=texts.map((str,i)=>({str,dir:'ltr',transform:[12,0,0,12,20,720-i*30],width:200,height:12,hasEOL:true,fontName:'realm_font_1'}));
 const units=items.map(item=>{const b={...nativeLineSourceProjection([item]),noOverlay:false};return {text:b.text,orig:b.orig,x:b.x,y:b.y,w:b.w,h:b.h,boxes:[b],tr:null};});
 const section={p,view,units},bindings=new Map(units.map((u,i)=>[u.boxes[0],[i]]));
 recordNativeItemOwnership({items},section,bindings);
 return section;
}
function fixture({boundary=false,otherDamage=false,
 raw='Before starting the opera�on, confirm the tool is clean.',
 source='Before starting the operation, confirm the tool is clean.',
 adjacentRaw='Keep the work sta�on clear.',adjacent='Keep the work station clear.',
 heading='Prepare the work area.'}={}){
 const sections=boundary?[makePage(1,[heading]),makePage(2,[raw,adjacentRaw])]:
  [makePage(1,[heading,raw,adjacentRaw,...(otherDamage?['Unknown informa\ufffdon.']:[])])];
 const doc={fileDigest:sha('synthetic-edition'),sections},page=boundary?2:1,section=sections[page-1],unit=section.units[boundary?0:1],neighbor=section.units[boundary?1:2];
 const tokens=[];
 for(const [u,logical] of [[unit,source],[neighbor,adjacent]]){
  if(u.orig===logical)continue;
  const token=Object.freeze({}),ordinal=section.units.indexOf(u);
  claims.set(token,{doc,page,unit:u,live:true,proof:Object.freeze({unit:u,ordinal,source:logical,sourceSHA:sha(logical),originalSourceSHA:sha(u.orig),operators:Object.freeze([ordinal+10]),rawIndices:Object.freeze([ordinal]),kind:'damaged-ligature',sourceOnly:true,paintAuthority:false,automaticStore:false,oldMemoryEligible:false})});
  tokens.push({token,page,unit:u});
 }
 const revision=['current'];let enabled=true,override=false;
 const input={doc,page,unit,tokens,revision,readRevision:()=>revision,current:()=>enabled,overridden:()=>override,
  scope:'fab:document-'+doc.fileDigest,terms:new Map(),context:{documentDigest:doc.fileDigest,sourcePage:page,nativePageLines:section.units.map(u=>u.text),maintenanceContext:false},entries:[]};
 return {input,source,adjacent,section,neighbor,setEnabled:v=>enabled=v,setOverride:v=>override=v};
}
async function approved(input,binding,translation=target){
 const entry=await createContextualReviewEntry({scope:input.scope,source:binding.source,translation,
  association:{edition:binding.edition,page:binding.page,rotation:binding.rotation,pageSha:binding.pageSha,boxes:binding.boxes,neighbors:binding.neighbors}});
 assert.ok(entry);
 const pack=await contextualReviewPack([entry]);assert.ok(pack);
 const result=await admitContextualReviewPack({raw:JSON.stringify(pack),existing:[],confirm:async()=>true});assert.equal(result?.length,1);
 return result[0];
}

test('actual production reader refuses fabricated tokens and copied logical assertions',async()=>{
 const {input}=fixture();
 assert.equal(await actualRead(input),null);
 assert.equal(await actualResolve(input),null);
 assert.equal(await actualRead({...input,tokens:[{token:{source:'A repaired source.'},page:input.page,unit:input.unit}]}),null);
});
test('controlled authenticated logical row uses distinct digest and existing v2 seal, never ordinary native authority',async()=>{
 const {input,source,adjacent,section}=fixture();
 const b=await read(input);assert.ok(b);assert.equal(b.source,source);assert.equal(b.sourceSHA,sha(source));
 assert.deepEqual(b.neighbors,[sha(section.units[0].orig),sha(adjacent)]);
 const ordinary=await contextualPageDigest(section);assert.notEqual(b.pageSha,ordinary);
 assert.equal((await read(input)).pageSha,b.pageSha);
 input.entries.push(await approved(input,b));
 const out=await resolve(input);assert.ok(out);assert.equal(out.text,target);assert.equal(out.sourceSHA,sha(source));
 assert.equal(out.ownerReviewedContextualReading,true);assert.equal(out.review,true);assert.equal(out.current(),true);
 for(const k of ['semanticAccepted','verifiedProcedure','paintAuthority','automaticStore','oldMemoryEligible'])assert.equal(out[k],false);
 assert.equal(input.unit.tr,null);assert.ok(input.unit.orig.includes('\ufffd'));
 assert.equal(await verifyContextualSlot(input.entries[0],{scope:input.scope,doc:input.doc,section,unit:input.unit,index:1,pageSha:ordinary}),false);
 assert.equal(readReviewedContextualNative(input.unit,{section,edition:input.doc.fileDigest}),null);
});
test('whole-page corrected context requires every damaged row and immediate independently owned neighbor',async()=>{
 const {input}=fixture();assert.ok(await read(input));
 assert.equal(await read({...input,tokens:input.tokens.slice(0,1)}),null);
 assert.equal(await read({...input,tokens:[...input.tokens,input.tokens[0]]}),null);
 const other=fixture({otherDamage:true});assert.equal(await read(other.input),null);
 const f=fixture({boundary:true});const b=await read(f.input);assert.ok(b);
 assert.deepEqual(b.neighbors,[sha('Prepare the work area.'),sha(f.adjacent)]);
 f.input.doc.sections[0].units[0].boxes[0].x+=1;assert.equal(b.current(),false);
 f.input.doc.sections[0].units[0].boxes[0].x-=1;assert.equal(b.current(),false);
});
test('cross-document, stale revision, overrides, digest drift, target and owner-wire mutation fail closed',async()=>{
 const f=fixture(),{input}=f,b=await read(input);assert.ok(b);
 const e=await approved(input,b);input.entries.push(e);
 assert.equal(await resolve({...input,doc:fixture().input.doc}),null);
 f.setOverride(true);assert.equal(await resolve(input),null);f.setOverride(false);
 const valid=await resolve(input);assert.ok(valid);
 e.translation='這是不同的目標。';assert.equal(valid.current(),false);e.translation=target;assert.equal(valid.current(),false);
 assert.equal(await resolve({...input,entries:[{...e,association:{...e.association,pageSha:'0'.repeat(64)}}]}),null);
 assert.equal(await resolve({...input,entries:[{...e,association:{...e.association,approvalSha:'0'.repeat(64)}}]}),null);
 assert.equal(await resolve({...input,entries:[{...e,source:input.unit.orig}]}),null);
 assert.equal(await resolve({...input,entries:[e,e]}),null);
 assert.equal(await resolve({...input,entries:[e,{scope:input.scope,source:f.source,translation:target}]}),null);
 assert.equal(await resolve({...input,overridden:(u,logical)=>u===input.unit&&logical===f.source}),null);
 const again=await resolve(input);assert.ok(again);input.revision[0]='new';assert.equal(again.current(),false);
 input.revision[0]='current';assert.equal(again.current(),false);
});
test('late source and wire mutation across async hash observed sticky; direct getters are never called',async()=>{
 const {input}=fixture(),b=await read(input);assert.ok(b);input.entries.push(await approved(input,b));
 const pending=resolve(input);input.entries[0].translation='變更後的譯文。';assert.equal(await pending,null);
 input.entries[0].translation=target;
 const p=read(input);input.unit.boxes[0].x+=1;assert.equal(await p,null);input.unit.boxes[0].x-=1;
 let reads=0;const claim={...input.tokens[0]};Object.defineProperty(claim,'token',{get(){reads++;return input.tokens[0].token;}});
 assert.equal(await read({...input,tokens:[claim,input.tokens[1]]}),null);assert.equal(reads,0);
 const valid=await read(input);assert.ok(valid);
 const old=input.tokens[0],newClaim={...old};input.tokens[0]=newClaim;assert.equal(valid.current(),false);
 input.tokens[0]=old;assert.equal(valid.current(),false);
});

test('current real canonical RPS conflict cannot be replaced by an otherwise screened owner reading',async()=>{
 const source='From the bottom of the RPS unit. Utilize lightly dampened HT9874 RPS29 Flexible Tips Swab w/DI Water and begin to wipe throughout RPS unit Outlet in a Top-to-bottom, employ a rotating motion of the swab head while doing so.';
 const restriction='Do not rotate the swab head while wiping the RPS outlet.';
 const f=fixture({source,raw:source.replace('rotating','rota�ng'),heading:'Step 5:',adjacent:restriction,adjacentRaw:restriction}),{input}=f;
 const b=await read(input);assert.ok(b);
 const c=await renderText(source,input.terms,()=>assert.fail('exact conflict should not infer'),{nativePageLines:['Step 5:',source,restriction],sourceOrdinal:1});
 assert.equal(c.issue,'source-context-conflict');assert.equal(c.review,true);
 const reviewed=c.text.replace('從上往下','由上至下');
 input.entries.push(await approved(input,b,reviewed));
 assert.equal(await resolve(input),null);
});
