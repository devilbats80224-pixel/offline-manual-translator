// Native original fixture only: one complete source reading, two physical
// members. Existing body, output, primary authority and learning stay intact.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyFo32CompleteConditionFixture({doc,args,token,proof}){
 const section=args.section,indices=[7,8],expected='c5b806cab3c802c9d1e3719d30bb8c7a7a2198eb745c1258f016d2b7754e6a7c';
 assert.equal(proof.affected,2);assert.deepEqual(proof.affectedRows.map(x=>x.index),indices);assert.equal(proof.readings.length,1);
 const [reading]=proof.readings;assert.equal(H(reading.source),'7c3cb7b0b3b4feec0574489ab404c8a564b2f9d4aca7ad1e5b4aaf6b626f4078');assert.equal(H(reading.target),expected);
 assert.equal(reading.source,indices.map(i=>section.units[i].text).join(' '));assert.ok(printedNumericInvariant(reading.source,reading.target).exact);assert.deepEqual(translationIssues(reading.source,reading.target,true),[]);
 assert.equal(reading.paintAuthority,false);assert.equal(reading.ownerApproved,false);assert.equal(reading.automaticStore,false);
 assert.equal(readPublicReconstructedPrimaryGroups(proof,{edition:args.edition,section,sections:doc.sections}),null);assert.equal(sealPublicReconstructedBodyDocument(token,doc.sections),false);
 let negatives=0;
 for(const index of [...indices,indices[0]-1,indices[1]+1]){
  const u=section.units[index],orig=u.orig;u.orig='foreign';try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{u.orig=orig;}
 }
 const clone={...section,units:section.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))},sections=doc.sections.slice();sections[section.p-1]=clone;
 const restoredArgs={...args,raw:structuredClone(args.raw),section:clone,sections};
 const restoredToken=await preparePublicReconstructedBodyReading(restoredArgs),restored=readPublicReconstructedBodyReading(restoredToken);
 assert.equal(restored?.readings[0].targetSHA,expected);
 const companion=clone.units.splice(indices[1],1)[0];assert.equal(await preparePublicReconstructedBodyReading(restoredArgs),null);clone.units.splice(indices[1],0,companion);negatives++;
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>=0&&b>a);
 let revision=0,override=false;
 const ctx={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+args.edition,scopeFor:()=> 'fab',sourceConflictFor:()=>false,findScopedCorrection:()=>override?'explicit correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading:()=>null};
 const run=new Function(...Object.keys(ctx),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(ctx));
 for(const [s,graph,t] of [[section,doc.sections,token],[clone,sections,restoredToken]]){
  const body={label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.orig)},job={doc:{fileDigest:args.edition,sections:graph,publicReconstructedBodyReadingAt:p=>p===section.p?readPublicReconstructedBodyReading(t):null},sections:[body]};
  const before=H(JSON.stringify(body)),card=await run(job,body);assert.ok(card?.current());assert.deepEqual(card.section.result.map(H),[expected]);assert.equal(H(JSON.stringify(body)),before);
  const tail=body.result.pop();assert.equal(await run(job,body),null);body.result.push(tail);negatives++;
  override=true;assert.equal(await run(job,body),null);override=false;negatives++;
  revision++;assert.equal(card.current(),false);negatives++;
 }
 return {groups:1,negatives};
}
