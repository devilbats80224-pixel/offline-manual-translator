// Reuse the existing official Fo10 one-open source parser; no additional
// raw/operator extraction, model, browser or page render.
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading} from '../src/public-technical-phrases.mjs';
import {parseGlossary,nativeParagraphMemberEstablished} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {pendingOrdinaryReconstructedPrimaryPages,ordinaryReconstructedPrimaryPagesCurrent} from '../src/ordinary-reviewed-group-source-plan.mjs';
export function createFo10PrimaryReadinessFixture({source,edition,sections,OPS}){
 const tokens=new Map(),pack=packs.find(x=>x.rawSHA===edition),prior=readEarlyBundledDraft({sha:edition,bytes:source.length,recipe:pack.recipe}),wanted=new Set([2,5]),body=structuredClone(prior.body),doc={fileDigest:edition,sections,lazyNativeGeometry:true,scannedPages:[],renderComparison(){throw Error('source only, no raster');},publicReconstructedBodyReadingAt:p=>readPublicReconstructedBodyReading(tokens.get(p))};
 return {async observe(p,got){if(!wanted.has(p))return;const t=await preparePublicReconstructedBodyReading({source,edition,pageCount:sections.length,raw:got.raw,section:got.extracted.section,sections,operatorList:got.list,OPS});assert.ok(t);tokens.set(p,t);},async verify(){
  assert.deepEqual(pendingOrdinaryReconstructedPrimaryPages({doc,prior}),[]); // both independently installed exact current targets
  const historicalTarget='使用沾濕的 UltraSOLV® 海綿預擦拭減速柱，去除任何鬆動的沉積物或剝落碎片。視需要繼續在去離子水（DI water）容器中重新沾濕 UltraSOLV® 海綿。';
  assert.notEqual(prior.body[1].result[12],historicalTarget);
  const historicalP5='在去離子水容器內沾濕 360 Grit Diamond ScrubPAD 鑽石研磨墊，使用上述相同技術重新刷洗減速柱所有區域（視需要清除 ScrubPAD 研磨墊附著的沉積物），著重於減速柱上沉積物累積較多及難以觸及的區域（見圖 11）。';
  const restored=prior.body[4].result[4];assert.notEqual(restored,historicalP5);prior.body[4].result[4]=historicalP5;try{assert.deepEqual(pendingOrdinaryReconstructedPrimaryPages({doc,prior}),[5]);}finally{prior.body[4].result[4]=restored;}const activeP5=body[4].result[4];assert.ok(ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:wanted}),'independently approved exact retained source reading needs no redundant primary preflight');
  body[4].result[4]=historicalP5;try{assert.equal(ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:wanted}),false,'actual old alternate target cannot release readiness');}finally{body[4].result[4]=activeP5;}
  doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
  for(const t of tokens.values())assert.ok(sealPublicReconstructedBodyDocument(t,sections));
  const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:true}).terms;
  assert.equal(profile,'fab');assert.equal(scope,null);
  for(const [page,i,expected] of [[2,12,'96aa3edaf8e46d8690a56160229d7d0a4e9efac643277892e67ad53e15625bfd'],[5,4,'76907a1ac23764bfefce11a1ec022662d44df7d2461e97482fd73cdfd326db2b']]){
   const s=sections[page-1],u=s.units[i],lines=s.units.map(x=>x.text),ctx={maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:true,nativePageLines:lines,documentDigest:edition,sourcePage:page,nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view,nativeDocumentRef:doc,nativeSectionRef:s,sourceOrdinal:i};
   if(page===2){assert.equal(await nativeParagraphMemberEstablished(u.text,terms,ctx),true,'same approved semantic source now available');
   assert.equal(await nativeParagraphMemberEstablished(u.text,terms,{...ctx,equivalentPrimaryTarget:'另一個譯文'}),true,'different semantic target still competes');}
   const token=await preparePublicTechnicalPhrasePage(doc,s,{terms,overridden:()=>false,legacyBlocked:()=>false,legacyEstablished:(x,equivalentPrimaryTarget)=>nativeParagraphMemberEstablished(x.text,terms,{...ctx,equivalentPrimaryTarget})}),r=publicTechnicalPhraseReading(token,u);
   assert.equal(r?.targetSHA,expected,'actual current independent source group');assert.equal(prior.body[page-1].result[i],r.text,'restored exact target must not be treated as pending');assert.equal(r.primaryOnly,true);assert.equal(r.paintAuthority,false);if(page===2)assert.equal(await nativeParagraphMemberEstablished(u.text,terms,{...ctx,equivalentPrimaryTarget:r.text}),false);body[page-1].result[i]=r.text;
  }
  assert.ok(ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:wanted}),'verified current reading releases its own gate');
  const target=body[1].result[12];body[1].result[12]=historicalTarget;assert.equal(ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:wanted}),false);
  // The independently available supplemental conditional reading must stay
  // usable if its native primary was not committed. A copied receipt cannot
  // grant that display path; mandatory p5 still requires its exact target.
  body[1].result[12]=body[1].lines[12];assert.ok(ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:wanted}));
  const read=doc.publicReconstructedBodyReadingAt;doc.publicReconstructedBodyReadingAt=p=>p===2?{...read(p)}:read(p);assert.equal(ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages:wanted}),false);doc.publicReconstructedBodyReadingAt=read;body[1].result[12]=target;
  assert.equal(ordinaryReconstructedPrimaryPagesCurrent({doc:{...doc,fileDigest:'f'.repeat(64)},prior,body,pages:wanted}),false);
  return {sourceOnly:true,pending:[],current:[2,5],paintAuthority:false};
 }};
}
