// Exact current independently reviewed complete source-only groups.
// Called inside the existing fixed-public native page fixture (no duplicate
// document load, no model, no raster or owner/primary/paint claim).
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups} from '../src/public-reconstructed-body-reading.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const edition='74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c';
const expected=new Map([
 [3,[[[18,19],'f0f116ad183ca1c8d21231099b4815d222d7d743d435891bfdf250ae3cfb6863'],[[28,29],'677a808292337dcb2982e717a1f22d9cd8569c84b6ba71e635abde36597e0518']]],
 [4,[[[17,18,19],'a3a968ed715ac636ec84d5e269d412288a995dd88fa49b865ca4b50c68acfb88']]],
 [5,[[[20,21],'5eb674a16df426a71496267e434bbc45c5e9e6baec71993245d6027dac7f6661']]],
 [7,[[[23,24],'8b453e81d07d296a1453aa984b641ee076bce0a6442b0f13bdb4b15c94e01ed1'],[[27,28],'9025a9ce0af48c08c5e7530f6fd93a2add9f58f38efb2be15f71d17f0251d6bd'],[[29],'9abc93db7b5247d4f8acb2fae2c52a904c481cb9b571068a9e7fbc7ffb1a4f57'],[[30,31],'c89f709c9612b734d0c203b233fbc32a89cc256ab7fc63a7c3202495b8799226'],[[37,38],'e78c726cdfea3247095cc7c17a03daab83aac08a8c5ebfca3fcbc00931246b02']]]
]);
export async function verifyYaleGroupedReadingPage({args,token,proof,entry}){
 if(args.edition!==edition||!expected.has(args.section.p))return {groups:0,negatives:0};
 const chosen=expected.get(args.section.p),old=args.section.p===4?4:0,newMembers=entry.members.slice(old),newReadings=proof.readings.slice(old);
 assert.equal(entry.nativeGroups,true);assert.equal(entry.primaryGroups,undefined);
 assert.equal(newMembers.length,chosen.length);assert.equal(newReadings.length,chosen.length);
 assert.equal(readPublicReconstructedPrimaryGroups(proof,{edition,section:args.section,sections:args.sections}),null);
 // The previously reviewed adjacent valley group is still exactly the same
 // four member roles and hashes, including three retained old target pins.
 if(old){
  const legacy=[
   [10,'fdf9eaa4f026614a703d0e77e1c266bf89e8f6bae4111bd34d7e615cc9e5c6ea',null,'6f518271beb3ffea929c5c8e72ddc287115c83406cfa0a780a90fbc6a02eb08f'],
   [11,'aa73859d63079cb94fd8e1d52e2b7d6f9e3eb780f794a6957b2a716f71eaf6df','ab35662eec308f62ef4de837cd4d9bfe96733e29aacdf96344603b1569b96c06',undefined],
   [12,'0d180ec8749ee61f59f9f60b4354265d6a0d303e9e8055f3ef2b6103227622d4',null,'d5ee3423a052fa12ff197affc4d3375d4049c2fd28d40ecc33ca51d457939e81'],
   [13,'bb66c4ddeb7a4bb0bd306f44b45acca626d30bcea5f7d91ec4d6bd8fa70a05a9',null,'4d865c965c80d70ebfc104aab719445957eac38f7045772b2cd6ca0b281cb5b7']
  ];
  assert.deepEqual(entry.members.slice(0,4).map(m=>[m.index,m.sourceSHA,m.targetSHA,m.retainTargetSHA]),legacy);
  assert.deepEqual(proof.readings.slice(0,4).map(m=>[m.index,m.sourceSHA,m.targetSHA,m.retainTargetSHA??undefined]),legacy);
 }
 let negatives=0;
 for(const [k,[indices,targetSHA]] of chosen.entries()){
  const m=newMembers[k],r=newReadings[k],native=indices.map(i=>args.section.units[i]);
  assert.deepEqual(m.nativeIndices??[m.index],indices);assert.equal(H(native.map(u=>u.text).join(' ')),m.sourceSHA);
  assert.equal(r.sourceSHA,m.sourceSHA);assert.equal(H(r.target),targetSHA);assert.deepEqual(translationIssues(r.source,r.target,true),[]);
  assert.equal(r.sourceOnly,true);assert.equal(r.paintAuthority,false);assert.equal(r.ownerApproved,false);assert.equal(r.automaticStore,false);
  const last=native.at(-1),text=last.text;last.text=last.orig='foreign';
  assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);last.text=last.orig=text;negatives+=2;
 }
 assert.ok(readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading(args)));
 return {groups:chosen.length,negatives};
}
