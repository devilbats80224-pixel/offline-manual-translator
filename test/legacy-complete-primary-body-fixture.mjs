// Actual bounded original public native reading, no model or PDF paint.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument,readPublicReconstructedPrimaryGroups} from '../src/public-reconstructed-body-reading.mjs';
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
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const cases=[["foamtec-21",[[3,8,"88f2bf2e2c0c9ebf458f29c21ce9cf76bfe0ac132e423984ee6afbd5e7e5fe88","d3ab14cc9ccb02b52360f3ba7bb9b158c9669fbba1b1351e0f795d5b65a83f52"],[4,4,"e1b3d73d8eb8dbf13f35ec26d5391177b4fe5bcbe0b6ed403b03cadec68a56b0","611233eb1478a703af6a2aa2af9a4ae7879e52cd1609acc94538440847733ef0"],[6,4,"1343c8356914b5af70cc34a2553b59e8791b6038ccdc98b7e67c11abc264c71d","cb1c921c1e417c2b2d447c61f32ec4b515fe2ef3da3576bf188b8f282ba042a0"]]],["foamtec-27",[[2,12,"ebb1232d6f2028dadd7213faad4404c8676a1b6a39ee448f127e81765394789f","5a6ccaf62a555e1e29290e2048d2b43bc0a47dbf5f964325792b833b5eaa1542"],[3,7,"5225ea4de05334a1e93e0bac2a8683d8cf90e60b607f2e7dda9f12911f61636c","21e8c1807dbbe77dccaebaf2801bfa407fdc99ba468fc479617cc8aa3dbc8a51"]]],["foamtec-14",[[4,12,"cc7a6b987ffa3f5789da144e7661b6ba03e615697ebb96ad1f70a6d9590f81b6","16ecd9771e13f67fe5870a841d48f001799782e30e0df1083dc971fd769881f0"]]],["tel-rie-pc",[[6,10,"491d2eef82c643816a6b18912e4c2fd058a07206304570693532cb5c0a3c5a79","5c510a33e892c4b1adcbbd6060baa8979a9bade815100d1ee7c54d1bee828c11"],[7,7,"950f9a4447fa2c579c8940c4876ed3c1b3b2bce30fb578763e27f5d12342c512","9d0f9006cd1abccc839462b73f99a1b57b86140515b303f2bf63d836f1fb71de"],[8,5,"92dd492a58a917c09b87ad00b26a12c6653f10186e46e349401f900b2334df95","9f4e608b6ea109b6ca65d2073034a1623bf692bdaf34a1f91e1e569460e8e0ba"]]],["foamtec-26",[[2,11,"1461873c9110645b7312c3cdb2be889ad9d81f7984a86f1b7f755c51e0210508","97a0d64a93868fe69f0d84aa0d0b225e88d95d68135c8f5dfcea8414197f7f7a"],[3,7,"e5275a471fce53ee449046efbf9938043a8369fba389b71a51b9e86b1483f254","5bd4a2d0787aebaae360abbb8befb0b60c9b784994e0864c5017283d5730b426"]]],["foamtec-28",[[3,11,"c36ed0b915020652709a97b0a7910733b0a640cedb058b31b688cda92398969f","8753da72e5129afd871679e52bb9ff842dc6bd601a4266677f4b8f95fd023489"]]],["foamtec-10",[[2,12,"1bdc26e819d03c4d26bd56cab54ac67d60a7b5ff54af6b7dceab821c861d682a","96aa3edaf8e46d8690a56160229d7d0a4e9efac643277892e67ad53e15625bfd"]]],["tel-unity-drm",[[2,8,"66a70bac554fbad452e0bb0eb72b24ccaf44a09d96057648f5436e4f5d1701d4","b50ef81848e70490c72a9c157be1fa07f6668975ac21eb574ffdbb3739dbfe68"]]],["tel-oxs-appnote",[[2,8,"5443415ba4063c7a8986dd7900fe1f3deada39d7cb6a2994716ca443e1b9875b","d401d18339f6395bbc5384a5091f26f5322403e0064d47987acf53c801bbb6a8"],[7,5,"adb314426bc9718ecca891700b20dbf691de82783d345654367e8e3e1fa7d2b5","5e280f65f0ccc7bf7ab39bc4faedc6d05baa69bfb0b11a63af7a9ff900b159c1"]]],["foamtec-25",[[5,14,"97a833f8c83810d76bad815301b43eec0383d3ae0dbfd9ab95de87ce9fd4e639","b4c44fe29ac0bd4c5c831b835fba1e52045d376401b77d7c28bf9db3738be648"]]],["foamtec-03",[[8,14,"f6f7625756557b0a125f27ea5b129cb49b9f1e83f5a385a448976ac90885d45e","b996b6e74214a3d7eb96b99bacfa5f8bf523b296ed2718fabac051af1958093b"],[9,8,"b9d0464dd4a140998d6ad05645486fd9001f2d49fe6f4937bbd5a355cb3ad09d","f9e7eff60ca044a283fad1b637827ed9d67b2f374662eb082a106694b85f6c67"]]],["foamtec-29",[[6,11,"aeb421427f7da155493375e5f24d78cf3a0a47c4a8093b895918699fde89f766","59f13216e5e8e0c587d9e6027f8431d810c3a66df0b63b1c8a7b25b4f67b9d6d"],[9,7,"d57c5928f58240fb6bcd5232d48df6739a1ad27e5f84f39c6278f134ae37b83b","1f89191f297b68c7fea722d47301f0348aa155d154fcba3751624adbb093835b"]]],["foamtec-33",[[13,5,"3d35c0bc88f9efe4cf7a91bb51b1aa6172608764edf95909612f9307aa8833a1","2c10efb3f056f6d55ebeb746db3788461cbb4da4f47d45456673fc9833c2d172"],[13,9,"3325d221d55e064c532e9564ae3c9ed1c775431551fa84e201c94f5c7ca352ae","79cfd5272ae28cde6d2f7d484af4fd203cdf6784269d001b5e53e2a88b0b4039"]]]];
export async function verifyLegacyCompletePrimaryBodyFixture(root,{appSource,onlyDocuments=null}={}){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('          const technical=publicTechnicalPhraseReading(publicTechnical,u);'),end=app.indexOf('          const domainReading=',start);
 assert.ok(start>=0&&end>start);
 const resolve=new Function('publicTechnicalPhraseReading','publicTechnical','u','preserveInstruction','fallback',app.slice(start,end)+'return fallback();');
 const freshStart=app.indexOf('const publicPageDrafts=drafts.filter('),freshEnd=app.indexOf('        if(!focus&&exactPrivateSlotsFor(j))',freshStart);
 assert.ok(freshStart>=0&&freshEnd>freshStart);
 const bindings={guardDomainSenseDraft,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,preserveInstruction:()=>false,proposeNativePaperSafetyLabel:()=>{throw Error('unexpected paint');},associationToken:null,focus:false,liveReader:()=>{}};
 const fresh=new (Object.getPrototypeOf(async function(){}).constructor)(...Object.keys(bindings),'drafts','j','$','canonicalMiraWipeReading','clearReviewedContextualNative','lines','texts','unresolved','hints','terms','i','let keptOriginal=0,review=false,caution=false,automaticPage=false,syntheticPublic=false,speculative=false;'+app.slice(freshStart,freshEnd));
 let complete=0,providerBoundary=0,oldMissing=0,negatives=0;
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
    const selected=rows.filter(r=>r[0]===p),section=sections[p-1],raw=raws[p-1],ctx=context(doc,p-1,null,documentMaintenanceFor(),null,scope);
    for(const [,index,sourceSHA,targetSHA] of selected){
     const unit=section.units[index];assert.equal(H(unit.orig),sourceSHA);
     const sentinel=Error('closed actual provider boundary');await assert.rejects(renderText(unit.orig,terms,()=>{providerBoundary++;throw sentinel;},{...ctx,sourceOrdinal:index}),e=>e===sentinel);oldMissing++;
    }
    const token=await preparePublicReconstructedBodyReading({source:bytes,edition,pageCount:sections.length,raw,section,sections});tokens.set(p,token);
    const proof=doc.publicReconstructedBodyReadingAt(p);assert.ok(proof);
    assert.equal(sealPublicReconstructedBodyDocument(token,sections),true);
    const primary=readPublicReconstructedPrimaryGroups(proof,{edition,section,sections});assert.equal(primary?.length,selected.length);
    for(const [,index,sourceSHA,targetSHA] of selected){
     const legacy=proof.readings.find(r=>r.sourceSHA===sourceSHA);assert.ok(legacy);assert.equal(legacy.targetSHA,targetSHA);assert.equal(conditionScreen(section.units[index].orig,legacy.target),true);assert.equal(exactBrandOrder(section.units[index].orig,legacy.target),true);
     assert.equal(primary.find(g=>g.rows[0].index===index)?.rows[0].target,legacy.target);
    }
    const technical=await preparePage(job,section,terms),drafts=[],readings=[];
    for(const [,index,,targetSHA] of selected){
     const unit=section.units[index],reading=publicTechnicalPhraseReading(technical,unit);assert.ok(reading?.primaryOnly&&reading.nativeOnly);assert.equal(reading.targetSHA,targetSHA);
     readings.push({unit,reading});
     drafts.push(resolve(publicTechnicalPhraseReading,technical,unit,()=>false,()=>{throw Error('must skip provider');}));
    }
    const texts=[],unresolved=[];await fresh(...Object.values(bindings),drafts,{},()=>({checked:false,dataset:{}}),canonicalMiraWipeReading,()=>{},[],texts,unresolved,[],terms,p-1);
    assert.deepEqual(texts.map(H),selected.map(r=>r[3]));assert.deepEqual(unresolved,selected.map(()=>false));
    for(const {unit,reading} of readings){assert.ok(!unit.tr);assert.equal(readPublicPrimaryBodyReading(unit),reading);assert.equal(reading.paintAuthority,false);complete++;}
    const unit=readings[0].unit;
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
    const freshToken=await preparePage(job,section,terms);assert.ok(publicTechnicalPhraseReading(freshToken,unit));
    const prior=unit.boxes[0].x;unit.boxes[0].x+=.1;assert.equal(publicTechnicalPhraseReading(freshToken,unit),null);unit.boxes[0].x=prior;assert.equal(publicTechnicalPhraseReading(freshToken,unit),null);negatives+=2;
   }
  }finally{await task.destroy();}
 }
 assert.equal(complete,expected);assert.equal(oldMissing,expected);assert.equal(providerBoundary,expected);return {complete,oldMissing,providerBoundary,negatives,paintAuthority:false,automaticStore:false};
}
