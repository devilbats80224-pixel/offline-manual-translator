import test from 'node:test';import assert from 'node:assert/strict';
import pin from '../src/exact-authored-clock-source-pin.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import camera from '../src/current-camera-source-corrections.json' with {type:'json'};
import {isPdfAuthoredAdjacentClock} from '../src/pdf-grouping.mjs';
import {extractNativePdfPageText,readNativePreClockOwnerMap,readNativeAuthoredProseUnit} from '../src/native-page-text.mjs';
import {nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
import {readExactAuthoredTailVariant,verifyCurrentAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {readEarlyBundledDraft,readBundledNativeSkeleton,readBundledDraftResult,retainedInstalledBodyDraft} from '../src/reviewed-results-pack.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
const raw=(str,x,y,w,h,fontName,hasEOL=false)=>({str,dir:'ltr',width:w,height:h,transform:[h||10.02,0,0,h||10.02,x,y],fontName,hasEOL});
const view={rotation:0,width:612,height:792,transform:[1,0,0,-1,0,792],viewBox:[0,0,612,792]};
const {inlineClock:c}=pin;
const source='Diamond ScrubPAD & UltraSOLV® Sponge ONLY products used for scrub portion of PM. Note time: 10:06';
const fixture=()=>({items:[raw('Diamond ScrubPAD & UltraSOLV®',47.099556,105.119496,169.92,10.02,'regular',true),raw('Sponge ONLY products used for scrub',47.099838,92.939788,190.727694,10.02,'regular',true),raw('portion of PM.',47.099838,80.819596,70.489698,10.02,'regular'),{...structuredClone(c.prior),fontName:'bold'},...c.between.map(x=>({...structuredClone(x),fontName:'bold'})),{...structuredClone(c.clock),fontName:'bold'},raw('Less than 1 hour to complete scrub',47.099982,68.639688,197.96013,10.02,'bold')]});
const extract=async raw=>(await extractNativePdfPageText({pg:{rotate:0},raw,view,p:4,OPS:{}})).section;
test('current authored Note time owns the actual adjacent clock on its line, while separate maintenance statement keeps own source',async()=>{
 const q=fixture(),items=q.items;assert.ok(isPdfAuthoredAdjacentClock(items[3],items[5],{between:[items[4]]}));const section=await extract(q);assert.deepEqual(section.units.map(x=>x.orig),[source,'Less than 1 hour to complete scrub']);assert.deepEqual(nativeOwnedLineIndicesForPage(section,0,q),[[0],[1],[2,3,5]]);assert.ok(readNativeAuthoredProseUnit(section,section.units[0])?.current());const old=readNativePreClockOwnerMap(q,section);assert.ok(old?.current());assert.deepEqual(old.legacy.units.map(u=>u.orig),[source.slice(0,-6),'Less than 1 hour to complete scrub']);assert.equal(old.map([0]),null);assert.deepEqual(old.map([1]),[1]);assert.equal(readApprovedDomainRelation(source,section.units.map(u=>u.orig)),pin.target);
 for(const change of [a=>a[5].str='99:06',a=>a[5].str='10:66',a=>a[5].fontName='foreign',a=>a[5].transform[5]+=4,a=>a[5].transform[4]+=30,a=>a[4].hasEOL=true,a=>a[3].str='Model:',a=>a[4].str='Other',a=>a[3].hasEOL=true,a=>a[4].fontName='foreign']){const x=fixture();change(x.items);assert.equal(isPdfAuthoredAdjacentClock(x.items[3],x.items[5],{between:[x.items[4]]}),false);assert.equal((await extract(x)).units.some(u=>u.orig===source),false);}
 raw(q.items[5].str,0,0,1,1,'x');q.items[5].transform[4]++;assert.equal(readNativeAuthoredProseUnit(section,section.units[0]),null);
});
test('actual Fo32 exact source edition restores current complete native note and independent repeated photo camera clock without granting old frame custody',async()=>{
 const p=packs.find(x=>x.rawSHA===pin.edition),before=JSON.stringify(p),v=readExactAuthoredTailVariant(p,4);assert.ok(v);assert.equal(v.body.lines[17],source);assert.equal(v.body.result[17],pin.target);assert.equal(v.section.units.length,19);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);
 const image=camera.entries.find(x=>x.sourceRecord.edition===pin.edition&&x.sourceRecord.page===4);assert.equal(image.sourceRecord.sourceReviewEvidence.actualCameraOwners[3].originalLiteral,'10:06');assert.equal(image.sourceRecord.sourceReviewEvidence.actualCameraOwners[3].xref,13);assert.equal(image.sourceRecord.sourceReviewEvidence.actualCameraOwners[3].operatorIndex,418);assert.equal(p.images[3].lines[3],'10:06');
 const args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),skeleton=await readBundledNativeSkeleton(prior.lazySource,args);assert.deepEqual(skeleton.sections[3],v.section);assert.equal(prior.body[3].result[17],pin.target);assert.equal(retainedInstalledBodyDraft(prior,p.rawSHA,4,17,source)?.target,pin.target);assert.equal(prior.completedFramePages?.includes(4)??false,false);assert.ok(prior.images[3].lines.includes('10:06'));
 const origin=verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages);assert.ok(readBundledDraftResult({origin,sections:skeleton.sections,recipe:p.recipe}));assert.equal(readBundledDraftResult({origin,sections:p.nativeSkeleton,recipe:p.recipe}),null);
 for(const mutate of [x=>x.rawBytes++,x=>x.nativeSkeleton[3].units[17].boxes[2].x++,x=>x.body[3].result[17]+='錯']){const q=structuredClone(p);mutate(q);assert.equal(readExactAuthoredTailVariant(q,4),null);}
 assert.equal(verifyCurrentAuthoredTailVariant({edition:p.rawSHA,page:4,raw:{items:[]},section:v.section}),false);assert.equal(JSON.stringify(p),before);
});
