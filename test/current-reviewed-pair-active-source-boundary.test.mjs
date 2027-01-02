import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync} from 'node:fs';
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import {bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {currentReviewedPairTargetAvailable} from '../src/reviewed-pair-index.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
test('old text-bearing physical source proof cannot offer obsolete current-scope target, only current approved target; old custody retained for physical proof',()=>{
 const exact=bundledReviewedPairSourcePins().find(r=>r.sourceSHA==='0c0025e07172f8ddf59886a51e7cc7a2c9ad94ffdaf5301550b98aee205b55d1'&&r.targetSHA==='1196258a915e704ec1559f30bd7ef5573a9f4b06736fcba5365bf5b0dae03a21');assert.ok(exact?.target);
 const d=docs.find(x=>x.rawSHA===exact.edition),source=d.nativeSkeleton[exact.page-1].units.find(u=>H(u.orig)===exact.sourceSHA).orig,current=readAcceptedPageAssociation({edition:exact.edition,page:exact.page,kind:'body',source});assert.ok(current);assert.notEqual(current.targetSHA,exact.targetSHA);
 const req={edition:exact.edition,page:exact.page,source};assert.equal(currentReviewedPairTargetAvailable({...req,target:exact.target}),false);assert.equal(currentReviewedPairTargetAvailable({...req,target:current.translation}),true);assert.equal(currentReviewedPairTargetAvailable({...req,target:current.translation+' '}),true);
 const code=readFileSync(new URL('../src/reviewed-pair-index.mjs',import.meta.url),'utf8'),lookup=code.slice(code.indexOf('export async function lookupReviewedPairs'));assert.ok(lookup.indexOf('currentReviewedPairTargetAvailable(')<lookup.indexOf('ix.bySource.has('));
});

test('fresh blank original owner can use independently re-proved exact current target, not obsolete or manual target',async()=>{
 const {captureReviewedPairDocument,compileReviewedPairRecords,buildReviewedPairIndex,lookupReviewedPairs}=await import('../src/reviewed-pair-index.mjs');
 const pin=bundledReviewedPairSourcePins().find(r=>r.sourceSHA==='0c0025e07172f8ddf59886a51e7cc7a2c9ad94ffdaf5301550b98aee205b55d1'&&r.targetSHA==='1196258a915e704ec1559f30bd7ef5573a9f4b06736fcba5365bf5b0dae03a21');
 const original=docs.find(d=>d.rawSHA===pin.edition),source=original.nativeSkeleton[pin.page-1].units.find(u=>H(u.orig)===pin.sourceSHA).orig,current=readAcceptedPageAssociation({edition:pin.edition,page:pin.page,kind:'body',source});assert.ok(current);
 const make=()=>{const sections=structuredClone(original.nativeSkeleton);for(const s of sections)for(const u of s.units)u.tr=null;const doc={fileDigest:pin.edition,sections,renderComparison(){}};const section=sections[pin.page-1],unit=section.units.find(u=>u.orig===source);return {doc,unit,ordinal:section.units.indexOf(unit)+1};};
 // Controlled independent review fixture derives the real context from the
 // exact retained original roster; it does not grant native paint or Save.
 const build=async(f,target)=>{const {contextSHA,profile,scope,...base}=pin,token=captureReviewedPairDocument(f.doc,{current:()=>true}),input={...base,ordinal:f.ordinal,unit:f.unit,state:'approved-complete',target,targetSHA:H(target)};const result=await compileReviewedPairRecords(token,[input],{verifySourceReview:r=>r.targetSHA===H(target)?'approved-complete':null});assert.equal(result.records.length,1);return buildReviewedPairIndex(result.records,{verifyReview:r=>r.targetSHA===H(target)?'approved-complete':null,verifyApprovedOccurrence:(r,doc,u)=>()=>doc.fileDigest===pin.edition&&doc.sections[pin.page-1].units[r.ordinal-1]===u&&H(u.orig)===pin.sourceSHA});};
 const fresh=make(),index=await build(fresh,current.translation),take=(f,ix=index)=>lookupReviewedPairs(ix,captureReviewedPairDocument(f.doc,{current:()=>true}),[f.unit]);
 const result=await take(fresh);assert.equal(result.length,1);assert.equal(result[0].text,current.translation);assert.equal(result[0].automaticStore,false);assert.equal(result[0].paintAuthority,false);assert.equal(fresh.unit.tr,null);
 const fallback=make(),{contextSHA,profile,scope,...base}=pin,context=captureReviewedPairDocument(fallback.doc,{current:()=>true}),input={...base,ordinal:fallback.ordinal,unit:fallback.unit,state:'verified-relation',target:null,targetSHA:H(current.translation)};
 const proof=await compileReviewedPairRecords(context,[input],{verifySourceReview:()=>({state:'verified-relation',text:current.translation})});assert.equal(proof.records.length,1);
 const fallbackIndex=await buildReviewedPairIndex(proof.records,{verifyReview:()=> 'verified-relation',verifyApprovedFallback:(r,d,u)=>({text:current.translation,current:()=>d===fallback.doc&&u===fallback.unit&&u.orig===source})});
 const restored=await lookupReviewedPairs(fallbackIndex,context,[fallback.unit],{verifyRelation:async()=>null});assert.equal(restored.length,1);assert.equal(restored[0].reviewedFallback,true);assert.equal(restored[0].text,current.translation);assert.equal(restored[0].automaticStore,false);
 const stale=make(),oldIndex=await build(stale,pin.target);assert.equal((await take(stale,oldIndex)).length,0,'historical wrong candidate cannot survive blank baseline');
 const manual=make();manual.unit.tr='使用者手動修正';assert.equal((await take(manual)).length,0);assert.equal(manual.unit.tr,'使用者手動修正');
 const foreign=make();foreign.doc.fileDigest='0'.repeat(64);assert.equal((await take(foreign)).length,0);
 fresh.unit.tr='使用者改譯';assert.equal(result[0].current(),false);
});
