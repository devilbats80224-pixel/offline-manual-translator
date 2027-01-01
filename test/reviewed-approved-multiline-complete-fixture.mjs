// Exact reviewed four-line original body, no model or physical paint.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from '../src/native-page-text.mjs';
import {contextualPageDigest} from '../src/private-contextual-reviewed-batch.mjs';
import {nativeOwnedMultilineAnchorForDocument,nativeOwnedMultilineLineIndicesForDocument,readNativeOwnedMultilineLineIndices,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {nativeItems,exactSourceAnchor} from '../scripts/reviewed-pair-source-reproof.mjs';
import {bundledReviewedPairIndex} from '../src/reviewed-pair-bundled.mjs';
import {bundledApprovedCompletePins,approvedCompleteMultilineProof,approvedCompletePageSHA} from '../src/reviewed-pair-approved-complete-pins.mjs';
import {prepareContextBatchPage,contextBatchDraft} from '../src/reviewed-pair-app-bridge.mjs';
import {beginReviewedPairCommit} from '../src/reviewed-pair-index.mjs';
import {parseGlossary,renderText} from '../src/core.mjs';
import {readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,liveWholeHistoryEvidenceCurrent,translationAssociationProposalCurrent} from '../src/translation-time-association.mjs';
import {makeDocumentHistory} from '../src/document-history.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));
// A positive source-only wording can avoid inference, but it is not the
// original independently approved native occurrence. The latter must still
// reprove exact source/context/target and its own durable receipt below.
async function assertCurrentSourceOnlyBeforeOccurrence(source,terms,context,provider){
 const candidate=readPositiveApprovedSense(source);assert.equal(candidate?.status,'approved-sense');assert.equal(candidate.scope,'unique-approved-technical-sense');assert.equal(candidate.sourceOnly,true);assert.equal(candidate.automaticStore,false);assert.equal(candidate.paintAuthority,false);assert.equal(candidate.saveAuthority,false);
 const draft=await renderText(source,terms,provider,context);assert.equal(H(draft.text),candidate.targetSHA);assert.equal(draft.sourceOnlyCandidate,true);assert.equal(draft.positiveApprovedSense,candidate.scope);assert.equal(draft.review,true);assert.equal(draft.verifiedProcedure,false);assert.equal(Boolean(draft.untranslated||draft.issue),false);
}
export async function verifyUnityApprovedMultilineCompleteFixture(root,{appSource}={}){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const all=bundledApprovedCompletePins.filter(approvedCompleteMultilineProof);assert.equal(all.length,4);const pin=all.find(r=>r.sourceSHA==='2962b7334a56a5208c7ca2ee5142319537fff3fa1018d5dfb670e0da78911781'),proof=approvedCompleteMultilineProof(pin);assert.ok(pin&&proof);
 const meta=JSON.parse(manifest).rows.find(x=>x.sha256===pin.edition),file=path.join(root,'fixtures',meta.id+'.pdf');assert.equal(await realpath(file),file);
 const bytes=new Uint8Array(await readFile(file));assert.equal(H(bytes),pin.edition);assert.equal(bytes.length,meta.bytes);
 const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,sections=[],raws=[];let original=null,geometry=null;
  for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();raws.push(raw);sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);if(p===pin.page){original=nativeItems(raw,pg.getViewport({scale:2}));geometry=J([pg.view,pg.rotate]);}}
  const doc={fileDigest:pin.edition,sections,scannedPages:[],renderComparison(){throw Error('no paint');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,pin.edition)},p=pin.page,section=sections[p-1],u=section.units[pin.ordinal-1],raw=raws[p-1];
  assert.equal(section.units.length,21);assert.equal(pin.ordinal,21);assert.equal(H(u.orig),pin.sourceSHA);assert.equal(J(original),pin.sourceNativeSHA);assert.equal(geometry,pin.sourceGeometrySHA);assert.equal(exactSourceAnchor(original,u.orig),null);
  assert.equal(nativeOwnedMultilineAnchorForDocument(doc,p,pin.ordinal-1),proof.anchorSHA);assert.equal(u.boxes.length,4);
  const lineArgs={doc,page:p,ordinal:pin.ordinal-1},lineProof=()=>nativeOwnedMultilineLineIndicesForDocument(doc,p,pin.ordinal-1);
  const first=lineProof();assert.ok(first?.current());assert.equal(first.anchorSHA,proof.anchorSHA);assert.deepEqual(first.lines,[
   {indices:[152,153,154],stableLineSHA:'33cdf4f7d56d4f1bcc3211c8a0b61dd5d596468a24295d4d20617c79a8bee1d5'},
   {indices:[155,156,157],stableLineSHA:'29ee77c1f9ef06ee0e015c547ac0a68421fe59eaceda4d2fe96cc9a34c2e53eb'},
   {indices:[158],stableLineSHA:'d1d00e6de99601564b76486458eab28c2da49022812afcaa1acb8829b4c0a0d4'},
   {indices:[159,160,161],stableLineSHA:'bfa25d0585dbdbab2e533d6625cc851fa3374f31bad9c426892515cb8914f9e5'}
  ]);assert.ok(Object.isFrozen(first)&&Object.isFrozen(first.lines)&&first.lines.every(l=>Object.isFrozen(l)&&Object.isFrozen(l.indices)));
  assert.equal(readNativeOwnedMultilineLineIndices(first,lineArgs),first);assert.equal(readNativeOwnedMultilineLineIndices({...first},lineArgs),null);
  for(const bad of [{...lineArgs,doc:{...doc}},{...lineArgs,page:p-1},{...lineArgs,ordinal:pin.ordinal}])assert.equal(readNativeOwnedMultilineLineIndices(first,bad),null);
  assert.equal(nativeOwnedMultilineLineIndicesForDocument({...doc,fileDigest:'0'.repeat(64)},p,pin.ordinal-1),null);
  const originalRawItem=raw.items[153];raw.items[153]={...originalRawItem};assert.equal(readNativeOwnedMultilineLineIndices(first,lineArgs),null);assert.equal(lineProof(),null);
  raw.items[153]=originalRawItem;assert.equal(readNativeOwnedMultilineLineIndices(first,lineArgs),null);const geometryProof=lineProof();assert.ok(geometryProof);
  const oldX=u.boxes[1].x;u.boxes[1].x+=.25;assert.equal(readNativeOwnedMultilineLineIndices(geometryProof,lineArgs),null);assert.equal(lineProof(),null);
  u.boxes[1].x=oldX;assert.equal(readNativeOwnedMultilineLineIndices(geometryProof,lineArgs),null);const freshLines=lineProof();assert.ok(freshLines);assert.deepEqual(freshLines.lines,first.lines);

  const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,pin.edition),reviewedAuthoritative:!!verifiedPublicSource(pin.edition)}),terms=resolved.terms;
  const context={maintenanceContext:true,documentMaintenanceContext:true,nativePageLines:section.units.map(x=>x.orig),nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(x=>x.orig)),documentDigest:pin.edition,sourcePage:p,sourceOrdinal:pin.ordinal-1,documentScope:scope,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units};
  let priorProviderBoundary=0;const sentinel=Error('closed provider boundary');await assertCurrentSourceOnlyBeforeOccurrence(u.orig,terms,context,()=>{priorProviderBoundary++;throw sentinel;});assert.equal(priorProviderBoundary,0);
  const index=await bundledReviewedPairIndex(),args={doc,units:[u],terms,context,current:()=>true,overridden:v=>Boolean(catalogConflict(v.orig,catalogue)??scopedLexicalConflict(v.orig,resolved))};
  const prepare=()=>prepareContextBatchPage(index,args),receipt=(await prepare()).get(u);
  assert.ok(receipt?.current());assert.equal(H(receipt.text),pin.targetSHA);assert.equal(receipt.contextSHA,pin.contextSHA);assert.equal(receipt.automaticStore,false);
  const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('const batchDraft=(u,canonical=null)=>'),end=app.indexOf('const syntheticRows=',start),fallbackStart=app.indexOf('if(!abrasiveBath&&!nativeObjective&&remembered===null&&!lexicalLabel&&builtinText===null&&autoHit===null&&!controlledDraft&&!panelLabel){'),fallbackEnd=app.indexOf('let a=abrasiveBath',fallbackStart);
  assert.ok(start>=0&&end>start&&fallbackStart>=0&&fallbackEnd>fallbackStart);
  const invoke=new Function('batchReadings','batchOverridden','contextBatchDraft','u','provider','const abrasiveBath=null,nativeObjective=null,remembered=null,lexicalLabel=null,builtinText=null,autoHit=null,controlledDraft=null,panelLabel=null;'+app.slice(start,end)+app.slice(fallbackStart,fallbackEnd)+'return provider();');
  let provider=0;for(const mode of ['ordinary','sop']){const result=invoke(new Map([[u,receipt]]),()=>false,contextBatchDraft,u,()=>{provider++;return null;});assert.equal(H(result.a.text),pin.targetSHA);assert.equal(Boolean(result.a.untranslated),false);assert.equal(result.a.verifiedProcedure,false);}assert.equal(provider,0);
  const selected=raw.items[152],oldFont=selected.fontName;selected.fontName='foreign';assert.equal(readNativeOwnedMultilineLineIndices(freshLines,lineArgs),null);assert.equal(nativeOwnedMultilineAnchorForDocument(doc,p,pin.ordinal-1),null);assert.equal(receipt.current(),false);selected.fontName=oldFont;assert.equal(readNativeOwnedMultilineLineIndices(freshLines,lineArgs),null);assert.ok(lineProof());assert.equal(receipt.current(),false);
  const renewed=(await prepare()).get(u);assert.ok(renewed?.current());terms.userKeys.add('baffle');assert.equal(renewed.current(),false);terms.userKeys.delete('baffle');assert.equal(renewed.current(),false);
  const old=terms.get('baffle');terms.set('baffle','不同語義');assert.equal((await prepare()).has(u),false);terms.set('baffle',old);
  assert.equal((await prepareContextBatchPage(index,{...args,overridden:()=>true})).has(u),false);
  const hit=(await prepare()).get(u);assert.ok(hit?.current());const entries=sections.map(s=>({label:s.label,lines:s.units.map(v=>v.orig),result:s.units.map(v=>v.orig)})),entry=entries[p-1];entry.result[pin.ordinal-1]=hit.text;
  const revision=['whole verified terms'],token=captureImageCoverageContext(doc,p,revision),associationRows=[];
  const a=app.indexOf('          const pairCommit=associationToken'),b=app.indexOf('          if(draft.sourceFilenameFooter)',a),c=app.indexOf('           const committedPair=disposition==='),d=app.indexOf('\n          }',c);assert.ok(a>0&&b>a&&c>b&&d>c);
  const commitPair=new Function('associationToken','syntheticPublic','reviewedPairReceipt','associationDoc','u','a','evidence','beginReviewedPairCommit','placed','associationRows','disposition','reviewedConflictAssociation','beginReviewedConflictAssociationCommit','immediateOwnerReceipt','const priorSeedReceipt=null;'+app.slice(a,b)+'if(placed){u.put(a.text);pairPlaced=true;}'+app.slice(c,d));
  let policy=true;
  commitPair(token,false,hit,doc,u,contextBatchDraft(hit,u).a,{association:{pairCommitCurrent:()=>policy}},beginReviewedPairCommit,false,associationRows,'existing-reviewed-context');
  assert.ok(associationRows[0]?.proofCurrent());assert.ok(!u.tr);
  const rows=section.units.map(v=>v===u?associationRows[0]:Object.freeze({unit:v,source:v.orig,target:v.orig,disposition:'untranslated'}));
  assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows,token,revision,readRevision:()=>revision,current:()=>true,verify:()=>false}),true);
  const evidence=readTranslationAssociationEvidence(doc,entries),record=evidence[0].rows[pin.ordinal-1];assert.equal(record.targetSHA,pin.targetSHA);assert.deepEqual(record.reviewedContext,{contextSHA:pin.contextSHA,reviewEvidenceSHA:pin.reviewEvidenceSHA});
  assert.equal(translationAssociationProposalCurrent({doc,entry,page:p,ordinal:pin.ordinal-1,source:u.orig,target:hit.text}),false);
  const stores={docs:new Map(),meta:new Map()},history=makeDocumentHistory(async(_mode,fn)=>fn({get:(s,k)=>structuredClone(stores[s].get(k)),all:s=>[...stores[s].values()].map(v=>structuredClone(v)),put:(s,k,v)=>stores[s].set(k,structuredClone(v))})),identity={key:H('complete multiline actual'),fileDigest:pin.edition,recipe:H('complete multiline source')};
  const input={...identity,name:'synthetic-history.pdf',type:'pdf',completed:true,status:'draft',body:entries,associationEvidence:evidence},save=()=>history.save(input,{generation:0,associationCurrent:()=>policy});
  assert.equal((await save()).saved,true);assert.deepEqual((await history.get(identity)).record.associationEvidence,evidence);assert.equal((await save()).saved,true);assert.equal(stores.docs.size,1);
  await assert.rejects(history.save({...input,associationEvidence:structuredClone(evidence)},{generation:0,associationCurrent:()=>true}),TypeError);
  policy=false;assert.equal(liveWholeHistoryEvidenceCurrent(evidence,pin.edition,entries),false);policy=true;assert.equal(liveWholeHistoryEvidenceCurrent(evidence,pin.edition,entries),false);await assert.rejects(save(),TypeError);
  return {actualCompleteBody:1,rawLineMembership:{lines:4,items:10},ordinary:1,sop:1,provider:0,priorProviderBoundary,durableContextReadback:1,physicalAcceptance:'held',automaticStore:false,paintAuthority:false};
 }finally{await task.destroy();}
}

