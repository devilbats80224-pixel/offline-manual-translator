// Actual fixed public complete supplier clauses, reading only. No original
// text bundled and no broad maintenance-context or learning exemption.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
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
export const outcomeScopes=Object.freeze([{"id":"foamtec-12","edition":"1d868d583cf795292b20658601aab07d0e36960c072ca77d3ed3755e3b4338f4","page":7,"index":16,"sourceSHA":"ef223cbe5a56936adf39da0c0f9215e8e720ccdea40c0e4b1d86e771be4ea286","targetSHA":"17d6e226db4c3614afe110ce4b762497201dc5f31330fa3ba0a75d4e7f339217","prevSHA":"f02ddd14f7ac2d4dbd1b350c8d62a4b817c3409b5caa6c5778c6fb4c1c93bccc","nextSHA":"d2d8bef7c963d807cb488431515407774cd0da5153209aa88b7fa63085da3973"},{"id":"foamtec-27","edition":"9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784","page":6,"index":20,"sourceSHA":"d2216f974a1abd79ca77e0ccd82352796156e25ede3ec160c54e4802e292bbb0","targetSHA":"17d6e226db4c3614afe110ce4b762497201dc5f31330fa3ba0a75d4e7f339217","prevSHA":"c3287bb866bab89d8e06cabd782e061b0d28548aa8006644b0df52da3135660f","nextSHA":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},{"id":"foamtec-03","edition":"7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451","page":9,"index":6,"sourceSHA":"6f94252304b6d64ae63865e00e5a4d44d3a9252096d8a471cde315f1f1c72e1e","targetSHA":"e68ca3bcbe618d4b84eb54c203710683e434b696d339ba6d53df8508c50358d0","prevSHA":"ce9855320dd458f6e6f48dec6b7c8b3253eee95ad944ba9aeba228e7b1dcbdd2","nextSHA":"868208961f63463b5b2cd61eec33eeffdfa71f41719bdff9a8c93a0eee2be9a6"}].map(Object.freeze));
export async function verifyConsumableOutcomeSourceFixture({doc,args,token,proof}){
 const {edition,section:s}=args,q=outcomeScopes.find(x=>x.edition===edition&&x.page===s.p);
 if(!q)return {groups:0,negatives:0};
 const i=q.index,source=s.units[i].text,reading=proof.readings.find(r=>r.sourceSHA===q.sourceSHA);
 assert.ok(reading);assert.equal(H(source),q.sourceSHA);assert.equal(H(s.units[i-1]?.text??''),q.prevSHA);assert.equal(H(s.units[i+1]?.text??''),q.nextSHA);
 assert.equal(H(reading.target),q.targetSHA);assert.ok(proof.affectedRows.some(r=>r.index===i&&r.sourceSHA===q.sourceSHA));
 assert.ok(printedNumericInvariant(source,reading.target).exact);assert.deepEqual(translationIssues(source,reading.target,true),[]);
 assert.equal(reading.paintAuthority,false);assert.equal(reading.ownerApproved,false);assert.equal(reading.automaticStore,false);
 assert.equal(readPublicReconstructedPrimaryGroups(proof,{edition,section:s,sections:doc.sections}),null);
 const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,edition),resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(edition)}),lexical=t=>catalogConflict(t,catalogue)??scopedLexicalConflict(t,resolution);
 assert.equal(Boolean(lexical(source)),false);
 let negatives=0;
 for(const idx of [i-1,i,i+1].filter(idx=>s.units[idx])){const u=s.units[idx],old=u.orig;u.orig='foreign';try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{u.orig=old;}}
 const box=s.units[i].boxes[0],x=box.x;box.x+=.001;try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{box.x=x;}
 assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);negatives++;
 const clone={...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))},sections=doc.sections.slice();sections[s.p-1]=clone;
 const restored=await preparePublicReconstructedBodyReading({...args,raw:structuredClone(args.raw),section:clone,sections});
 assert.equal(readPublicReconstructedBodyReading(restored)?.readings.find(r=>r.sourceSHA===q.sourceSHA)?.targetSHA,q.targetSHA);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>=0&&b>a);
 let revision=0,correction=null;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+edition,scopeFor:()=> 'fab',sourceConflictFor:lexical,findScopedCorrection:(_c,_scope,t)=>t===correction?'explicit correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading};
 const run=new Function(...Object.keys(bindings),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 for(const [section,graph,t] of [[s,doc.sections,token],[clone,sections,restored]]){
  const d={fileDigest:edition,sections:graph,publicReconstructedBodyReadingAt:p=>p===s.p?readPublicReconstructedBodyReading(t):null},body={label:section.label,lines:section.units.map(u=>u.text),result:section.units.map(u=>u.orig)},job={doc:d,sections:[body]};
  const before=H(JSON.stringify(body)),card=await run(job,body);assert.ok(card?.current());assert.ok(card.section.result.map(H).includes(q.targetSHA));assert.equal(H(JSON.stringify(body)),before);
  correction=source;revision++;assert.equal(card.current(),false);assert.equal(await run(job,body),null);correction=null;negatives++;
  const tail=body.result.pop();assert.equal(await run(job,body),null);body.result.push(tail);negatives++;
 }
 return {groups:1,negatives};
}
