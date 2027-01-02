import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeTemperatureRangeSource} from '../src/native-temperature-range-source.mjs';
import {extractNativePdfPageText,readNativeAuthoredProseUnit,readNativeRecoveredLegacyOwnerMap} from '../src/native-page-text.mjs';
import {nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import pins from '../src/exact-authored-temperature-range-pins.json' with {type:'json'};
import {readExactAuthoredTailVariant,verifyCurrentAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';
import {readEarlyBundledDraft,readBundledNativeSkeleton,readBundledDraftResult,retainedInstalledBodyDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
const target='將蝕刻腔室加熱器設定降至 35°C 至 40°C。',source='Reduce ETCH chamber heater settings to 35°C to 40°C';
const view={rotation:0,width:612,height:792,transform:[1,0,0,-1,0,792],viewBox:[0,0,612,792]};
const run=(str,x,y,w,h=12,hasEOL=true,fontName='neighbor')=>({str,dir:'ltr',transform:[h,0,0,h,x,y],width:w,height:h,fontName,hasEOL});
function fixture(pin){return {items:[run('Step 2:',54,620,40),...pin.rawRuns.map(r=>({...structuredClone(r),fontName:'range'})),run('Step 3:',54,500,40)]};}
const extract=async raw=>(await extractNativePdfPageText({pg:{rotate:0},raw,view,p:2,OPS:{}})).section;
test('one genuine adjacent raised Celsius range is a complete native physical source owner; both printed measurements and no duplicate rows',async()=>{
 for(const pin of pins){const raw=fixture(pin),range=nativeTemperatureRangeSource(raw.items.slice(1,6));assert.equal(range.source,source);assert.deepEqual(range.temperatures,['35','40']);
  const section=await extract(raw),i=section.units.findIndex(u=>u.orig===source);assert.equal(i,1);assert.deepEqual(section.units.map(u=>u.orig),['Step 2:',source,'Step 3:']);assert.deepEqual(nativeOwnedLineIndicesForPage(section,i,raw),[[1,2,3,4,5]]);assert.ok(readNativeAuthoredProseUnit(section,section.units[i])?.current());
  const old=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(old?.current());assert.deepEqual(old.legacy.units.map(u=>u.orig),['Step 2:','Reduce ETCH chamber heater settings to 35','o','C to 40','o','C','Step 3:']);assert.deepEqual(old.map([0]),[0]);assert.equal(old.map([1]),null);assert.deepEqual(old.map([6]),[2]);assert.equal(readApprovedDomainRelation(source,section.units.map(x=>x.orig)),target);
  raw.items[4].transform[4]++;assert.equal(readNativeAuthoredProseUnit(section,section.units[i]),null);
 }
});
test('no source-only temperature grouping for foreign, disconnected, invalid, independently positioned or nonthermal five-run text',async()=>{
 for(const mutate of [a=>a[1].str='Inspect the part model 35',a=>a[2].str='O',a=>a[4].str='O',a=>a[3].str='F to 40',a=>a[5].str='F',a=>a[4].fontName='other',a=>a[4].transform[4]+=3,a=>a[3].transform[5]+=3,a=>a[4].hasEOL=true,a=>a.splice(4,0,run('Foreign',410,400,40)),a=>a.splice(4,0,run(' ',410,400,5,12,false,'range'))]){
  const raw=fixture(pins[0]);mutate(raw.items);assert.equal(nativeTemperatureRangeSource(raw.items.slice(1,6)),null);assert.equal((await extract(raw)).units.some(u=>u.orig===source),false);
 }
});
test('three actual edition pins preserve immutable historic fragments, restore one current complete source range and deny prior page archive authority',async()=>{
 for(const pin of pins){const p=packs.find(x=>x.rawSHA===pin.edition),old=JSON.stringify(p),v=readExactAuthoredTailVariant(p,2);assert.ok(v);assert.equal(v.body.lines[8],source);assert.equal(v.body.result[8],target);assert.equal(v.section.units.length,p.nativeSkeleton[1].units.length-4);assert.equal(v.paintAuthority,false);assert.equal(v.saveAuthority,false);assert.equal(v.automaticStore,false);
  const args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),skeleton=await readBundledNativeSkeleton(prior.lazySource,args);assert.ok(skeleton.sections);assert.equal(prior.body[1].result[8],target);assert.deepEqual(skeleton.sections[1],v.section);assert.equal(retainedInstalledBodyDraft(prior,p.rawSHA,2,8,source)?.target,target);const independentlyInstalled=['foamtec-31','foamtec-32','foamtec-34'].includes(pin.id);assert.equal(prior.completedFramePages?.includes(2)??false,independentlyInstalled);
  if(independentlyInstalled){const body=prior.body[1],image=prior.images[1],frame=await readBundledCompletedVisualFrame(prior,2,{body,image,geometry:v.section.view,current:()=>true});assert.ok(frame?.current());assert.ok(readVerifiedInstalledVisualArchive(frame,{page:2,body,image}));assert.equal(frame.saveAuthority,false);assert.equal(frame.paintAuthority,false);const wrong=structuredClone(body);wrong.result[8]='其他設定';assert.equal(readVerifiedInstalledVisualArchive(frame,{page:2,body:wrong,image}),null);if(pin.id==='foamtec-34'){assert.equal(frame.afterSHA,'ff7bca601ff80c2c5efe9a55774824d2a9671cbdfac6f373801d92d69ff89e93');assert.equal(frame.graphicRows.length,1);}}
  const origin=verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages),actual=readBundledDraftResult({origin,sections:skeleton.sections,recipe:p.recipe});assert.ok(actual);assert.equal(actual.body[1].result[8],target);assert.equal(readBundledDraftResult({origin,sections:p.nativeSkeleton,recipe:p.recipe}),null);
  for(const bad of [x=>x.rawBytes++,x=>x.nativeSkeleton[1].units[8].boxes[0].x++,x=>x.body[1].result[9]='O',x=>x.body[1].lines[10]='C to 50']){const copy=structuredClone(p);bad(copy);assert.equal(readExactAuthoredTailVariant(copy,2),null);}
  assert.equal(verifyCurrentAuthoredTailVariant({edition:p.rawSHA,page:2,raw:{items:pin.rawRuns},section:v.section}),false);assert.equal(JSON.stringify(p),old);
 }
});
