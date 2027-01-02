import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {parseGlossary,nativeParagraphMemberEstablished,renderText,splitLong} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {detectAutomaticMemoryScopeForDocument,captureAutomaticMemberMemory,serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from '../src/public-reconstructed-body-reading.mjs';
import {prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading,completeParagraphSentences} from '../src/source-semantic-group.mjs';
import {prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {verifyNativeMainBodyProjectionSource,verifyNativeMainBodyRestoreSource} from './native-main-body-projection-source-fixture.mjs';
import {prepareClosedPublisherCaptionGroup,prepareReviewedClosedFragmentGroup,closedPublisherCaptionMember,hasClosedPublisherCaptionSource} from '../src/native-closed-caption-group.mjs';
import {captureImageCoverageContext,pageSourceContextCurrent} from '../src/upload-coverage.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
export async function verifyClosedNativeFragmentSourceFixture(root,appSource=null){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const cases=[['foamtec-03',[18,19,20],'duration-label-v1','f98107532e7d1d6465d3537cf1b918e2d2f8ae8968637bd760af178b55549cd9'],['foamtec-11',[10,11,12,13,14],'raised-degree-procedure-v1','8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592']];
 let provider=0,restored=0,positives=0,negatives=0;
 for(const [id,ord,role,targetSHA] of cases){
  const bytes=new Uint8Array(await readFile(path.join(root,'fixtures',id+'.pdf'))),edition=H(bytes),meta=JSON.parse(manifest).rows.find(r=>r.id===id);assert.equal(edition,meta.sha256);
  const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{const pdf=await task.promise,sections=[],raws=[];for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();raws.push(raw);sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);pg.cleanup();}
   const section=sections[0],lines=section.units.map(u=>u.text),source=ord.map(o=>lines[o-1]).join(' '),doc={sections,fileDigest:edition,scannedPages:[],renderComparison(){throw Error('no paint')},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms;
   const token=await preparePublicReconstructedBodyReading({source:bytes,edition,pageCount:sections.length,raw:raws[0],section,sections});assert.ok(token);doc.publicReconstructedBodyReadingAt=p=>p===1?readPublicReconstructedBodyReading(token):null;
   const blocked=s=>!!(catalogConflict(s,catalogue)??scopedLexicalConflict(s,resolved)),args={profile,scope,terms,current:()=>true,blocked},a=prepareReviewedCompleteNativeAssociations(doc,0,args);
   if(role==='raised-degree-procedure-v1'){
    // Current native extraction resolves the authentic raised degree into
    // two complete sentences; the earlier five raw fragments are historical
    // evidence, not a required layout. Verify the retained source mapping and
    // the current exact sentences (the actual physical path has its own CI).
    const {nativeRunInCelsiusSourceGroups,readNativeRunInCelsiusPhysicalGroup}=await import('../src/native-run-in-celsius-source.mjs');
    const {readNativeRecoveredLegacyOwnerMap}=await import('../src/native-page-text.mjs');
    const {printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
    const legacy=readNativeRecoveredLegacyOwnerMap(raws[0],section);assert.ok(legacy?.current());
    assert.equal(H(legacy.legacy.units.slice(9,14).map(u=>u.text).join(' ')),'22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b');
    const group=nativeRunInCelsiusSourceGroups(section).find(g=>g.rawOrdinals.some(a=>a.includes(43)));assert.ok(group);assert.equal(group.paintAuthority,false);
    const [first,second]=group.memberOrdinals,physical=readNativeRunInCelsiusPhysicalGroup(section,first);assert.ok(physical?.current());
    const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(p=>p.rawSHA===edition).body[0];
    const targetHashes=['7592deda993dfdacc9aa5ba850f23ce4cad8f8bb836ef18de5f2a04416ca3c40','c689befc5c9548158c60c868757a50365ab0c4c04a611d8fa0e9f1606ad53a5e'];
    for(const [i,n] of group.memberOrdinals.entries()){assert.equal(pack.lines[n],section.units[n].orig);assert.equal(pack.unresolved[n],false);assert.equal(H(pack.result[n]),targetHashes[i]);assert.equal(printedNumericInvariant(pack.lines[n],pack.result[n]).exact,true);}
    assert.match(section.units[second].orig,/65°C/u);assert.equal(printedNumericInvariant(pack.lines[second],pack.result[second].replace('65°C','66°C')).exact,false);negatives++;
    const original=section.units[second].orig;section.units[second].orig=original.replace('65°C','66°C');assert.equal(physical.current(),false);section.units[second].orig=original;assert.equal(physical.current(),false);negatives+=2;
    positives++;continue;
   }
   const g=reviewedNativeCompleteGroupsForPage(doc,0,a).find(q=>q.source===source);assert.ok(g,'exact original whole role');
   const context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,documentDigest:edition,sourcePage:1,nativePageLines:lines,nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text))),documentScope:scope,nativeAdjacentPageLines:{prev:null,next:sections[1]?{page:2,lines:sections[1].units.map(u=>u.text)}:null}};
   const established=await Promise.all(ord.map(o=>nativeParagraphMemberEstablished(lines[o-1],terms,{...context,sourceOrdinal:o-1})));assert.deepEqual(established,role==='raised-degree-procedure-v1'?[false,false,true,true,true]:[true,true,true]);
   const r=await translateNativeContinuedParagraph(g,doc,{current:()=>true,maintenance:true,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,reviewedContext:context,translate:()=>{provider++;throw Error('no inference')},accept:()=>true});assert.ok(r);assert.equal(H(r.text),targetSHA);assert.ok(commitContinuedParagraphReading(r,doc,()=>true));
   const body={label:section.label,lines,result:lines.slice(),unresolved:lines.map((_,i)=>ord.includes(i+1))},view=prepareNativeMainBodyProjection({doc,body,records:[r],current:()=>true});assert.ok(view?.current());assert.equal(view.groups[0].closedFragmentRole,role);assert.equal(view.groups[0].members.length,ord.length);assert.equal(H(view.result[ord[0]-1]),targetSHA);assert.ok(ord.slice(1).every(o=>view.result[o-1]===''));assert.deepEqual(view.raw,body.result);assert.ok(section.units.every(u=>u.tr===null));
   assert.equal(doc.publicReconstructedBodyReadingAt(1).readings.filter(q=>q.source===source&&H(q.target)===targetSHA).length,1);
   await verifyNativeMainBodyProjectionSource({doc,section,reading:r,sourceBytes:bytes,appSource});positives++;
   const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
   const revision=['closed current source'],memory=[],session=[],job={doc,profile,automaticScope:scope,sessionContextualEntries:session,docConsumables:catalogue};
   const members=g.members.map(m=>section.units[m.ordinal]),fragment=await prepareReviewedClosedFragmentGroup({doc,group:g,context,terms,current:()=>true});
   if(role==='duration-label-v1'){assert.ok(fragment?.current());assert.deepEqual(members.map(u=>closedPublisherCaptionMember(fragment,u)),[true,true,true]);assert.equal(closedPublisherCaptionMember({...fragment},members[0]),false);assert.equal(await prepareReviewedClosedFragmentGroup({doc,group:g,context:{...context,nativeDocumentRef:{}},terms,current:()=>true}),null);assert.equal(hasClosedPublisherCaptionSource(section),true);negatives+=2;}
   if(role==='raised-degree-procedure-v1'){
    assert.ok(fragment?.current());assert.deepEqual(members.map(u=>closedPublisherCaptionMember(fragment,u)),[false,false,true,true,true]);assert.equal(closedPublisherCaptionMember({...fragment},members[2]),false);negatives++;
    const planStart=app.indexOf('async function restoreClosedCaptionPlan('),planEnd=app.indexOf('function mainBodyProjection(',planStart);
    let denied=null;const planBindings={memoryPending:false,scopeFor:()=>profile,hasClosedPublisherCaptionSource,memoryScopeFor:()=>profile,fileCorrectionScope:()=>profile+':exact',sourceConflictFor:t=>t===denied,reviewedMemoryOverridePresent,corrections:[],activePrivateEntriesFor:()=>[],findScopedCorrection:()=>null,prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,prepareClosedPublisherCaptionGroup,prepareReviewedClosedFragmentGroup,memoryOption:{checkbox:{checked:true}},captureAutomaticMemberMemory,automaticMemory:memory};
    const plan=new Function(...Object.keys(planBindings),app.slice(planStart,planEnd)+'return restoreClosedCaptionPlan;')(...Object.values(planBindings));
    const mixed=structuredClone(body);g.members.forEach((m,i)=>{if(fragment.targets[i]!==null){mixed.result[m.ordinal]=fragment.targets[i];mixed.unresolved[m.ordinal]=false;}});
    const planned=await plan(job,doc,section,mixed,context,terms,()=>true,()=>false);assert.ok(planned?.current());
    const bad=structuredClone(mixed);bad.result[g.members[4].ordinal]+='異動';assert.equal(await plan(job,doc,section,bad,context,terms,()=>true,()=>false),null);
    assert.equal(await plan(job,doc,section,mixed,context,terms,()=>true,u=>u===members[4]),null);denied=members[4].text;assert.equal(planned.current(),false);denied=null;assert.equal(planned.current(),false);negatives+=3;
   }
   const tokenContext=captureImageCoverageContext(doc,1,revision),start=app.indexOf('async function paragraphDraft(u,lane)'),end=app.indexOf('async function resolveDraft(u,lane)',start);
   const bindings={historicalDraftPage:null,paragraphByUnit:new Map(members.map(u=>[u,{group:g,members,shortCurrent:()=>true,caption:fragment}])),paragraphPromises:new Map(),coverageRevision:()=>revision,j:job,signal:{aborted:false},coverageDoc:doc,index:0,s:section,automaticRevision:revision,terms,batchTerms:JSON.stringify([...terms]),batchSession:session,batchSessionState:JSON.stringify(session),automaticMemory:memory,paragraphMemory:memory,paragraphMemoryStamp:serializeAutomaticMemory(memory),captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext:tokenContext,paragraphBlocked:()=>false,currentAutomaticHit:async()=>null,nativeParagraphMemberEstablished,completeParagraphSentences,splitLong,translateNativeContinuedParagraph,maintenance:true,renderText,translateDraft:()=>{provider++;throw Error('no inference')},requestMeta:()=>null,renderContext:context,acceptsApprovedEtchText,acceptsApprovedBrandText,closedPublisherCaptionMember};
   const draft=new Function(...Object.keys(bindings),app.slice(start,end)+'return paragraphDraft;')(...Object.values(bindings));const fresh=[];for(const u of members)fresh.push(await draft(u,0));assert.ok(fresh.every(x=>x?.nativeParagraph===fresh[0].nativeParagraph&&x.a.untranslated));assert.equal(H(fresh[0].nativeParagraph.text),targetSHA);assert.ok(commitContinuedParagraphReading(fresh[0].nativeParagraph,doc,fresh[0].paragraphReadCurrent));
   for(const ordinary of [true,false]){const out=await verifyNativeMainBodyRestoreSource({doc,section,reading:r,sourceBytes:bytes,ordinary,appSource});assert.ok(out.restored);restored++;}
   const key=role==='raised-degree-procedure-v1'?'ht4790':'pm';terms.userKeys.add(key);assert.equal(view.current(),false);terms.userKeys.delete(key);assert.equal(view.current(),false);negatives+=2;
   const denied=prepareReviewedCompleteNativeAssociations(doc,0,{...args,blocked:s=>s===source||blocked(s)});assert.ok(!reviewedNativeCompleteGroupsForPage(doc,0,denied).some(q=>q.source===source));negatives++;
  }finally{await task.destroy();}
 }
 return {positives,restored,negatives,provider,physical:'held'};
}
