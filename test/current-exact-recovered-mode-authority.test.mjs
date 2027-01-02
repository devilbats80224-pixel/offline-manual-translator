import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import catalogue from '../src/known-recovered-retained-reading-catalog.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const pack=JSON.parse(readFileSync(new URL('../src/public-draft-result-pack.json',import.meta.url)));
const oxs=pack.find(d=>d.rawSHA.startsWith('74e510104'));
const source=readFileSync(new URL('../src/native-split-clip-runtime.mjs',import.meta.url),'utf8');
const selection=source.slice(source.indexOf('if(requiredRetainedReading){'),source.indexOf('if(!relation&&hasReviewedMergedOwnerVariant'));
const select=new Function('ordinaryRetainedReading','requiredRetainedReading','exactReviewedReconstructedContext','compatibleExactRecoveredTerms','prepareExactRecoveredRetainedBodyReading','token','doc','page','unit','terms','context','current','source','relation','let archiveReading=null;'+selection+'return {archiveReading,relation};');
test('actual OXS native pinned current originals select the same exact approved target before provider in both modes',()=>{
 for(const ordinal of [0,9,11]){
  const raw=oxs.body[0].lines[ordinal],pin=catalogue.witnessedRecords.find(r=>r[0]===oxs.rawSHA&&r[1]===1&&r[2]===ordinal),approved=readAcceptedPageAssociation({edition:oxs.rawSHA,page:1,kind:'body',source:raw}),positive=readPositiveApprovedSense(raw,{edition:oxs.rawSHA,page:1,kind:'body'});
  assert.equal(pin[4],H(raw));assert.equal(approved.targetSHA,pin[6]);assert.equal(positive.scope,'exact-source-origin');assert.equal(positive.targetSHA,pin[6]);assert.equal(H(catalogue.targets[pin[6]]),pin[6]);
  const token={},unit={orig:raw},doc={fileDigest:oxs.rawSHA},terms=new Map(),context={},current=()=>true;
  const old={text:'舊候選',targetSHA:H('舊候選')};let calls=0;
  const issue=({token:t,doc:d,page:p,unit:u,currentOriginOnly})=>{calls++;assert.equal(t,token);assert.equal(d,doc);assert.equal(p,1);assert.equal(u,unit);assert.equal(currentOriginOnly,mode!==true);return {text:approved.translation,targetSHA:approved.targetSHA,current,sourceApprovedExactOrigin:true,sourceOnly:true,paintAuthority:false,saveAuthority:false};};
  for(var mode of [true,false]){
   const good=select(mode,null,()=>true,()=>true,issue,token,doc,1,unit,terms,context,current,raw,old);
   assert.equal(good.relation.text,approved.translation);assert.equal(good.relation.retainedReadingOnly,true);assert.equal(good.relation.paintAuthority,false);assert.equal(good.relation.saveAuthority,false);
   assert.equal(select(mode,null,()=>false,()=>true,issue,token,doc,1,unit,terms,context,current,raw,old).relation,old);
   assert.equal(select(mode,null,()=>true,()=>false,issue,token,doc,1,unit,terms,context,current,raw,old).relation,old);
  }
  assert.equal(calls,2);
 }
});
test('SOP mode asks for current original only, not historic archive approval',()=>{
 const old={targetSHA:H('合法其他關係')};
 let called=0;
 const got=select(false,null,()=>true,()=>true,opts=>{called++;assert.equal(opts.currentOriginOnly,true);return null;},{},{},1,{},new Map(),{},()=>true,'unverified',old);
 assert.equal(called,1);assert.equal(got.archiveReading,null);assert.equal(got.relation,old);
});
