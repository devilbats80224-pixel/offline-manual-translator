import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {parseGlossary,glossarySeed,renderText} from '../src/core.mjs';
import {readMaintenanceMethodContinuation} from '../src/maintenance-method-continuation.mjs';
import {resolveRetainedKnownBodyReading} from '../src/retained-missing-body-reading.mjs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
const rows=[['foamtec-07',1,15],['foamtec-10',7,9],['foamtec-25',8,5],['foamtec-26',1,15],['foamtec-29',8,7]];
const fixture=(id,page,ordinal)=>{const p=packs.find(q=>q.id===id),b=p.body[page-1],section=structuredClone(p.nativeSkeleton[page-1]),doc={fileDigest:p.rawSHA,sections:Array.from({length:p.pages},(_,k)=>k===page-1?section:{p:k+1,units:[]})},unit=section.units[ordinal],owner={owner:{role:'native-extraction-source-items-only',sourceSHA:sha(unit.orig),geometrySHA:sha('isolated owner')},current:()=>true};
return {job:{doc},doc,section,ordinal,unit,owner,terms:parseGlossary(glossarySeed),context:{maintenanceContext:true,nativePageLines:b.lines,documentDigest:p.rawSHA,sourcePage:page,sourceOrdinal:ordinal,allowInstructionRetry:false,allowSentenceRetry:false},revisionKey:'test',excluded:false,installedSourceCurrent:()=>true,current:()=>true,ordinary:true};};
test('actual five complete maintenance sources use shared grammar and current lexical projection without model',async()=>{
 for(const [id,p,i] of rows){const f=fixture(id,p,i),source=f.unit.orig,raw=readMaintenanceMethodContinuation(source);assert.ok(raw,id+' source grammar');
  const r=await resolveRetainedKnownBodyReading(f);assert.ok(r,id+' current reading');
  assert.ok(printedNumericInvariant(source,r.text).exact);assert.ok(conditionScreen(source,r.text));assert.ok(exactBrandOrder(source,r.text));assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  assert.equal(readMaintenanceMethodContinuation(source+' unrelated incomplete instruction'),null);
  const wrong=fixture(id,p,i);wrong.owner.current=()=>false;assert.equal(await resolveRetainedKnownBodyReading(wrong),null);
 }
 const f=fixture('foamtec-10',7,6);assert.equal(await resolveRetainedKnownBodyReading(f),null,'incomplete Foam Wiper owner stays a whole-source group');
});

test('same generic summarized quantitative grammar applies outside the specific editions, while unknown material and partial instructions stay held',()=>{
 assert.match(readMaintenanceMethodContinuation('4+ hours using DI water & IPA with 220+ wipes'),/4 小時以上.*220 片以上/u);
 assert.match(readMaintenanceMethodContinuation('8 HOURS, TWO TECHS, using ScotchBrite®, DI water, 170+ wipes & IPA'),/8 小時、兩名技術員.*170 片以上/u);
 assert.equal(readMaintenanceMethodContinuation('4+ hours using unknown liquid & IPA with 220+ wipes'),null);
 assert.equal(readMaintenanceMethodContinuation('When wiping hard to reach areas with MiraSWABS® is complete, saturate a MiraWIPES® with IPA'),null);
});
test('historical special member must be exact current standalone and respect owner/context revocation',async()=>{
 const f=fixture('foamtec-07',1,15);f.section.units[14].orig=f.section.units[14].text='Foreign neighbor';
 assert.equal(await resolveRetainedKnownBodyReading(f),null);
 const strict=fixture('foamtec-07',1,15);strict.ordinary=false;assert.equal(await resolveRetainedKnownBodyReading(strict),null);
 const custom=fixture('foamtec-25',8,5);Object.defineProperty(custom.terms,'userKeys',{value:new Set(['ipa'])});assert.equal(await resolveRetainedKnownBodyReading(custom),null);
});
