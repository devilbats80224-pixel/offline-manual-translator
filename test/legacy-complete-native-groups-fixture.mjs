// Real original legacy whole-target groups: no model, paint or durable DB.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from '../src/public-reconstructed-body-reading.mjs';
import {nativeSemanticGroupsForPage,preferReviewedNativeCompleteOverlap,prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading} from '../src/source-semantic-group.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,historyAssociationEvidence} from '../src/translation-time-association.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import catalogue from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import currentGroups from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {verifyNativeMainBodyProjectionSource} from './native-main-body-projection-source-fixture.mjs';
import {bindNativeParagraphPhysicalReading,readReviewedNativeParagraphAdaptiveOwner} from '../src/native-paragraph-physical-runtime.mjs';
import {prepareDisplayBoundPageOmission} from '../src/pdf-native-scoped-omission.mjs';
import {proveNativeOriginalResourcePreservation} from '../src/native-original-resource-preservation.mjs';

const H=x=>createHash('sha256').update(x).digest('hex');
const cases=new Map([['foamtec-33',['92a46c41']],['asml-cornell-stepper-training',['9c4d6187','465c2045','23f12ecf']],['foamtec-26',['98bfc86f']],['foamtec-22',['41103730']],['foamtec-27',['ab3c88c8','2d4431cf']],['foamtec-21',['8b459e85']],['foamtec-23',['d1413bf8']]]);
export async function verifyLegacyCompleteNativeGroupsFixture(root,{appSource=null}={}){
 const manifestBytes=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifestBytes),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const manifest=JSON.parse(manifestBytes),total={groups:0,provider:0,associationReadback:0,negative:0};
 for(const [id,expected] of cases){
  const bytes=new Uint8Array(await readFile(path.join(root,'fixtures',id+'.pdf'))),edition=H(bytes),original=manifest.rows.find(r=>r.id===id);assert.equal(edition,original.sha256);assert.equal(bytes.length,original.bytes);
  const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,sections=[],raws=[],tokens=new Map();
   for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();raws.push(raw);sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);}
   const doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('no paint');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition),publicReconstructedBodyReadingAt:p=>readPublicReconstructedBodyReading(tokens.get(p))};
   const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),facts=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:facts,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}).terms;
   const found=[];
   for(const g of catalogue.filter(g=>g.edition===edition&&g.legacyCompleteGroups)){
    const p=g.page,s=sections[p-1],originalArgs={source:bytes,edition,pageCount:pdf.numPages,raw:raws[p-1],section:s,sections},token=await preparePublicReconstructedBodyReading(originalArgs);assert.ok(token,id+":"+p+" current source association");tokens.set(p,token);
    const originalProof=readPublicReconstructedBodyReading(token);for(const pin of g.legacyCompleteGroups)assert.equal(originalProof.readings.filter(r=>r.sourceSHA===pin.sourceSHA).length,1,id+':'+p+':'+pin.sourceSHA);
    const copiedSection={...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))},copiedSections=sections.slice();copiedSections[p-1]=copiedSection;
    const copiedToken=await preparePublicReconstructedBodyReading({...originalArgs,section:copiedSection,sections:copiedSections,raw:structuredClone(raws[p-1])});
    const copiedProof=readPublicReconstructedBodyReading(copiedToken);for(const pin of g.legacyCompleteGroups)assert.ok(!copiedProof?.readings.some(r=>r.sourceSHA===pin.sourceSHA));total.negative++;
    let blocked=null;const args={profile,scope,terms,current:()=>true,blocked:t=>t===blocked},lookup=prepareReviewedCompleteNativeAssociations(doc,p-1,args),groups=reviewedNativeCompleteGroupsForPage(doc,p-1,lookup),readings=[],currentTargets=new Map();
    for(const pin of g.legacyCompleteGroups){
     const group=groups.find(x=>H(x.source)===pin.sourceSHA);assert.ok(group,pin.sourceSHA.slice(0,8));
     // Actual current source rejected by the generic local renderer in the
     // fixed51 Preview run: an equally sized generic group must not shadow
     // the independently reviewed complete target for its identical owner.
     let chosen=group;
     // The independently reviewed current source may now be one complete
     // native paragraph, rather than the older split owner. The original
     // reconstruction above is still checked; the current output must
     // follow the actual current reviewed owner, not its obsolete wording.
     const currentPins=currentGroups.pages.filter(q=>q.edition===edition&&q.page===p).flatMap(q=>q.groups??[]).filter(q=>q.sourceSHA===pin.sourceSHA&&q.singleMemberMainRole==='closed-paragraph-v1'&&q.rows.length===1&&q.rows[0].sourceSHA===pin.sourceSHA);
     assert.ok(currentPins.length<=1);
     const activePin=currentPins[0]??pin;
     if(activePin!==pin){
      assert.equal(H(activePin.target),activePin.targetSHA);
      assert.equal(H(s.units[activePin.rows[0].index].orig),pin.sourceSHA);
      assert.equal(group.members.length,1);
      assert.equal(group.members[0].ordinal,activePin.rows[0].index);
      assert.equal(group.source,s.units[group.members[0].ordinal].orig);
     }
     currentTargets.set(pin.sourceSHA,activePin.targetSHA);
     if(activePin===pin&&['465c2045','23f12ecf'].includes(pin.sourceSHA.slice(0,8))){
      const generic=nativeSemanticGroupsForPage(doc,p-1).find(x=>x.role==='native-continued-paragraph'&&H(x.source)===pin.sourceSHA);
      assert.ok(generic);assert.deepEqual(generic.members,group.members);
      let calls=0;const selected=[generic];
      await preferReviewedNativeCompleteOverlap(doc,p-1,selected,lookup,async()=>{calls++;return false;});
      assert.equal(calls,1);assert.equal(selected[0],generic);
      for(const forged of [[{...generic}],[generic,generic]]){calls=0;await preferReviewedNativeCompleteOverlap(doc,p-1,forged,lookup,async()=>{calls++;return true;});assert.equal(calls,0);}
      const staleLookup=prepareReviewedCompleteNativeAssociations(doc,p-1,args),stale=[generic];
      await preferReviewedNativeCompleteOverlap(doc,p-1,stale,staleLookup,async()=>{blocked=group.source;return true;});blocked=null;assert.equal(stale[0],generic);assert.equal(staleLookup.active.find(x=>x.reading.sourceSHA===pin.sourceSHA).current(),false);
      calls=0;await preferReviewedNativeCompleteOverlap(doc,p-1,selected,lookup,async()=>{calls++;return true;});assert.equal(calls,1);assert.equal(selected[0].role,'native-reviewed-complete-reading');assert.equal(H(selected[0].source),pin.sourceSHA);
      chosen=selected[0];const selectedReading=await translateNativeContinuedParagraph(chosen,doc,{current:()=>true,translate:()=>{throw Error('reviewed target must not invoke provider');},reviewedProfile:profile,reviewedScope:scope,reviewedTerms:terms,maintenance:true});assert.equal(H(selectedReading.text),activePin.targetSHA);
      total.negative+=4;
     }
     const reading=await translateNativeContinuedParagraph(chosen,doc,{current:()=>true,translate:()=>{total.provider++;throw Error('approved group must not invoke model');},reviewedProfile:profile,reviewedScope:scope,reviewedTerms:terms,maintenance:true});
     assert.ok(reading);assert.equal(H(reading.text),activePin.targetSHA);assert.ok(commitContinuedParagraphReading(reading,doc,()=>true));assert.ok(currentApprovedCommittedParagraphReading(reading,doc,p));assert.equal(currentApprovedCommittedParagraphReading({...reading},doc,p),null);
     assert.deepEqual(group.members.map(m=>m.ordinal),activePin.rows.map(r=>r.index));readings.push(reading);total.groups++;found.push(pin.sourceSHA.slice(0,8));total.negative++;
     await verifyNativeMainBodyProjectionSource({doc,section:s,reading,sourceBytes:bytes,appSource});
     // Actual reviewed 197-slot page: old ordinary transaction refuses;
     // same private current group uses existing exact ordered chunks.
     if(pin.sourceSHA==='23f12ecfc919ca36a59c4449ac10ce1237af029d961573589bce29c4691565ac'){
      const body={lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text),unresolved:s.units.map(()=>true)},physical=bindNativeParagraphPhysicalReading({doc,reading,body,current:()=>true}),owner=readReviewedNativeParagraphAdaptiveOwner(physical,doc);assert.ok(owner?.prepareCompleteRawOmission);
      const targets=owner.ordinals.flatMap(i=>s.units[i].boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]}))),open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS,...extra}),args={source:bytes,sourceSha:edition,pageNumber:p,displayRotation:0,open,OPS,current:()=>true};
      const oldStages=[];assert.equal(await prepareDisplayBoundPageOmission({...args,targets,onStage:i=>oldStages.push(i)}),null);assert.equal(oldStages.at(-1),'raw-slot-budget');
      for(const [rows,isolatedIndex] of [[targets,undefined],[[targets[0]],0]]){
       const q=await owner.prepareCompleteRawOmission({...args,targets:rows,...(isolatedIndex===undefined?{}:{isolatedIndex})});assert.ok(q);assert.deepEqual(q.binding.rawSlotChunkCounts,[192,5]);assert.equal(q.binding.paintAuthority,false);
       const graph=await proveNativeOriginalResourcePreservation({omission:q,source:bytes,sourceSha:edition,candidate:q.bytes,selectedPage:p,current:()=>true});assert.equal(graph?.originalRefs,440);assert.equal(graph.candidateSHA,q.binding.sha);
      }
      assert.equal(await owner.prepareCompleteRawOmission({...args,targets:[targets[1]],isolatedIndex:0}),null);
      assert.equal(await owner.prepareCompleteRawOmission({...args,targets:[targets[0]]}),null);
      const mutated=bytes.slice();let calls=0;assert.equal(await owner.prepareCompleteRawOmission({...args,source:mutated,targets,current:()=>{calls++;mutated[0]^=1;return true;}}),null);assert.equal(calls,1);
     }

    }
    const entries=sections.map(x=>({label:x.label??String(x.p),lines:x.units.map(u=>u.text),result:x.units.map(u=>u.text),unresolved:x.units.map(()=>true)})),entry=entries[p-1],rows=s.units.map((unit,i)=>Object.freeze({unit,source:entry.lines[i],target:entry.result[i],disposition:'untranslated'}));
    const revision=['legacy-complete-group'],tokenForPage=captureImageCoverageContext(doc,p,revision,captureDocumentSourceContext(doc));assert.ok(tokenForPage);
    assert.ok(await sealTranslationAssociationPage({doc,section:s,entry,rows,token:tokenForPage,revision,readRevision:()=>revision,current:()=>true,verify:()=>{throw Error('no inference');},approvedAssociations:lookup,committedReadings:readings}));
    const evidence=readTranslationAssociationEvidence(doc,entries),whole=evidence.find(x=>x.page===p)?.whole??evidence[0]?.whole??[];
    for(const pin of g.legacyCompleteGroups){const matches=whole.filter(q=>q.sourceSHA===pin.sourceSHA&&q.targetSHA===currentTargets.get(pin.sourceSHA));assert.equal(matches.length,1);assert.equal(matches[0].automaticStore,false);assert.equal(matches[0].paintAuthority,false);total.associationReadback++;}
    assert.deepEqual(historyAssociationEvidence(evidence,edition,entries),evidence);
    const first=readings[0];blocked=first.source;assert.equal(currentApprovedCommittedParagraphReading(first,doc,p),null);blocked=null;assert.equal(currentApprovedCommittedParagraphReading(first,doc,p),null);total.negative+=2;
    const fresh=prepareReviewedCompleteNativeAssociations(doc,p-1,args),candidate=fresh.active.find(x=>x.reading.sourceSHA===H(first.source));assert.ok(candidate);
    const key=[...terms.keys()].find(k=>first.source.toLowerCase().includes(k.toLowerCase()));if(key){const old=terms.get(key);terms.userKeys.add(key);terms.set(key,'使用者指定的不同譯詞');assert.equal(candidate.current(),false);terms.set(key,old);terms.userKeys.delete(key);assert.equal(candidate.current(),false);total.negative+=2;}
   }
   assert.deepEqual(found.sort(),expected.slice().sort());
  }finally{await task.destroy();}
 }
 assert.equal(total.groups,10);assert.equal(total.associationReadback,10);assert.equal(total.provider,0);return total;
}
