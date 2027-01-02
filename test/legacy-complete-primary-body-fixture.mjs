// Actual bounded original public native reading, no model or PDF paint.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument,readPublicReconstructedPrimaryGroups,legacyPrimaryConditionSource} from '../src/public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {parseGlossary,renderText,nativeParagraphMemberEstablished} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const cases=[["foamtec-21",[[3,8,"88f2bf2e2c0c9ebf458f29c21ce9cf76bfe0ac132e423984ee6afbd5e7e5fe88","12bedc1d378ac15540666241eb79e7cf456a4a32120865a558141f5bce9cb176"],[4,4,"e1b3d73d8eb8dbf13f35ec26d5391177b4fe5bcbe0b6ed403b03cadec68a56b0","9b7d29a1f73f55ba165fcc6ae843825907b5e34ce70935d08754d1c2ead36e86"],[6,4,"1343c8356914b5af70cc34a2553b59e8791b6038ccdc98b7e67c11abc264c71d","d865da6cb7f4f5940f85b2c626e8e5fd9132488ca28192254ffa7441af4e2d1f"]]],["foamtec-27",[[2,12,"ebb1232d6f2028dadd7213faad4404c8676a1b6a39ee448f127e81765394789f","5a6ccaf62a555e1e29290e2048d2b43bc0a47dbf5f964325792b833b5eaa1542"],[3,7,"5225ea4de05334a1e93e0bac2a8683d8cf90e60b607f2e7dda9f12911f61636c","e70c1b7ec2b3b2e1e09d9ab3be188301a404f887dfa67794ed200830f47258f1"]]],["foamtec-14",[[4,12,"cc7a6b987ffa3f5789da144e7661b6ba03e615697ebb96ad1f70a6d9590f81b6","ca6a7a9fdcac095dc1619742dd3234f6bfba013b3bcea585e37358ab4713ed87"]]],["tel-rie-pc",[[6,10,"491d2eef82c643816a6b18912e4c2fd058a07206304570693532cb5c0a3c5a79","71213693081138cad6d39d75a1dc37c4127b77f0d6f23704d7375f6065bc7934"],[7,7,"950f9a4447fa2c579c8940c4876ed3c1b3b2bce30fb578763e27f5d12342c512","8090963dc253c03298e91a6cbe946be8b637c75fa273463ac54836b371690bf3"],[8,5,"92dd492a58a917c09b87ad00b26a12c6653f10186e46e349401f900b2334df95","414783e9c385c5b71f93b80e96274e6a32e9261e54b2266ae82b80f150ea90a0"]]],["foamtec-26",[[2,11,"1461873c9110645b7312c3cdb2be889ad9d81f7984a86f1b7f755c51e0210508","97a0d64a93868fe69f0d84aa0d0b225e88d95d68135c8f5dfcea8414197f7f7a"],[3,7,"e5275a471fce53ee449046efbf9938043a8369fba389b71a51b9e86b1483f254","f805d91f08148162117a839724562bb6e7d531e31227b77d17c95925f7a7f67b"]]],["foamtec-28",[[3,11,"c36ed0b915020652709a97b0a7910733b0a640cedb058b31b688cda92398969f","9456229e75b6ed1bbc3185291a1ee1038adaabb0fb914e7bbeffcd2973a3f98a"]]],["foamtec-10",[[2,12,"1bdc26e819d03c4d26bd56cab54ac67d60a7b5ff54af6b7dceab821c861d682a","96aa3edaf8e46d8690a56160229d7d0a4e9efac643277892e67ad53e15625bfd"]]],["tel-unity-drm",[[2,8,"66a70bac554fbad452e0bb0eb72b24ccaf44a09d96057648f5436e4f5d1701d4","b50ef81848e70490c72a9c157be1fa07f6668975ac21eb574ffdbb3739dbfe68"]]],["tel-oxs-appnote",[[2,8,"5443415ba4063c7a8986dd7900fe1f3deada39d7cb6a2994716ca443e1b9875b","d401d18339f6395bbc5384a5091f26f5322403e0064d47987acf53c801bbb6a8"],[7,5,"adb314426bc9718ecca891700b20dbf691de82783d345654367e8e3e1fa7d2b5","5e280f65f0ccc7bf7ab39bc4faedc6d05baa69bfb0b11a63af7a9ff900b159c1"]]],["foamtec-25",[[5,14,"97a833f8c83810d76bad815301b43eec0383d3ae0dbfd9ab95de87ce9fd4e639","b4c44fe29ac0bd4c5c831b835fba1e52045d376401b77d7c28bf9db3738be648"]]],["foamtec-03",[[8,14,"f6f7625756557b0a125f27ea5b129cb49b9f1e83f5a385a448976ac90885d45e","7965bcd515f7f157a4a4759ea750819999d3dc22544c769c99706e27b471e900"],[9,8,"b9d0464dd4a140998d6ad05645486fd9001f2d49fe6f4937bbd5a355cb3ad09d","fb0efc74f925e8fd9e32831ef184672310ac0d1ced349276f48002df7c4605b4"]]],["foamtec-29",[[6,11,"aeb421427f7da155493375e5f24d78cf3a0a47c4a8093b895918699fde89f766","5a6ae8476d385d4603e63485d2b9f32a9fbfb1b13f7b05ee790514ad02732f56"],[9,7,"d57c5928f58240fb6bcd5232d48df6739a1ad27e5f84f39c6278f134ae37b83b","1f89191f297b68c7fea722d47301f0348aa155d154fcba3751624adbb093835b"]]],["foamtec-33",[[13,5,"3d35c0bc88f9efe4cf7a91bb51b1aa6172608764edf95909612f9307aa8833a1","2c10efb3f056f6d55ebeb746db3788461cbb4da4f47d45456673fc9833c2d172"],[13,9,"3325d221d55e064c532e9564ae3c9ed1c775431551fa84e201c94f5c7ca352ae","79cfd5272ae28cde6d2f7d484af4fd203cdf6784269d001b5e53e2a88b0b4039"]]]];
// The positive-approved-sense lane is now available before inference. A
// current local semantic candidate is not the exact primary owner reading
// below, even when the Chinese text happens to be identical.
export const legacyCompletePrimaryCases=cases;
export async function observeLegacyInitialReading(source,terms,context){
 const sentinel=Error('closed actual provider boundary'),generic=readPositiveApprovedSense(source);let providerCalls=0,out;
 try{out=await renderText(source,terms,()=>{providerCalls++;throw sentinel;},context);}
 catch(error){assert.equal(error,sentinel);assert.notEqual(generic?.status,'approved-sense','current approved source may not fall through to provider');assert.equal(providerCalls,1);return {providerBoundary:1,sourceOnly:0};}
 assert.equal(providerCalls,0);const approved=out?.positiveApprovedSense==='exact-source-origin'?readPositiveApprovedSense(source,{edition:context.documentDigest,page:context.sourcePage,kind:'body'}):generic;assert.equal(approved?.status,'approved-sense');
 assert.equal(out?.sourceOnlyCandidate,true);assert.equal(out.verifiedProcedure,false);assert.equal(out.positiveApprovedSense,approved.scope);
 assert.equal(out.review,approved.scope!=='exact-source-origin');assert.equal(out.text,approved.translation);assert.ok(!out.untranslated&&!out.issue);
 assert.ok(printedNumericInvariant(source,out.text).exact&&conditionScreen(source,out.text)&&exactBrandOrder(source,out.text));
 return {providerBoundary:0,sourceOnly:1,draft:out,approved};
}
export async function verifyLegacyCompletePrimaryBodyFixture(root,{appSource,onlyDocuments=null}={}){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('          const technical=publicTechnicalPhraseReading(publicTechnical,u);'),end=app.indexOf('          const domainReading=',start);
 assert.ok(start>=0&&end>start);
 const resolve=new Function('publicTechnicalPhraseReading','publicTechnical','u','preserveInstruction','fallback',app.slice(start,end)+'return fallback();');
 const freshStart=app.indexOf('const publicPageDrafts=drafts.filter('),freshEnd=app.indexOf('        if(!focus&&exactPrivateSlotsFor(j))',freshStart);
 assert.ok(freshStart>=0&&freshEnd>freshStart);
 const bindings={guardDomainSenseDraft,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,preserveInstruction:()=>false,proposeNativePaperSafetyLabel:()=>{throw Error('unexpected paint');},associationToken:null,focus:false,liveReader:()=>{}};
 const fresh=new (Object.getPrototypeOf(async function(){}).constructor)(...Object.keys(bindings),'evidence','drafts','j','$','canonicalMiraWipeReading','clearReviewedContextualNative','lines','texts','unresolved','hints','terms','i','let keptOriginal=0,review=false,caution=false,automaticPage=false,syntheticPublic=false,speculative=false;'+app.slice(freshStart,freshEnd));
 let complete=0,providerBoundary=0,oldMissing=0,localSourceOnly=0,negatives=0,supersededLegacyReading=0;
 const selectedCases=onlyDocuments===null?cases:cases.filter(([id])=>onlyDocuments.includes(id));
 assert.ok(selectedCases.length);const expected=selectedCases.reduce((n,[_id,rows])=>n+rows.length,0);if(onlyDocuments===null)assert.equal(expected,23);
 for(const [id,rows] of selectedCases){
  const file=path.join(root,'fixtures',id+'.pdf');assert.equal(await realpath(file),file);
  const bytes=new Uint8Array(await readFile(file)),edition=H(bytes),m=JSON.parse(manifest).rows.find(x=>x.id===id);assert.equal(edition,m.sha256);assert.equal(bytes.length,m.bytes);
  const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,sections=[],raws=[];
   for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();raws.push(raw);sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);}
   const tokens=new Map(),doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('source-only');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition),publicReconstructedBodyReadingAt:p=>readPublicReconstructedBodyReading(tokens.get(p))};
   const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms;
   const corrections=[],active=[];let scopeProfile=profile;
   const job={doc,profile,automaticScope:scope,docConsumables:catalogue};
   const helperStart=app.indexOf('function publicTechnicalPageFor('),helperEnd=app.indexOf('function currentFilenameFooter(',helperStart);
   const contextStart=app.indexOf('function maintenanceRenderingContext('),contextEnd=app.indexOf('globalThis.pdfjsWorker=',contextStart);
   assert.ok(helperStart>=0&&helperEnd>helperStart&&contextStart>=0&&contextEnd>contextStart);
   const documentMaintenanceFor=()=>maintenanceContext(sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)));
   const context=new Function('maintenanceContext','documentMaintenanceFor','automaticRenderingScope',app.slice(contextStart,contextEnd)+'return maintenanceRenderingContext;')(maintenanceContext,documentMaintenanceFor,x=>x);
   const preparePage=new Function('preparePublicTechnicalPhrasePage','corrections','memoryScopeFor','fileCorrectionScope','scopeFor','activeGlossary','sourceConflictFor','findScopedCorrection','memoryPending','reviewedMemoryOverridePresent','activePrivateEntriesFor','nativeParagraphMemberEstablished','maintenanceRenderingContext','chamberScopeFor','documentMaintenanceFor',
    app.slice(helperStart,helperEnd)+'return publicTechnicalPageFor;')(preparePublicTechnicalPhrasePage,corrections,()=>profile,()=>profile+':exact',()=>scopeProfile,()=>'fixture-current-terms',source=>Boolean(catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolved)),()=>null,false,reviewedMemoryOverridePresent,()=>active,nativeParagraphMemberEstablished,context,()=>null,documentMaintenanceFor);
   for(const p of new Set(rows.map(r=>r[0]))){
    const selected=rows.filter(r=>r[0]===p),section=sections[p-1],raw=raws[p-1],ctx=context(doc,p-1,null,documentMaintenanceFor(),null,scope),observedByOrdinal=new Map();
    for(const [,index,sourceSHA,targetSHA] of selected){
     const unit=section.units[index];assert.equal(H(unit.orig),sourceSHA);
     const observed=await observeLegacyInitialReading(unit.orig,terms,{...ctx,sourceOrdinal:index});providerBoundary+=observed.providerBoundary;oldMissing+=observed.providerBoundary;localSourceOnly+=observed.sourceOnly;observedByOrdinal.set(index,observed);
    }
    const token=await preparePublicReconstructedBodyReading({source:bytes,edition,pageCount:sections.length,raw,section,sections});tokens.set(p,token);
    const proof=doc.publicReconstructedBodyReadingAt(p);assert.ok(proof);
    assert.equal(sealPublicReconstructedBodyDocument(token,sections),true,id+" page "+p+" exact primary source seal");
    const primary=readPublicReconstructedPrimaryGroups(proof,{edition,section,sections});assert.equal(primary?.length,selected.length);
    for(const [,index,sourceSHA,targetSHA] of selected){
     const legacy=proof.readings.find(r=>r.sourceSHA===sourceSHA);assert.ok(legacy);assert.equal(legacy.targetSHA,targetSHA);assert.equal(conditionScreen(legacyPrimaryConditionSource({edition,page:p,ordinal:index,source:section.units[index].orig,target:legacy.target})??section.units[index].orig,legacy.target),true);assert.equal(exactBrandOrder(section.units[index].orig,legacy.target),true);
     assert.equal(primary.find(g=>g.rows[0].index===index)?.rows[0].target,legacy.target);
    }
    const technical=await preparePage(job,section,terms),drafts=[],readings=[],activeSelected=[];
    for(const [,index,sourceSHA,targetSHA] of selected){
     const unit=section.units[index],reading=publicTechnicalPhraseReading(technical,unit),observed=observedByOrdinal.get(index);
     const current=readPositiveApprovedSense(unit.orig,{edition,page:p,kind:'body'});
     // The prior physical target remains independently verified above, but
     // a different exact approved source-origin target must not be replaced
     // by that historical native carrier. Require the actual current
     // renderer's exact target, no provider, no old native/paint authority.
     if(current?.status==='approved-sense'&&current.scope==='exact-source-origin'&&current.sourceSHA===sourceSHA&&current.targetSHA!==targetSHA){
      assert.equal(observed.providerBoundary,0);assert.equal(observed.sourceOnly,1);
      assert.equal(observed.approved?.scope,'exact-source-origin');assert.equal(observed.approved?.targetSHA,current.targetSHA);
      assert.equal(H(observed.draft.text),current.targetSHA);assert.equal(observed.draft.text,current.translation);assert.equal(current.paintAuthority,false);assert.equal(current.saveAuthority,false);assert.equal(current.automaticStore,false);
      assert.equal(reading,null,id+" page "+p+" ordinal "+index+" historical native target held");assert.equal(readPublicPrimaryBodyReading(unit),null);
      let fallback=0;const actual=resolve(publicTechnicalPhraseReading,technical,unit,()=>false,()=>{fallback++;return observed.draft;});
      assert.equal(fallback,1);assert.equal(actual,observed.draft);assert.equal(actual.verifiedProcedure,false);assert.equal(actual.sourceOnlyCandidate,true);
      complete++;supersededLegacyReading++;negatives++;continue;
     }
     assert.ok(reading?.primaryOnly&&reading.nativeOnly,id+" page "+p+" ordinal "+index+" current exact primary reading");assert.equal(reading.targetSHA,targetSHA);
     activeSelected.push([p,index,sourceSHA,targetSHA]);readings.push({unit,reading});
     drafts.push(resolve(publicTechnicalPhraseReading,technical,unit,()=>false,()=>{throw Error('must skip provider');}));
    }
    if(!readings.length)continue;
    // A PDF source plan has no Office context: the real plan emits
    // officeCurrent:null. The extracted actual commit fragment still
    // retains its Office current guard, rather than omitting that line.
    const evidence=Object.freeze({officeCurrent:null});
    const texts=[],unresolved=[];await fresh(...Object.values(bindings),evidence,drafts,{},()=>({checked:false,dataset:{}}),canonicalMiraWipeReading,()=>{},[],texts,unresolved,[],terms,p-1);
    assert.deepEqual(texts.map(H),activeSelected.map(r=>r[3]));assert.deepEqual(unresolved,activeSelected.map(()=>false));
    for(const {unit,reading} of readings){assert.ok(!unit.tr);assert.equal(readPublicPrimaryBodyReading(unit),reading);assert.equal(reading.paintAuthority,false);complete++;}
    const unit=readings[0].unit;
    const heldTexts=[],heldFlags=[];let officeChecks=0;
    await assert.rejects(fresh(...Object.values(bindings),{officeCurrent:u=>{assert.equal(u,unit);officeChecks++;return false;}},drafts,{},()=>({checked:false,dataset:{}}),canonicalMiraWipeReading,()=>{},[],heldTexts,heldFlags,[],terms,p-1),/Office 原始文字或用語已變更/u);
    assert.equal(officeChecks,1);assert.deepEqual(heldTexts,[]);assert.deepEqual(heldFlags,[]);negatives++;
    // Actual ordinary/SOP shared helper: an active raw exact conflicting
    // private slot holds this primary route even without a usable target.
    assert.equal(publicTechnicalPhraseReading(await preparePublicTechnicalPhrasePage(doc,section),unit),null);negatives++;
    active.push({scope:profile+':exact',source:unit.text,translation:'不同語義'});
    assert.equal(publicTechnicalPhraseReading(technical,unit),null);active.pop();assert.equal(publicTechnicalPhraseReading(technical,unit),null);negatives+=2;
    scopeProfile='other';assert.equal(publicTechnicalPhraseReading(await preparePage(job,section,terms),unit),null);scopeProfile=profile;negatives++;
    const renewed=await preparePage(job,section,terms);assert.ok(publicTechnicalPhraseReading(renewed,unit));
    // Explicit same-value relevant glossary override must hold and revoke.
    const normalized=' '+unit.text.toLowerCase().replace(/[^a-z0-9]+/gu,' ').trim()+' ',key=[...terms.keys()].find(k=>normalized.includes(' '+k.toLowerCase().replace(/[^a-z0-9]+/gu,' ').trim()+' '));
    if(key){terms.userKeys.add(key);assert.equal(publicTechnicalPhraseReading(renewed,unit),null);terms.userKeys.delete(key);assert.equal(publicTechnicalPhraseReading(renewed,unit),null);negatives+=2;}
    // This exact approved procedure already has the current IPA reading;
    // only the former default glossary spelling changed. Never generalize
    // this rebind to other source/target pairs or user overrides.
    if(id==='foamtec-33'&&p===13){
     const approved=readings.find(x=>section.units[5]===x.unit),oldIPA=terms.get('ipa');
     assert.ok(approved&&H(approved.unit.orig)==='3d35c0bc88f9efe4cf7a91bb51b1aa6172608764edf95909612f9307aa8833a1');
     assert.equal(H(approved.reading.text),'2c10efb3f056f6d55ebeb746db3788461cbb4da4f47d45456673fc9833c2d172');
     assert.match(approved.reading.text,/異丙醇（IPA）潤濕/);assert.equal(printedNumericInvariant(approved.unit.orig,approved.reading.text).exact,true);
     assert.equal(oldIPA,'異丙醇（IPA）');const currentIPA=await preparePage(job,section,terms);assert.ok(publicTechnicalPhraseReading(currentIPA,approved.unit));
     terms.set('ipa','異丙醇');assert.equal(publicTechnicalPhraseReading(currentIPA,approved.unit),null);assert.equal(publicTechnicalPhraseReading(await preparePage(job,section,terms),approved.unit),null);
     terms.set('ipa',oldIPA);assert.equal(publicTechnicalPhraseReading(currentIPA,approved.unit),null);negatives+=3;
    }
    const freshToken=await preparePage(job,section,terms);assert.ok(publicTechnicalPhraseReading(freshToken,unit));
    const prior=unit.boxes[0].x;unit.boxes[0].x+=.1;assert.equal(publicTechnicalPhraseReading(freshToken,unit),null);unit.boxes[0].x=prior;assert.equal(publicTechnicalPhraseReading(freshToken,unit),null);negatives+=2;
   }
  }finally{await task.destroy();}
 }
 assert.equal(complete,expected);assert.equal(oldMissing+localSourceOnly,expected);assert.equal(providerBoundary,oldMissing);return {complete,oldMissing,localSourceOnly,providerBoundary,supersededLegacyReading,negatives,paintAuthority:false,automaticStore:false};
}
