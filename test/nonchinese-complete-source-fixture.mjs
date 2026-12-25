// Actual fixed source groups: whole reading only, no independent fragment
// promotion, native placement, owner/TM, or visual acceptance.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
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
const H=x=>createHash('sha256').update(x).digest('hex');
const scopes=[
 ['f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04',1,[18,19],'a232c55df5cb6fa962216cf8bd5f1d16c853f6ba699819e17de87192f8932b21'],
 ['91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4',6,[14,15,16],'674c0ecf3ef53d9baa02f89d2bbd32efbb21758b54cc447a30d5873ac20f5e31'],
 ['5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7',2,[7,8,9],'548d4f60647554dc09930e92d96dd4c8bf7e15c3d1194d3841fa40ecbd7c70c1',21,'390'],
 ['5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7',5,[14,15,16,17],'6e3dded45458c89b5f4275d810931547ff2c5424600ed25ef7cd6a2121cda547',68,'38']
];
export const completeNonChineseSourceEdition=edition=>scopes.some(x=>x[0]===edition);
export async function verifyNonChineseCompleteSourceFixture({doc,args,token,proof}){
 const scope=scopes.find(x=>x[0]===args.edition&&x[1]===args.section.p);
 if(!scope)return {groups:0,negatives:0};
 const [edition,page,indices,targetSHA,rawStart,temp]=scope,s=args.section,g=catalog.find(x=>x.edition===edition&&x.page===page);
 assert.equal(g.nativeGroups,true);assert.ok(!Object.hasOwn(g,'primaryGroups'));const joinedPair=g.edition.startsWith('91eb5db3')&&page===6;const expectedIndices=joinedPair?[9,11,...indices]:indices;assert.equal(proof.affected,expectedIndices.length);assert.deepEqual(proof.affectedRows.map(x=>x.index),expectedIndices);assert.equal(proof.readings.length,joinedPair?3:1);
 const reading=proof.readings.find(r=>r.targetSHA===targetSHA),member=g.members.find(r=>r.targetSHA===targetSHA),parts=indices.map(i=>s.units[i].text),source=parts.join(' ');
 assert.equal(reading.source,source);assert.equal(H(source),member.sourceSHA);assert.equal(H(reading.target),targetSHA);assert.equal(reading.targetSHA,targetSHA);
 let projected=source,negatives=0;
 if(rawStart!==undefined){
  const [base,raised,suffix]=args.raw.items.slice(rawStart,rawStart+3);
  assert.ok(base.str.endsWith(temp)&&raised.str==='o'&&suffix.str.startsWith('C.'));
  assert.ok(raised.height<base.height&&raised.transform[5]>base.transform[5]&&Math.abs(suffix.transform[5]-base.transform[5])<.001);
  assert.ok(parts[0].endsWith(temp)&&parts[1]==='o'&&parts[2].startsWith('C.'));
  projected=[parts[0]+'°'+parts[2],...parts.slice(3)].join(' ');
  assert.equal(printedNumericInvariant(source,reading.target).exact,false);
  assert.equal(printedNumericInvariant(projected,reading.target.replace(temp+'°C',temp+'°F')).exact,false);
  const baseline=raised.transform[5];raised.transform[5]=base.transform[5];try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{raised.transform[5]=baseline;}
 }
 assert.ok(printedNumericInvariant(projected,reading.target).exact);assert.deepEqual(translationIssues(projected,reading.target,true),[]);assert.equal(reading.paintAuthority,false);assert.equal(reading.ownerApproved,false);assert.equal(reading.automaticStore,false);
 assert.equal(readPublicReconstructedPrimaryGroups(proof,{edition,section:s,sections:doc.sections}),null);assert.equal(sealPublicReconstructedBodyDocument(token,doc.sections),false);
 const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,doc.fileDigest),resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)}),lexical=source=>catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolution);
 assert.ok([...parts,source].every(t=>!lexical(t)));
 for(const i of [...indices,indices[0]-1,indices.at(-1)+1]){
  const u=s.units[i],old=u.orig;u.orig='foreign';try{assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);negatives+=2;}finally{u.orig=old;}
 }
 const exactCode=(await readFile(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const ownMember=q=>q.members.find(r=>r.targetSHA===targetSHA);const mutate=[q=>ownMember(q).nativeIndices.pop(),q=>ownMember(q).target+=' 800 Grit',q=>q.affected[1].index=q.affected[0].index];
 if(rawStart!==undefined){mutate.push(q=>delete q.raisedDegreeNativeGroup,q=>q.raisedDegreeNativeGroup=false,q=>{q.members[0].target=q.members[0].target.replace(temp+'°C',temp+'°F');q.members[0].targetSHA=H(q.members[0].target);});}
 for(const m of mutate){const altered=structuredClone(catalog),record=altered.find(x=>x.edition===edition&&x.page===page);m(record);
  const bad=new Function('catalog','printedNumericInvariant','printedNumericTokens','translationIssues',exactCode+';return preparePublicReconstructedBodyReading;')(altered,printedNumericInvariant,printedNumericTokens,translationIssues);assert.equal(await bad(args),null);negatives++;}
 const clone={...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))},sections=doc.sections.slice();sections[page-1]=clone;
 const restoredArgs={...args,raw:structuredClone(args.raw),section:clone,sections},restoredToken=await preparePublicReconstructedBodyReading(restoredArgs);
 assert.equal(readPublicReconstructedBodyReading(restoredToken)?.readings.find(r=>r.targetSHA===targetSHA)?.targetSHA,targetSHA);
 const removed=clone.units.splice(indices.at(-1),1)[0];assert.equal(await preparePublicReconstructedBodyReading(restoredArgs),null);clone.units.splice(indices.at(-1),0,removed);negatives++;
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>=0&&b>a);
 let revision=0,correction=null;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+edition,scopeFor:()=> 'fab',sourceConflictFor:lexical,findScopedCorrection:(_c,_scope,source)=>source===correction?'explicit correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading:()=>null};
 const run=new Function(...Object.keys(bindings),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 for(const [section,graph,t] of [[s,doc.sections,token],[clone,sections,restoredToken]]){
  const body={label:section.label,lines:section.units.map(u=>u.text),result:section.units.map(u=>u.orig)},job={doc:{fileDigest:edition,sections:graph,publicReconstructedBodyReadingAt:p=>p===page?readPublicReconstructedBodyReading(t):null},sections:[body]};
  const before=H(JSON.stringify(body)),card=await run(job,body);assert.ok(card?.current());assert.deepEqual(card.section.result.map(H),proof.readings.map(r=>r.targetSHA));assert.equal(H(JSON.stringify(body)),before);
  correction=section.units[indices[0]].text;revision++;assert.equal(card.current(),false);assert.equal(await run(job,body),null);correction=null;negatives++;
  const tail=body.result.pop();assert.equal(await run(job,body),null);body.result.push(tail);negatives++;
 }
 return {groups:1,negatives};
}
