// Re-open only the three actual source documents in the existing fixture
// custody. Hashes bind source/member/complete current result; no original
// words, private data, new provider, raster, paint or durable store.
import assert from 'node:assert/strict';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {parseGlossary,renderText,verifySavedProcedure,verifyAutomaticRelation} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {maintenanceContext,translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
const cases=[
 {id:'foamtec-02',page:4,ordinals:[5,6],sourceSHA:'05ab40a4b2df83fd5d7e12c6e4f32e33e68a077eaa6b8f8fb1366b50d18ec9c5',targetSHA:'53769395172aa1f77572875665b670b69c5eb660ff8333fda6fab0824aad3fe3',members:['655a4a805b19b3c61d030ba91dfc02e4439e5404884d0ec7e6005e41ebc7264d','f23625a742654e1e891ebb0d87dd74cfd08d95844b504205eab0c98fbc5b623e'],targets:['1bcfaa3cfc884e3500a1eb8de45bc26a15e0041e299ea8b88abbee3b7b4a5884','dae7cc33de4b7e0e5e356c74ed9876991053759e755b66dc132873ef669c1961']},
 {id:'foamtec-24',page:3,ordinals:[14],sourceSHA:'1d77bae38ac7a9772e99d23a7362c46c50bee2a3eee823a85f2221560192e860',targetSHA:'2222ab51bfb049d56391383d6fab3b0f70268908275ab383e5632d24d0b6c13b'},
 {id:'foamtec-24',page:3,ordinals:[16],sourceSHA:'4574e1163d4dfd01b4d712f91419560f8db02c799fff8600187be0e9361de912',targetSHA:'598ec03d4a45d7004adb7b382c14228060f7780e93f5ee3cf88d42f6cdf6e7af'},
 {id:'foamtec-28',page:3,ordinals:[9],sourceSHA:'ba2dea728c3f4233c8bb222e97d19d7773bae8424a171b6285180026b9c140ce',targetSHA:'e1eab918130b0dec3cb76809bbeb0c551e663253b3225041ab260bcded0ccabf'}
];
export async function verifyReviewedSharedCorrectedOperations(root){
 const manifestBytes=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifestBytes),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const manifest=JSON.parse(manifestBytes),report={documents:0,members:0,providers:0,verifiedStored:0,automaticEligible:0,physicalAccepted:false};
 for(const id of new Set(cases.map(c=>c.id))){
  const matching=cases.filter(c=>c.id===id),first=matching[0];
  const expected=manifest.rows.find(r=>r.id===id),source=new Uint8Array(await readFile(path.join(root,'fixtures',id+'.pdf'))),edition=H(source);assert.equal(edition,expected.sha256);assert.equal(source.length,expected.bytes);
  const task=getDocument({data:source.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,sections=[];
   for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),out=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(out.section);}
   const doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('source-only fixture');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
   const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalog=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),reviewed=reviewedCorpusTerms(sections,edition),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:catalog,reviewed,reviewedAuthoritative:true}).terms;
   for(const spec of matching){
   const s=sections[spec.page-1];
   const nativePageLines=s.units.map(u=>u.text),nativeDocumentLines=sections.slice(0,2).flatMap(q=>q.units.map(u=>u.text)),adjacent=n=>{const q=sections[spec.page-1+n];return q?{page:q.p,lines:q.units.map(u=>u.text)}:null;};
   const context={nativePageLines,nativeDocumentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),sourcePage:spec.page,documentScope:scope,documentDigest:edition,nativeDocumentRef:doc,nativePageUnits:s.units,nativeSectionRef:s};
   const selected=spec.ordinals.map(i=>s.units[i]),whole=selected.map(u=>u.text).join(' '),targets=[];
   assert.equal(H(whole),spec.sourceSHA);if(spec.members)assert.deepEqual(selected.map(u=>H(u.text)),spec.members);
   const no=()=>{report.providers++;throw Error('approved shared relation must not infer');};
   for(const [k,u] of selected.entries()){
    const local={...context,sourceOrdinal:spec.ordinals[k],allowSentenceRetry:false,allowInstructionRetry:false};
    const draft=await renderText(u.text,terms,no,local);assert.equal(draft.untranslated??false,false);assert.equal(draft.review,false);assert.equal(draft.verifiedProcedure,true);
    assert.ok(await verifySavedProcedure(u.text,draft.text,terms,local));report.verifiedStored++;
    const automatic=await verifyAutomaticRelation(u.text,draft.text,terms,local);if(automatic===true)report.automaticEligible++;
    // Ordinary direct row receives its exact verified reading. This is
    // source/target wiring, not a claim of physical PDF painting.
    u.put(draft.text);assert.equal(u.tr,draft.text);targets.push(draft.text);report.members++;
   }
   const text=targets.join('');
   // Historic target hashes above are provenance for previous reviewed
   // wording, not a current translation gate. Every member already proved
   // an actual current saved procedure with zero provider calls. Check
   // the complete original source's order/condition and printed literal
   // meaning; synonyms and traditional-Chinese phrasing can change.
   assert.ok(conditionScreen(whole,text),id+':'+spec.page+' operation condition');
   assert.ok(exactBrandOrder(whole,text),id+':'+spec.page+' original product order');
   if(spec.id==='foamtec-24'&&spec.ordinals[0]===14){
    assert.ok(/石墨電極/u.test(text)&&/正面/u.test(text)&&/刷洗/u.test(text)&&/(?:重複|再(?:執行|進行|做))/u.test(text),'whole source repeat step role');
    assert.equal(printedNumericInvariant(whole,text.replace(/280(?=\s*Grit)/u,'800')).exact,false,'wrong printed grit must fail');
    assert.equal(printedNumericInvariant(whole,text.replace(/280(?=\s*Grit)/u,'')).exact,false,'missing printed grit must fail');
   }
   assert.ok(printedNumericInvariant(whole,text).exact);assert.ok(acceptsApprovedBrandText(whole,text));assert.ok(acceptsApprovedEtchText(whole,text));assert.ok(admitsDomainSentence(whole,text));assert.deepEqual(translationIssues(whole,text,true),[]);
   if(spec.ordinals.length>1)assert.equal(text.match(/關鍵步驟/gu)?.length,1,'one complete dependent final-wipe meaning, never duplicated clauses');
   }
   report.documents++;
  }finally{await task.destroy();}
 }
 assert.deepEqual([report.documents,report.members,report.providers,report.verifiedStored],[3,5,0,5]);return report;
}
