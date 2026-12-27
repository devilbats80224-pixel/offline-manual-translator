import {compileReconstructedFixture} from './source-extraction-closure.mjs';
// Actual fixed source groups: whole reading only, no independent fragment
// promotion, native placement, owner/TM, or visual acceptance.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {printedNumericInvariant,printedNumericTokens} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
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
 assert.equal(g.nativeGroups,true);assert.ok(!Object.hasOwn(g,'primaryGroups'));
 const joinedPair=g.edition.startsWith('91eb5db3')&&page===6,expectedIndices=joinedPair?[9,11,...indices]:indices;
 // Independently reviewed, disjoint original singleton sharing this page.
 // Keep the old non-Chinese group oracle exact, and require the new source
 // owner/target explicitly rather than merely increasing aggregate counts.
 const supplement=edition==='f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04'&&page===1?{
  index:14,sourceSHA:'aefbd053fb31c52f1ac9483c5f162d7aa38b05bdb8f0d6f8f66139f5a78a5d77',targetSHA:'fb2e54037e3f97d4203c9e8ebb4b3b36b477ae217d6cd2deccd9c7dbfaffd26b'
 }:null;
 const expectedRows=[...g.affected,...(supplement?[{index:supplement.index,sourceSHA:supplement.sourceSHA}]:[])];
 assert.deepEqual(g.affected.map(r=>r.index),expectedIndices);assert.equal(proof.affected,expectedRows.length);
 assert.deepEqual(proof.affectedRows.map(({index,sourceSHA})=>({index,sourceSHA})),expectedRows.map(({index,sourceSHA})=>({index,sourceSHA})));
 const baseTargets=g.members.map(r=>r.targetSHA),expectedTargets=[...baseTargets,...(supplement?[supplement.targetSHA]:[])];
 assert.equal(baseTargets.length,joinedPair?3:1);assert.deepEqual(proof.readings.map(r=>r.targetSHA),expectedTargets);
 const joinedAlias=joinedPair||rawStart!==undefined;
 assert.deepEqual(proof.readings.filter(r=>r.reviewedCompleteNativeGroup).map(r=>r.targetSHA),[...(joinedAlias?[targetSHA]:[]),...(supplement?[supplement.targetSHA]:[])]);
 if(joinedAlias){const r=proof.readings.find(r=>r.targetSHA===targetSHA);assert.equal(r.reviewedAssociationRequired,true);assert.equal(r.paintAuthority,false);assert.equal(r.automaticStore,false);}
 if(supplement){const r=proof.readings.at(-1);assert.equal(H(s.units[supplement.index].text),supplement.sourceSHA);assert.equal(H(r.source),supplement.sourceSHA);assert.equal(H(r.target),supplement.targetSHA);assert.equal(r.paintAuthority,false);assert.equal(r.ownerApproved,false);assert.equal(r.automaticStore,false);}

 const reading=proof.readings.find(r=>r.targetSHA===targetSHA),member=g.members.find(r=>r.targetSHA===targetSHA),parts=indices.map(i=>s.units[i].text),source=parts.join(' ');
 assert.equal(reading.source,source);assert.equal(H(source),member.sourceSHA);assert.equal(H(reading.target),targetSHA);assert.equal(reading.targetSHA,targetSHA);
 let projected=source,negatives=0;
 if(supplement){
  // Existing independently reviewed Fo22 whole source remains the only
  // exact target. Its source uppercase brand and canonical Chinese-reading
  // brand must satisfy both screens; no duplicate target is imported.
  assert.equal(H(source),'4110373007692b56148b5e97f805089dc5460c608f997377bbe6ba4e80e349a8');
  assert.equal(acceptsApprovedBrandText(source,reading.target),true);
  assert.equal(exactBrandOrder(source,reading.target),true);
  const foreign=source.replace('SCOTCH-BRITE™','SCOTCH-BRIT™');assert.notEqual(foreign,source);
  assert.equal(exactBrandOrder(foreign,reading.target),false);negatives++;
 }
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
 const compile=await compileReconstructedFixture();
 const ownMember=q=>q.members.find(r=>r.targetSHA===targetSHA);const mutate=[q=>ownMember(q).nativeIndices.pop(),q=>ownMember(q).target+=' 800 Grit',q=>q.affected[1].index=q.affected[0].index];
 if(rawStart!==undefined){mutate.push(q=>delete q.raisedDegreeNativeGroup,q=>q.raisedDegreeNativeGroup=false,q=>{q.members[0].target=q.members[0].target.replace(temp+'°C',temp+'°F');q.members[0].targetSHA=H(q.members[0].target);});}
 for(const m of mutate){const altered=structuredClone(catalog),record=altered.find(x=>x.edition===edition&&x.page===page);m(record);
  const bad=compile(altered).preparePublicReconstructedBodyReading;assert.equal(await bad(args),null);negatives++;}
 // Observed source drift revokes the old reviewed supplement, even if
 // original bytes are restored. Only a freshly re-proved original may
 // participate in the combined display oracle.
 if(supplement){assert.ok(!readPublicReconstructedBodyReading(token)?.readings.some(r=>r.targetSHA===supplement.targetSHA));negatives++;}
 const freshToken=await preparePublicReconstructedBodyReading(args);const freshProof=readPublicReconstructedBodyReading(freshToken);assert.deepEqual(freshProof?.readings.map(r=>r.targetSHA),expectedTargets);
 if(joinedAlias){
  const {readReviewedCompleteNativeAssociations}=await import('../src/public-reconstructed-body-reading.mjs');
  const {detectAutomaticMemoryScopeForDocument}=await import('../src/automatic-translation-memory.mjs');
  const {bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs');
  const {bindNativeRaisedDegreeDocument}=await import('../src/native-raised-degree-groups.mjs');
  const {prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading}=await import('../src/source-semantic-group.mjs');
  const {prepareNativeMainBodyProjection}=await import('../src/native-main-body-projection.mjs');
  const {prepareReviewedClosedFragmentGroup,closedPublisherCaptionMember}=await import('../src/native-closed-caption-group.mjs');
  const {nativeParagraphMemberEstablished}=await import('../src/core.mjs');
  const {maintenanceContext}=await import('../src/translation-quality.mjs');
  const coverageDoc={...doc,renderComparison(){throw Error('source-only fixture');},nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest),publicReconstructedBodyReadingAt:p=>p===page?freshProof:null};
  if(!Array.isArray(coverageDoc.scannedPages)&&doc.sections.every(s=>s.units.length))coverageDoc.scannedPages=[];
  bindNativeRaisedDegreeDocument(coverageDoc);
  const profile=detectDocumentProfile(coverageDoc.sections),scope=detectAutomaticMemoryScopeForDocument(coverageDoc,profile),current=readReviewedCompleteNativeAssociations(freshProof,{doc:coverageDoc,page,profile,scope}).find(r=>r.reading.targetSHA===targetSHA);
  assert.ok(current?.current(),'original native whole association');assert.deepEqual(current.ordinals,indices);assert.equal(current.joinedNativeAliasRole,rawStart!==undefined?'raised-celsius-native-v1':'reviewed-joined-native-procedure-v1');
  assert.equal(current.paintAuthority,false);assert.equal(current.automaticStore,false);
  const terms=resolution.terms,lookup=prepareReviewedCompleteNativeAssociations(coverageDoc,page-1,{profile,scope,terms,current:()=>true,blocked:x=>!!lexical(x)}),group=reviewedNativeCompleteGroupsForPage(coverageDoc,page-1,lookup).find(q=>q.source===source);
  assert.ok(group,'original whole reading accepted under current glossary');
  const lines=s.units.map(u=>u.text),context={documentDigest:edition,sourcePage:page,nativePageLines:lines,nativeDocumentRef:coverageDoc,nativeSectionRef:s,nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view,maintenanceContext:maintenanceContext(lines),documentScope:scope};
  const fragment=rawStart!==undefined?await prepareReviewedClosedFragmentGroup({doc:coverageDoc,group,context,terms,current:()=>true}):null;
  if(rawStart!==undefined){assert.ok(fragment?.current());assert.deepEqual(group.members.map(m=>closedPublisherCaptionMember(fragment,s.units[m.ordinal])),indices.map(()=>true));}
  const established=[];for(const m of group.members){const u=s.units[m.ordinal];if(!fragment||!closedPublisherCaptionMember(fragment,u))established.push(await nativeParagraphMemberEstablished(u.text,terms,{...context,sourceOrdinal:m.ordinal}));}
  if(joinedPair){
   // Actual full native context still exposes an independently established
   // member. The current catalogue-equivalent whole association is valid,
   // but must NOT override separate existing reading or be counted as main.
   assert.ok(established.some(Boolean),'Fo29 current independent-member hold');
   assert.ok(indices.every(i=>s.units[i].tr===null));
  }else{
   assert.ok(!established.some(Boolean),'unrelated independent prose must remain held');
  const whole=await translateNativeContinuedParagraph(group,coverageDoc,{current:()=>true,maintenance:true,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,reviewedContext:context,translate:()=>{throw Error('No model inference for reviewed original');},accept:()=>true});
  assert.ok(whole);assert.equal(H(whole.text),targetSHA);assert.ok(commitContinuedParagraphReading(whole,coverageDoc,()=>true));
  const body={label:s.label,lines,result:lines.slice(),unresolved:lines.map((_x,i)=>indices.includes(i))},main=prepareNativeMainBodyProjection({doc:coverageDoc,body,records:[whole],current:()=>true});
  assert.ok(main?.current());assert.equal(H(main.result[indices[0]]),targetSHA);assert.ok(indices.slice(1).every(i=>main.result[i]===''));assert.deepEqual(main.raw,body.result);assert.ok(indices.every(i=>s.units[i].tr===null));
  if(rawStart!==undefined)assert.equal(main.groups[0].closedFragmentRole,'raised-celsius-native-v1');
  }
 }
 const clone={...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))},sections=doc.sections.slice();sections[page-1]=clone;
 const restoredArgs={...args,raw:structuredClone(args.raw),section:clone,sections},restoredToken=await preparePublicReconstructedBodyReading(restoredArgs);
 assert.equal(readPublicReconstructedBodyReading(restoredToken)?.readings.find(r=>r.targetSHA===targetSHA)?.targetSHA,targetSHA);
 // A plain clone does not carry the private original native owner token.
 // Its independently established legacy group stays available, but the
 // original-owner-only supplement must not be manufactured from clone data.
 assert.deepEqual(readPublicReconstructedBodyReading(restoredToken)?.readings.map(r=>r.targetSHA),baseTargets);
 if(joinedAlias){assert.ok(!readPublicReconstructedBodyReading(restoredToken)?.readings.some(r=>r.targetSHA===targetSHA&&r.reviewedAssociationRequired));negatives++;}
 if(supplement)negatives++;
 const removed=clone.units.splice(indices.at(-1),1)[0];assert.equal(await preparePublicReconstructedBodyReading(restoredArgs),null);clone.units.splice(indices.at(-1),0,removed);negatives++;
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>=0&&b>a);
 let revision=0,correction=null;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+edition,scopeFor:()=> 'fab',sourceConflictFor:lexical,findScopedCorrection:(_c,_scope,source)=>source===correction?'explicit correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading:()=>null};
 const run=new Function(...Object.keys(bindings),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 for(const [section,graph,t,targets] of [...(joinedAlias?[]:[[s,doc.sections,freshToken,expectedTargets]]),[clone,sections,restoredToken,baseTargets]]){
  const body={label:section.label,lines:section.units.map(u=>u.text),result:section.units.map(u=>u.orig)},job={doc:{fileDigest:edition,sections:graph,publicReconstructedBodyReadingAt:p=>p===page?readPublicReconstructedBodyReading(t):null},sections:[body]};
  const before=H(JSON.stringify(body)),card=await run(job,body);assert.ok(card?.current());assert.deepEqual(card.section.result.map(H),targets);assert.equal(H(JSON.stringify(body)),before);
  correction=section.units[indices[0]].text;revision++;assert.equal(card.current(),false);assert.equal(await run(job,body),null);correction=null;negatives++;
  const tail=body.result.pop();assert.equal(await run(job,body),null);body.result.push(tail);negatives++;
 }
 return {groups:1,negatives};
}