// Three independently reviewed, complete actual AMAT prose rows. This is the
// same generic approved multiline path as Unity, with distinct exact scopes
// and no provider or per-page production branch.
async function verifyAmatApprovedMultilineCompleteFixture(root,{appSource}={}){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const edition='c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3';
 const pins=bundledApprovedCompletePins.filter(r=>r.edition===edition&&approvedCompleteMultilineProof(r));assert.deepEqual(pins.map(r=>[r.ordinal,r.sourceSHA.slice(0,8),r.targetSHA.slice(0,8)]),[[6,'64b8f189','9e6586c2'],[8,'6545d82c','e9f3eca9'],[14,'d38db904','d6f593a8']]);
 const meta=JSON.parse(manifest).rows.find(x=>x.sha256===edition),file=path.join(root,'fixtures',meta.id+'.pdf');assert.equal(await realpath(file),file);
 const bytes=new Uint8Array(await readFile(file));assert.equal(H(bytes),edition);assert.equal(bytes.length,meta.bytes);
 const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,sections=[],raws=[];let original,geometry;
  for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();raws.push(raw);sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);if(p===3){original=nativeItems(raw,pg.getViewport({scale:2}));geometry=J([pg.view,pg.rotate]);}}
  const doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('no paint');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},p=3,section=sections[2];
  const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms;
  assert.equal(scope,'fab:amat-wxz-wxp');
  // The current parser joins an unrelated final caption. The three actual
  // reviewed paragraph owners are identical and the private legacy map
  // still proves the old page, rather than accepting a caller-picked hash.
  const legacy=readNativeSeedLegacyOwnerMap(section);assert.ok(legacy?.current());assert.notEqual(await contextualPageDigest(section),approvedCompletePageSHA(pins[0]));assert.equal(await contextualPageDigest(legacy.legacy),approvedCompletePageSHA(pins[0]));for(const pin of pins)assert.deepEqual(legacy.map([pin.ordinal-1]),[pin.ordinal-1]);
  const units=pins.map(pin=>section.units[pin.ordinal-1]),context={maintenanceContext:true,documentMaintenanceContext:true,nativePageLines:section.units.map(x=>x.orig),nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(x=>x.orig)),documentDigest:edition,sourcePage:p,documentScope:scope,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units};
  let priorProviderBoundary=0;const sentinel=Error('closed provider boundary');
  for(const [i,pin] of pins.entries()){const u=units[i];assert.equal(H(u.orig),pin.sourceSHA);assert.equal(J(original),pin.sourceNativeSHA);assert.equal(geometry,pin.sourceGeometrySHA);assert.equal(exactSourceAnchor(original,u.orig),[null,'c3acfa35df1f72ce8e2dbdf8e2a5fab4be43f83c3065659495b71427ead43289','b4c1e5a534efcf527e31bb1bee9619a8bfb0f7c8305a7d099732a17bd68e9616'][i]);assert.equal(nativeOwnedMultilineAnchorForDocument(doc,p,pin.ordinal-1),pin.nativeAnchorSHA);assert.equal(u.boxes.length,2);await assertCurrentSourceOnlyBeforeOccurrence(u.orig,terms,{...context,sourceOrdinal:pin.ordinal-1},()=>{priorProviderBoundary++;throw sentinel;});}
  const index=await bundledReviewedPairIndex(),args={doc,units,terms,context,current:()=>true,overridden:v=>Boolean(catalogConflict(v.orig,catalogue)??scopedLexicalConflict(v.orig,resolved))},prepare=()=>prepareContextBatchPage(index,args),hits=await prepare();
  const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('const batchDraft=(u,canonical=null)=>'),end=app.indexOf('const syntheticRows=',start),fallbackStart=app.indexOf('if(!abrasiveBath&&!nativeObjective&&remembered===null&&!lexicalLabel&&builtinText===null&&autoHit===null&&!controlledDraft&&!panelLabel){'),fallbackEnd=app.indexOf('let a=abrasiveBath',fallbackStart);
  assert.ok(start>=0&&end>start&&fallbackStart>=0&&fallbackEnd>fallbackStart);
  const invoke=new Function('batchReadings','batchOverridden','contextBatchDraft','u','provider','const abrasiveBath=null,nativeObjective=null,remembered=null,lexicalLabel=null,builtinText=null,autoHit=null,controlledDraft=null,panelLabel=null;'+app.slice(start,end)+app.slice(fallbackStart,fallbackEnd)+'return provider();');
  let provider=0,ordinary=0,sop=0;
  for(const [i,pin] of pins.entries()){const u=units[i],receipt=hits.get(u);assert.ok(receipt?.current(),'AMAT actual approved multiline receipt missing: page '+pin.page+' source ordinal '+pin.ordinal);assert.equal(H(receipt.text),pin.targetSHA);assert.equal(receipt.contextSHA,pin.contextSHA);for(const mode of ['ordinary','sop']){const r=invoke(hits,()=>false,contextBatchDraft,u,()=>{provider++;throw Error('no provider');});assert.equal(H(r.a.text),pin.targetSHA);assert.equal(Boolean(r.a.untranslated),false);assert.equal(r.a.verifiedProcedure,false);if(mode==='ordinary')ordinary++;else sop++;}}
  assert.equal(priorProviderBoundary,0);assert.equal(provider,0);assert.equal((await prepareContextBatchPage(index,{...args,overridden:()=>true})).size,0);
  // Same-value explicit user glossary intent observes and revokes all three
  // exact approved current meanings; a fresh unchanged proof is required.
  terms.userKeys.add('chamber');assert.ok(units.every(u=>!hits.get(u).current()));terms.userKeys.delete('chamber');assert.ok(units.every(u=>!hits.get(u).current()));
  const old=terms.get('chamber');terms.set('chamber','其他意思');assert.equal((await prepare()).size,0);terms.set('chamber',old);
  const fresh=await prepare();assert.equal(fresh.size,3);
  const entries=sections.map(s=>({label:s.label,lines:s.units.map(u=>u.orig),result:s.units.map(u=>u.orig)})),entry=entries[p-1],revision=['AMAT three exact approved units'],token=captureImageCoverageContext(doc,p,revision),associationRows=[];
  const a=app.indexOf('          const pairCommit=associationToken'),b=app.indexOf('          if(draft.sourceFilenameFooter)',a),c=app.indexOf('           const committedPair=disposition==='),d=app.indexOf('\n          }',c);assert.ok(a>0&&b>a&&c>b&&d>c);
  const commitPair=new Function('associationToken','syntheticPublic','reviewedPairReceipt','associationDoc','u','a','evidence','beginReviewedPairCommit','placed','associationRows','disposition','reviewedConflictAssociation','beginReviewedConflictAssociationCommit','immediateOwnerReceipt','const priorSeedReceipt=null;'+app.slice(a,b)+'if(placed){u.put(a.text);pairPlaced=true;}'+app.slice(c,d));
  let policy=true;
  for(const [i,pin] of pins.entries()){const u=units[i],hit=fresh.get(u);assert.ok(hit?.current());entry.result[pin.ordinal-1]=hit.text;commitPair(token,false,hit,doc,u,contextBatchDraft(hit,u).a,{association:{pairCommitCurrent:()=>policy}},beginReviewedPairCommit,false,associationRows,'existing-reviewed-context');assert.ok(associationRows.at(-1).proofCurrent());assert.equal(u.tr,null);}
  const rows=section.units.map(u=>associationRows.find(r=>r.unit===u)??Object.freeze({unit:u,source:u.orig,target:u.orig,disposition:'untranslated'}));
  assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows,token,revision,readRevision:()=>revision,current:()=>true,verify:()=>false}),true);
  const evidence=readTranslationAssociationEvidence(doc,entries);assert.equal(evidence.length,1);
  for(const pin of pins){const record=evidence[0].rows[pin.ordinal-1];assert.equal(record.targetSHA,pin.targetSHA);assert.deepEqual(record.reviewedContext,{contextSHA:pin.contextSHA,reviewEvidenceSHA:pin.reviewEvidenceSHA});assert.equal(translationAssociationProposalCurrent({doc,entry,page:p,ordinal:pin.ordinal-1,source:section.units[pin.ordinal-1].orig,target:entry.result[pin.ordinal-1]}),false);}
  const stores={docs:new Map(),meta:new Map()},history=makeDocumentHistory(async(_mode,fn)=>fn({get:(s,k)=>structuredClone(stores[s].get(k)),all:s=>[...stores[s].values()].map(v=>structuredClone(v)),put:(s,k,v)=>stores[s].set(k,structuredClone(v))})),identity={key:H('AMAT complete multiline actual'),fileDigest:edition,recipe:H('three complete multiline sources')},input={...identity,name:'synthetic-history.pdf',type:'pdf',completed:true,status:'draft',body:entries,associationEvidence:evidence},save=()=>history.save(input,{generation:0,associationCurrent:()=>policy});
  assert.equal((await save()).saved,true);assert.deepEqual((await history.get(identity)).record.associationEvidence,evidence);assert.equal((await save()).saved,true);assert.equal(stores.docs.size,1);
  await assert.rejects(history.save({...input,associationEvidence:structuredClone(evidence)},{generation:0,associationCurrent:()=>true}),TypeError);
  policy=false;assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,entries),false);policy=true;assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,entries),false);await assert.rejects(save(),TypeError);
  return {actualCompleteBody:3,ordinary,sop,provider,priorProviderBoundary,durableContextReadback:3,physicalAcceptance:'held',automaticStore:false,paintAuthority:false};
 }finally{await task.destroy();}
}
export async function verifyApprovedMultilineCompleteFixture(root,options={}){
 const unity=await verifyUnityApprovedMultilineCompleteFixture(root,options);
 const amat=await verifyAmatApprovedMultilineCompleteFixture(root,options);
 return {...unity,amat};
}
