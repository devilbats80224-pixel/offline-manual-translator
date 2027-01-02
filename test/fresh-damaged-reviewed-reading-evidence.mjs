import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,translateSplitClipLogicalInput} from '../src/native-split-clip-runtime.mjs';
import {prepareNativeReviewedSplitBodyProjection} from '../src/native-reviewed-split-body-projection.mjs';
import * as main from '../src/native-main-body-projection.mjs';
import {ordinaryVisualPageEvidence} from '../src/ordinary-visual-completion.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {reviewedReadingTargets,adjacentReadingPins} from '../src/reviewed-reconstructed-reading-pins.mjs';
import {reviewedReconstructedSingle} from '../src/reviewed-reconstructed-reading.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {translationIssues,maintenanceContext} from '../src/translation-quality.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const root=process.argv[2], edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';
const bytes=new Uint8Array(await readFile(path.join(root,'fixtures','foamtec-14.pdf')));assert.equal(H(bytes),edition);
const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS};
const active=getDocument({...base,data:bytes.slice()}),sections=[],candidates=new Map();
try{
 const pdf=await active.promise;assert.equal(pdf.numPages,8);
 for(let p=1;p<=pdf.numPages;p++){
  const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
  sections.push(section);
  if(p===1)candidates.set(p,captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS}));
  pg.cleanup();
 }
 const doc={fileDigest:edition,sections},revision=['exact'];
 const profile=detectDocumentProfile(sections),defaults=parseGlossary(defaultTerms(profile)),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:verifiedPublicSource(edition)}).terms;
 let completed=0,members=0;
 for(const [page,candidate] of candidates){
  const section=sections[page-1];assert.ok(candidate&&bindSplitClipNativePage(candidate,doc,edition));
  const tokens=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source:bytes,OPS,revision,readRevision:()=>revision,current:()=>true,open(data,extra){return getDocument({...base,...extra,data});}});
  const adjacent=i=>{const s=sections[page-1+i];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;},nativePageLines=section.units.map(u=>u.text),nativeDocumentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
  const context={documentDigest:edition,sourcePage:page,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},nativePageLines,nativeDocumentLines,maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines)};
  const assertEvidence=({body,records,indices,sourceSHA,draft})=>{
   let live=true;const current=()=>live;
   const split=prepareNativeReviewedSplitBodyProjection({doc,body,records,terms,current,blocked:()=>false});assert.ok(split?.current());
   const view=main.prepareNativeMainBodyProjection({doc,body,records:[],current,splitProjection:split});assert.ok(view?.current());
   const frame={rows:[],overflow:[]},image={lines:[],result:[],unresolved:[]},old=ordinaryVisualPageEvidence(page,frame,body,image,1,[],[],section);
   assert.equal(old.retainedReadingComplete.length,0);assert.ok(indices.every(i=>old.bodyTranslationMissing.includes(i)));
   const groups=main.readNativeMainSplitReadingEvidence?.(view,doc,body,page,current)??[];
   assert.equal(groups.length,1,'actual approved damaged group absent from ordinary reading evidence');
   assert.deepEqual(groups[0].indices,indices);assert.equal(groups[0].targetSHA,draft.targetSHA);assert.equal(groups[0].sourceSHA,sourceSHA);assert.equal(groups[0].paintAuthority,false);
   const now=ordinaryVisualPageEvidence(page,frame,body,image,1,[],groups,section);
   assert.deepEqual(now.retainedReadingComplete,indices);assert.ok(indices.every(i=>now.retainedPlacementPending.includes(i)&&now.bodyUnresolved.includes(i)&&!now.bodyTranslationMissing.includes(i)));assert.equal(now.bodyPlaced.length,0);
   assert.deepEqual(body.result,nativePageLines);assert.ok(body.unresolved.every(Boolean));assert.ok(indices.every(i=>section.units[i].tr===null));
   assert.deepEqual(main.readNativeMainSplitReadingEvidence({...view},doc,body,page,current),[]);
   assert.deepEqual(main.readNativeMainSplitReadingEvidence(view,doc,{...body},page,current),[]);
   live=false;assert.equal(groups[0].current(),false);live=true;assert.equal(groups[0].current(),false);
   completed++;members+=indices.length;
  };
  const body=()=>({label:section.label,lines:nativePageLines.slice(),result:nativePageLines.slice(),unresolved:nativePageLines.map(()=>true)});
  if(page===1){
   const unit=section.units[2],token=tokens.find(t=>readSplitClipNativeInput(t,doc,page,unit)),proof=readSplitClipNativeInput(token,doc,page,unit);
   assert.equal(proof.originalSourceSHA,'27062301e1e2a40a574a3e079ae178d35bede15f7deee1eb18ac597f0784c961');assert.equal(proof.sourceSHA,'6e5c9881e23d3867f7266d8101c0a6bf09d9069c69ca0f67750e8cc712e0e7e9');
   const old=adjacentReadingPins.find(p=>p[0]===edition&&p[1]===page&&p[3]===proof.sourceSHA),prior=reviewedReadingTargets[old[4]];
   const archive=readAcceptedPageAssociation({edition,page,kind:'body',source:unit.orig});
   assert.equal(archive.targetSHA,'26ead9ac362917976d2af8103748242c73858cbd52ea7c516e04bd8d526f4cbc');assert.equal(printedNumericInvariant(proof.source,archive.translation).exact,false);
   const expected=projectRequiredTerminology(proof.source,prior,terms);assert.equal(H(expected),'f76c0c8b580e8e1e98abce31dda2d0b02e1645a4fb93f97385ff1f9760e793b2');
   assert.deepEqual(translationIssues(proof.source,expected,true),[]);assert.equal(acceptsApprovedBrandText(proof.source,expected),true);assert.equal(acceptsApprovedEtchText(proof.source,expected),true);
   for(const wrong of [expected.replace('1st','2nd'),expected.replace('（1st）','')])assert.ok(translationIssues(proof.source,wrong,true).includes('number-mismatch'));
   const request={edition,page,ordinal:2,originalSourceSHA:proof.originalSourceSHA,source:proof.source,terms};
   assert.equal(reviewedReconstructedSingle(request)?.text,expected,'merged reviewed source missing its current approved-derived target');
   for(const wrong of [{page:2},{ordinal:1},{originalSourceSHA:'0'.repeat(64)},{source:proof.source+' x'}])assert.equal(reviewedReconstructedSingle({...request,...wrong}),null);
   const override=terms.userKeys;assert.ok(override instanceof Set);const currentProof=reviewedReconstructedSingle(request);override.add('chamber');assert.equal(currentProof.current(),false);assert.equal(reviewedReconstructedSingle(request),null);override.delete('chamber');assert.equal(currentProof.current(),false);
   const draft=await translateSplitClipLogicalInput(token,doc,page,unit,{terms,context,current:()=>true,translate:()=>{throw Error('No provider permitted');}});
   assert.equal(draft?.targetSHA,H(expected));assert.equal(draft.reviewedRelation?.mergedOwnerVariant,true);
   assertEvidence({body:body(),records:[{token,page,ordinal:2,source:proof.source,sourceSHA:proof.sourceSHA}],indices:[2],sourceSHA:proof.sourceSHA,draft});
   continue;
  }
 }

 assert.equal(completed,1);assert.equal(members,1);
 console.log(JSON.stringify({completed,members,rawUnchanged:true,placementPending:true,providerCalls:0}));
}finally{await active.destroy();}
