// Actual exact repeated final wipe groups. The four original primary
// caption readings keep their exact member identities and placement holds.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading,clearPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {printedNumericInvariant,printedNumericTokens} from '../src/printed-literal-policy.mjs';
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
const H=x=>createHash('sha256').update(x).digest('hex'),edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';
const scopes=new Map([[4,[[12],null,'16ecd9771e13f67fe5870a841d48f001799782e30e0df1083dc971fd769881f0']],[5,[[6,7],12,'4668b9b24b45f96e926a57649878fd7516a167e3e3242e5341b5790c16e2ccce']],[6,[[6],10,'aff10e31b9f98c3cc14cd8d62a60bf42d48040a8d7f7473b0d02d3da089d0e72']],[7,[[6,7],10,'b78daeb61671e1d03537f3763de24b6098a6b2e499f657d0ba29bc1a878a9d88']],[8,[[7,8],18,'0ca123d6751650a6319b1f6021d974b4418405f7cb6fd000c200430eb7150b8f']]]);
export async function verifyFo14FinalWipeSourceFixture({doc,args,token,proof}){
 const page=args.section.p,scope=scopes.get(page);if(args.edition!==edition||!scope)return {groups:0,negatives:0};
 const [indices,primaryIndex,targetSHA]=scope,s=args.section,g=catalog.find(x=>x.edition===edition&&x.page===page),mixed=primaryIndex!==null,reading=proof.readings.at(-1),source=indices.map(i=>s.units[i].text).join(' ');
 assert.equal(proof.readings.length,mixed?2:1);assert.deepEqual(proof.affectedRows.map(x=>x.index),mixed?[primaryIndex,...indices]:indices);
 assert.equal(reading.source,source);assert.equal(reading.targetSHA,targetSHA);assert.equal(H(reading.target),targetSHA);assert.ok(printedNumericInvariant(source,reading.target).exact);
 assert.deepEqual(translationIssues(source,reading.target,true),[]);assert.match(reading.target,/直到擦拭布上沒有可見殘留物/u);assert.equal(reading.paintAuthority,false);assert.equal(reading.ownerApproved,false);assert.equal(reading.automaticStore,false);
 assert.equal(sealPublicReconstructedBodyDocument(token,doc.sections),mixed);
 const originalPrimary=readPublicReconstructedPrimaryGroups(proof,{edition,section:s,sections:doc.sections});
 if(mixed){assert.equal(originalPrimary.length,1);assert.equal(originalPrimary[0].member,0);assert.deepEqual(originalPrimary[0].rows.map(r=>r.index),[primaryIndex]);assert.equal(proof.readings[0].targetSHA,g.members[0].targetSHA);}
 else assert.equal(originalPrimary,null);
 const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,doc.fileDigest),resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)}),lexical=source=>catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolution);
 assert.ok([...indices.map(i=>s.units[i].text),source].every(t=>!lexical(t)));
 let negatives=0;
 const exactCode=(await readFile(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const entry=q=>mixed?q.finalWipeSupplement:q.members[0];
 for(const mutate of [q=>{if(mixed)delete q.finalWipeSupplement;else delete q.finalWipeReview;},q=>{entry(q).target=entry(q).target.replace('沒有可見殘留物','仍有可見殘留物');entry(q).targetSHA=H(entry(q).target);},q=>{entry(q).target=entry(q).target.replace('HT5790S-EHS','HT5790S');entry(q).targetSHA=H(entry(q).target);},q=>{if(mixed)entry(q).affected[0].index=primaryIndex;else q.affected[0].index=11;}]){
  const altered=structuredClone(catalog),q=altered.find(x=>x.edition===edition&&x.page===page);mutate(q);
  const api=new Function('catalog','printedNumericInvariant','printedNumericTokens','translationIssues',exactCode+';return {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument};')(altered,printedNumericInvariant,printedNumericTokens,translationIssues);
  const t=await api.preparePublicReconstructedBodyReading(args);
  if(mixed){const old=api.readPublicReconstructedBodyReading(t);assert.ok(old);assert.deepEqual(old.readings,proof.readings.slice(0,1));assert.ok(api.sealPublicReconstructedBodyDocument(t,doc.sections));assert.deepEqual(api.readPublicReconstructedPrimaryGroups(old,{edition,section:s,sections:doc.sections}),originalPrimary);}
  else assert.equal(t,null);negatives++;
 }
 for(const i of [...indices,indices[0]-1,indices.at(-1)+1]){const u=s.units[i],old=u.orig;u.orig='foreign';try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{u.orig=old;}}
 const clone={...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b})),put(v){this.tr=v;}}))},sections=doc.sections.slice();sections[page-1]=clone;
 const restoredArgs={...args,raw:structuredClone(args.raw),section:clone,sections},restoredToken=await preparePublicReconstructedBodyReading(restoredArgs);
 assert.equal(readPublicReconstructedBodyReading(restoredToken)?.readings.at(-1)?.targetSHA,targetSHA);
 assert.equal(sealPublicReconstructedBodyDocument(restoredToken,sections),mixed);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>=0&&b>a);
 let revision=0,correction=null;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+edition,scopeFor:()=> 'fab',sourceConflictFor:lexical,findScopedCorrection:(_c,_scope,source)=>source===correction?'explicit correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading};
 const run=new Function(...Object.keys(bindings),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 for(const [section,graph,t] of [[s,doc.sections,token],[clone,sections,restoredToken]]){
  const d={fileDigest:edition,sections:graph,publicReconstructedBodyReadingAt:p=>p===page?readPublicReconstructedBodyReading(t):null},body={label:section.label,lines:section.units.map(u=>u.text),result:section.units.map(u=>u.orig)},job={doc:d,sections:[body]};
  let pending=[];
  if(mixed){const gs=readPublicReconstructedPrimaryGroups(d.publicReconstructedBodyReadingAt(page),{edition,section,sections:graph}),phrase=await preparePublicTechnicalPhrasePage(d,section,{overridden:u=>u.text===correction||!!lexical(u.text)});
   pending=gs.flatMap(g=>g.rows.map(r=>({u:section.units[r.index],reading:publicTechnicalPhraseReading(phrase,section.units[r.index])})));assert.equal(pending.length,1);assert.ok(commitPublicPrimaryBodyReadings(phrase,pending));body.result[primaryIndex]=pending[0].reading.text;}
  try{
   const before=H(JSON.stringify(body)),card=await run(job,body);assert.ok(card?.current());assert.deepEqual(card.section.result.map(H),[targetSHA]);assert.equal(H(JSON.stringify(body)),before);
   correction=section.units[indices[0]].text;revision++;assert.equal(card.current(),false);assert.equal(await run(job,body),null);assert.ok(pending.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));correction=null;negatives++;
   const tail=body.result.pop();assert.equal(await run(job,body),null);body.result.push(tail);negatives++;
  }finally{for(const x of pending)clearPublicPrimaryBodyReading(x.u);}
 }
 return {groups:1,negatives};
}
