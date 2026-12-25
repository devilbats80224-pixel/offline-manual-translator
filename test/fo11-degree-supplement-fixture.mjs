// Actual fixed original reading only. The existing two BOM placement
// contracts are checked independently and are never enlarged by this clause.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading,clearPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {dualBomCanonicalGroups} from '../src/public-dual-bom-descriptor.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const indices=[9,10,11,12,13],expected='8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592';
export async function verifyFo11DegreeSupplementFixture({doc,args,token,proof}){
 const section=args.section,entry=catalog.find(g=>g.edition===args.edition&&g.page===section.p);
 assert.equal(proof.affected,16);assert.deepEqual(proof.affectedRows.map(r=>r.index),[17,18,19,20,21,22,...indices,15,3,4,5,6]);assert.equal(proof.readings.length,5);
 const wipeTarget='b2df8c49a4eb128605113f7ab0037b5bbe5df458482d89c3c32b53cf030dd4af',nitrideTarget='c252e1e3d92f8a98c43df446cbcf1699f88436b7da225615508275a2456cde47';assert.equal(proof.readings[3].targetSHA,wipeTarget);assert.equal(proof.readings[4].targetSHA,nitrideTarget);
 const extra=proof.readings[2],parts=indices.map(i=>section.units[i].text),projected=[parts[0],parts[1]+'°'+parts[3],parts[4]].join(' ');
 assert.equal(extra.source,parts.join(' '));assert.equal(H(extra.source),'22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b');assert.equal(H(projected),'c43df67eabec0d5a4a0ac78e8593fe7bb92cc4455988a65f5b67b52f1150cf1c');
 assert.equal(extra.targetSHA,expected);assert.equal(H(extra.target),expected);assert.equal(printedNumericInvariant(extra.source,extra.target).exact,false);assert.ok(printedNumericInvariant(projected,extra.target).exact);
 assert.deepEqual(translationIssues(projected,extra.target,true),[]);
 for(const bad of [extra.target.replace('65°C','65°F'),extra.target.replace('65°C','66°C'),extra.target+' 360 Grit'])assert.equal(printedNumericInvariant(projected,bad).exact,false);assert.equal(extra.paintAuthority,false);assert.equal(extra.ownerApproved,false);assert.equal(extra.automaticStore,false);
 assert.ok(sealPublicReconstructedBodyDocument(token,doc.sections));const primary=readPublicReconstructedPrimaryGroups(proof,{edition:args.edition,section,sections:doc.sections});assert.ok(dualBomCanonicalGroups(primary));
 let negatives=0;
 // Preserving an exact old reading under a changed supplemental record is
 // not success for the new clause. The original primary group remains exact.
 const exactCode=(await readFile(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const badCases=[
  q=>delete q.supplementalNativeGroup,q=>q.supplementalNativeGroup.affected.pop(),q=>q.supplementalNativeGroup.affected[0]=null,
  q=>q.supplementalNativeGroup.affected[0].index=17,q=>q.supplementalNativeGroup.affected[1].sourceSHA='0'.repeat(64),
  q=>q.supplementalNativeGroup.projectedSourceSHA='0'.repeat(64),q=>q.supplementalNativeGroup.sourceSHA='0'.repeat(64),
  q=>q.supplementalNativeGroup.target=q.supplementalNativeGroup.target.replace('65°C','65°F'),
  q=>{q.supplementalNativeGroup.target=q.supplementalNativeGroup.target.replace('65°C','65°F');q.supplementalNativeGroup.targetSHA=H(q.supplementalNativeGroup.target);},
  q=>q.supplementalNativeGroup.target+=' 360 Grit',
  q=>q.supplementalNativeGroup.target=q.supplementalNativeGroup.target.replace('HT4536D-10','HT4540S-10')
 ];
 for(const mutate of badCases){
  const altered=structuredClone(catalog),changed=altered.find(g=>g.edition===args.edition&&g.page===1);mutate(changed);
  const api=new Function('catalog','printedNumericInvariant','translationIssues',exactCode+';return {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument};')(altered,printedNumericInvariant,translationIssues);
  const oldToken=await api.preparePublicReconstructedBodyReading(args),old=api.readPublicReconstructedBodyReading(oldToken);assert.ok(old);assert.deepEqual(old.readings,[...proof.readings.slice(0,2),...proof.readings.slice(3)]);assert.deepEqual(old.affectedRows,[...proof.affectedRows.slice(0,6),...proof.affectedRows.slice(11)]);
  assert.ok(api.sealPublicReconstructedBodyDocument(oldToken,doc.sections));assert.deepEqual(api.readPublicReconstructedPrimaryGroups(old,{edition:args.edition,section,sections:doc.sections}),primary);negatives++;
 }
 // Actual typography changed to a baseline letter; the full original
 // source graph rejects the entire token, not a hypothetical degree guess.
 const raise=args.raw.items[43],baseline=raise.transform[5];raise.transform[5]=args.raw.items[42].transform[5];try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{raise.transform[5]=baseline;}
 const old=section.units[11].orig;section.units[11].orig='o changed';try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{section.units[11].orig=old;}
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>=0&&b>a);
 let revision=0,correction=null;
 const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,args.edition);
 const resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(args.edition)});
 const lexical=source=>catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolution);
 assert.ok([...parts,extra.source].every(source=>!lexical(source)));
 const ctx={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+args.edition,scopeFor:()=> 'fab',sourceConflictFor:lexical,findScopedCorrection:(_c,_scope,source)=>source===correction?'explicit correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading};
 const run=new Function(...Object.keys(ctx),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(ctx));
 const clone={...section,units:section.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b})),put(v){this.tr=v;}}))},sections=[clone],restoredArgs={...args,raw:structuredClone(args.raw),section:clone,sections},restoredToken=await preparePublicReconstructedBodyReading(restoredArgs);
 assert.ok(restoredToken);assert.ok(sealPublicReconstructedBodyDocument(restoredToken,sections));
 for(const [s,graph,t] of [[section,doc.sections,token],[clone,sections,restoredToken]]){
  const d={fileDigest:args.edition,sections:graph,publicReconstructedBodyReadingAt:p=>p===1?readPublicReconstructedBodyReading(t):null},body={label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.orig)},job={doc:d,sections:[body]};
  const groups=readPublicReconstructedPrimaryGroups(d.publicReconstructedBodyReadingAt(1),{edition:args.edition,section:s,sections:graph});assert.ok(dualBomCanonicalGroups(groups));
  const phrase=await preparePublicTechnicalPhrasePage(d,s,{overridden:u=>u.text===correction||!!lexical(u.text)});
  const pending=groups.flatMap(g=>g.rows.map(r=>({u:s.units[r.index],reading:publicTechnicalPhraseReading(phrase,s.units[r.index])})));
  assert.equal(pending.length,6);assert.ok(commitPublicPrimaryBodyReadings(phrase,pending));
  for(const g of groups)for(const r of g.rows)body.result[r.index]=r.target;
  try{
   const before=H(JSON.stringify(body)),card=await run(job,body);assert.ok(card?.current());assert.deepEqual(card.section.result.map(H),[expected,wipeTarget,nitrideTarget]);assert.equal(H(JSON.stringify(body)),before);
   correction=s.units[indices[0]].text;revision++;assert.equal(card.current(),false);assert.equal(await run(job,body),null);assert.ok(pending.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));correction=null;negatives++;
   const tail=body.result.pop();assert.equal(await run(job,body),null);body.result.push(tail);negatives++;
   revision++;assert.equal(card.current(),false);negatives++;
  }finally{for(const x of pending)clearPublicPrimaryBodyReading(x.u);}
 }
 return {groups:1,negatives};
}
