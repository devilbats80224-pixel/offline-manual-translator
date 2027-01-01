// Source-only regression: actual exact public owners and current semantic
// readings before historical group and fresh inference. No raster, model,
// Save authority, or reuse of translated bitmap.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareAcceptedNativeBodyPage,readAcceptedPageAssociation,readPositiveApprovedSense,acceptedReviewedContextualSeedsForPage} from '../src/reviewed-accepted-page-associations.mjs';
import {prepareBundledHistoricalDraftPage} from '../src/public-historical-draft-reading.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {printedSafeLabelRole,printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const rows=[
 ['foamtec-23',3,9,'6622d32743b046fcf9087555e80ee6ca84ad0f6f0a12ab5d264635a2fd2aa748','圖 7：準備用稍微沾濕的 UltraSOLV® 無塵清潔海綿擦拭腔室內襯。',true],
 ['foamtec-28',2,14,'9ee877cac0a55914475153ab1212fbc9d3a26390732c31a7611fce09243ef64b','圖 2：使用 800 Grit 鑽石研磨墊（Diamond ScrubPAD）清潔腔室內壁及底部。可將 ScrubPAD 研磨墊對折，以利清潔。',true],
 ['foamtec-29',1,9,'72ed5f579fe2b3452dec6aa50c85d5b18a3c251da4f76babfed9dda721432fbb','LAM 9400',false],
 ['foamtec-32',4,16,'a7f0e1f84bc8d30923c4b7632650e2432eb0ec4df1fbeb7f7af1bda12e1ec080','圖 7：腔室刷洗完成',false]
];
export async function verifyCurrentAcceptedNativeOwnerPriority(root){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const files=JSON.parse(manifest).rows,app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('        const closedOwnerReading=u=>'),b=app.indexOf('        async function currentAutomaticHit',a);assert.ok(a>=0&&b>a);
 const dispatch=new Function('freshRotatedOwners','acceptedBodyReadings','readApprovedDomainRelation','printedSafeLabelRole','renderContext','prepareBundledHistoricalDraftPage','syntheticPublic','__LITE__','alternatePageContext','coverageDoc','s','terms','batchCurrent','pageSourceContextCurrent','coverageRevision','j','batchOverridden','maintenance','publicSeedReadings','bundledBackfillReadings','builtIn','reviewedMemory','batchReadings','publicTechnicalPhraseReading','publicTechnical',app.slice(a,b)+'return recoveredHistoricalOwners;');
 let accepted=0,historySuperseded=0,negatives=0,provider=0;
 for(const [id,page,i,sourceSHA,target,hadGroup] of rows){
  const file=files.find(x=>x.id===id),bytes=await readFile(path.join(root,'fixtures',id+'.pdf')),edition=H(bytes);assert.equal(edition,file.sha256);assert.equal(bytes.length,file.bytes);
  const open=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS}),sections=[];
  try{const pdf=await open.promise;assert.equal(pdf.numPages,file.pages);for(let n=1;n<=pdf.numPages;n++){const pg=await pdf.getPage(n),raw=await pg.getTextContent();sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:n,OPS})).section);pg.cleanup();}}finally{await open.destroy();}
  const s=sections[page-1],u=s.units[i],source=u.orig,doc={fileDigest:edition,sections,renderComparison(){throw Error('source-only fixture; no raster');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},profile=detectDocumentProfile(sections),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:true}),terms=resolved.terms,lines=s.units.map(v=>v.orig);
  assert.equal(H(source),sourceSHA);const context={nativeDocumentRef:doc,nativeSectionRef:s,nativePageUnits:s.units,nativePageView:s.view,nativePageRotation:s.view.rotation,nativePageLines:lines,documentDigest:edition,sourcePage:page,sourceOrdinal:i,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(sections.slice(0,2).flatMap(v=>v.units.map(x=>x.orig)))},blocked=x=>Boolean(catalogConflict(x.text,catalogue)??scopedLexicalConflict(x.text,resolved)),args={doc,section:s,terms,context,current:()=>true,blocked,ordinals:[i]};
  const prior=prepareBundledHistoricalDraftPage({doc,section:s,terms,current:()=>true,blocked,maintenance:true});
  if(hadGroup){assert.ok(prior?.readRecoveredGroups().some(g=>g.indices.length===1&&g.indices[0]===i),'actual previously inherited English-only group');}
  const exact=prepareAcceptedNativeBodyPage(args);
  if(id!=='foamtec-29'){assert.equal(exact.get(u)?.text,target,id+' exact current source text before model');assert.ok(exact.get(u).current());assert.equal(exact.get(u).paintAuthority,false);const foreign={...doc,fileDigest:'f'.repeat(64)};assert.equal(prepareAcceptedNativeBodyPage({...args,doc:foreign,context:{...context,nativeDocumentRef:foreign,documentDigest:foreign.fileDigest}}).size,0);negatives++;
   const changed=new Map(terms);Object.defineProperty(changed,'userKeys',{value:new Set([source.match(/[A-Za-z]{3,}/u)[0].toLowerCase()])});assert.equal(prepareAcceptedNativeBodyPage({...args,terms:changed}).size,0);negatives++;
   assert.equal(prepareAcceptedNativeBodyPage({...args,blocked:()=>true}).size,0);negatives++;
  }else assert.equal(printedSafeLabelRole(source),'known-equipment-model');
  if(id==='foamtec-23'){const pair=readAcceptedPageAssociation({edition,page,kind:'body',source});assert.equal(pair.priorTargetSHA,'858444cdfd7d66534dbc78b17d6e859e74424f899815c8b58ac3941b2d9ad124');assert.equal(pair.translation,target);assert.equal(readPositiveApprovedSense(source).translation,target);assert.equal(readPositiveApprovedSense(source,{edition,page,kind:'body'}).candidateCount,1);assert.equal(acceptedReviewedContextualSeedsForPage(edition,page).some(r=>r.unitSha===sourceSHA),false);}
  // Source fixture uses only the four current upright public owner cases.
  // The newly introduced rotated owner collection must be explicitly bound.
  assert.equal(s.view.rotation,0);const empty=new Map(),recovered=dispatch(empty,exact,readApprovedDomainRelation,printedSafeLabelRole,context,prepareBundledHistoricalDraftPage,false,false,{},doc,s,terms,()=>true,()=>true,()=>[],{doc},blocked,true,empty,empty,empty,{actions:empty},empty,()=>null,null);
  if(hadGroup){assert.equal(recovered.has(u),false,'actual app historical group must not displace current singleton');historySuperseded++;}
  const result=await renderText(source,terms,()=>{provider++;throw Error('approved current owner cannot infer');},context);assert.equal(result.text,target);assert.equal(result.untranslated??false,false);assert.ok(printedNumericInvariant(source,result.text).exact);accepted++;
  if(id==='foamtec-32'){let live=true;const selected=prepareAcceptedNativeBodyPage({...args,current:()=>live}).get(u);assert.ok(selected.current());live=false;assert.equal(selected.current(),false);live=true;assert.equal(selected.current(),false);negatives+=2;}
 }
 assert.equal(provider,0);assert.equal(accepted,4);assert.equal(historySuperseded,2);return {accepted,historySuperseded,negatives,provider,sourceOnly:true,paintAuthority:false,saveAuthority:false};
}
