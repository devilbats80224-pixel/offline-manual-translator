import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {buildReviewedPairIndex,reviewedPairContextSHA} from '../src/reviewed-pair-index.mjs';
import {prepareContextBatchPage,contextBatchDraft} from '../src/reviewed-pair-app-bridge.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
const previous='Review the vacuum maintenance procedure.',source='Inspect the chamber before maintenance.',next='Document the result after inspection.',target='保養前檢查 Chamber。';
const make=(texts=[previous,source,next],ed='b'.repeat(64))=>({fileDigest:ed,renderComparison(){},sections:[{p:1,units:texts.map(text=>({orig:text,text,tr:null}))}]});
async function fixtureIndex(state='approved-complete'){
 const row={edition:'a'.repeat(64),page:1,ordinal:2,sourceSHA:H(source),targetSHA:H(target),target:state==='approved-complete'?target:null,sourceNativeSHA:H('source-native'),sourceGeometrySHA:H('source-geometry'),nativeAnchorSHA:H('native-anchor'),
  contextSHA:await reviewedPairContextSHA({profile:'fab',scope:null,previousSHA:H(previous),sourceSHA:H(source),nextSHA:H(next)}),profile:'fab',scope:null,role:'complete-native-prose',state,reviewEvidenceSHA:H('invented unit-test evidence')};
 return buildReviewedPairIndex([row],{verifyReview:r=>JSON.stringify(r)===JSON.stringify(row)?state:null});
}
const prepare=(index,doc,current=()=>true,overridden=()=>false)=>prepareContextBatchPage(index,{doc,units:doc.sections[0].units,current,overridden,terms:new Map(),context:{nativePageLines:doc.sections[0].units.map(u=>u.text),maintenanceContext:true}});
test('shared app actual pre-provider resolution in both entry modes, changed context/source/manual override refuse, no cache persistence or paint approval',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('const batchDraft=(u,canonical=null)=>'),end=app.indexOf('const syntheticRows=',start);
 assert.ok(start>=0&&end>start);
 const declaration=app.slice(start,end),fallbackStart=app.indexOf('if(!abrasiveBath&&!nativeObjective&&remembered===null&&!lexicalLabel&&builtinText===null&&autoHit===null&&!controlledDraft&&!panelLabel){'),fallbackEnd=app.indexOf('let a=abrasiveBath',fallbackStart);
 assert.ok(fallbackStart>=0&&fallbackEnd>fallbackStart);
 const branch=app.slice(fallbackStart,fallbackEnd);
 const invoke=new Function('batchReadings','batchOverridden','contextBatchDraft','u','provider',
  'const abrasiveBath=null,nativeObjective=null,remembered=null,lexicalLabel=null,builtinText=null,autoHit=null,controlledDraft=null,panelLabel=null;'+declaration+branch+'return provider();');
 const index=await fixtureIndex();
 for(const focus of [false,true]){
  // Both actual SOP page-focus and ordinary job use translateJobs and the
  // same preparePageDraft/resolveDraft branch (no test-only translator).
  assert.match(app,focus?/translateJobs\(\[job\],\{focusPage:page\}\)/u:/async function runBatch\(eligible\)[\s\S]*?translateJobs\(/u);
  const doc=make(),unit=doc.sections[0].units[1],calls=[];
  const rows=await prepare(index,doc),hit=invoke(rows,()=>false,contextBatchDraft,unit,()=>{calls.push('provider');return null;});
  assert.equal(calls.length,0);assert.equal(hit.a.text,target);assert.equal(hit.a.pageBoundRecovery,true);assert.equal(hit.a.verifiedProcedure,false);assert.equal(hit.reviewedPairReceipt.paintAuthority,false);
  // Source context change, override and new/candidate source never skip.
  for(const [other,blocked,idx] of [[make([previous+' changed',source,next]),false,index],[make(),true,index],[make(),false,await fixtureIndex('source-only')]]){
   const u=other.sections[0].units[1],r=await prepare(idx,other,()=>true,x=>blocked&&x===u),calls=[];
   assert.equal(invoke(r,()=>blocked,contextBatchDraft,u,()=>{calls.push('provider');return 'draft';}),'draft');assert.equal(calls.length,1);
  }
  assert.equal(contextBatchDraft(hit.reviewedPairReceipt,unit,'不同的現行規則'),null);
  doc.sections[0].units[0].orig+=' drift';assert.equal(hit.reviewedPairReceipt.current(),false);
 }
 assert.match(app,/contextBatchPage&&drafts\.some\(d=>d\.reviewedPairReceipt&&\(!d\.reviewedPairReceipt\.current\(\)/u);
 assert.match(app,/if\(reviewedPairReceipt&&!reviewedPairReceipt\.current\(\)\)throw Error/u);
 assert.match(app,/!reviewedMemoryPage&&!contextBatchPage&&!paragraphPage&&!splitClipDrafts.length&&!footerPageDrafts.length/u);
 assert.match(app,/verifiedProcedure===true&&!a.pageBoundRecovery/u);
});

test('SHA-only contextual relation is re-proven with current AND bundled terms in exact context, not universal learning',async()=>{
 const {reproveContextBatchRelation}=await import('../src/reviewed-pair-app-bridge.mjs');
 const {parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const terms=parseGlossary(defaultTerms('fab')),note='Preventive maintenance procedure';
 const source='MiraWIPES® are the key step for defect reduction and improved tool recovery',target='使用高纖無塵布（MiraWIPES®）是減少缺陷並改善復機的關鍵步驟。';
 const nativePageLines=['P5000 Chamber A TEOS SOP',note,source],ctx={nativePageLines,nativeDocumentLines:nativePageLines,maintenanceContext:true,documentMaintenanceContext:true,documentScope:'fab:amat-p5000-chamber-a-teos'};
 const row={scope:ctx.documentScope,profile:'fab',targetSHA:H(target),target:null,state:'context-verified-relation'};
 assert.equal(await reproveContextBatchRelation(source,row.targetSHA,terms,ctx,row),target);
 assert.equal(await reproveContextBatchRelation(source,row.targetSHA,terms,ctx,{...row,state:'verified-relation'}),null);
 for(const context of [{...ctx,nativePageLines:[source],nativeDocumentLines:[source],maintenanceContext:false,documentMaintenanceContext:false},{...ctx,documentScope:'fab:foreign'}])
  assert.equal(await reproveContextBatchRelation(source,row.targetSHA,terms,context,row),null);
 assert.equal(await reproveContextBatchRelation(source,H('foreign'),terms,ctx,row),null);
 assert.equal(await reproveContextBatchRelation(source,row.targetSHA,terms,ctx,row,()=>false),null);
});

test('hash-only structural Step label is exact, not a free-form action or universal learning',async()=>{
 const {bundledReviewedPairSourcePins,bundledReviewedPairIndex,bundledReviewedPairRoleProof}=await import('../src/reviewed-pair-bundled.mjs');
 const {reproveContextBatchRelation}=await import('../src/reviewed-pair-app-bridge.mjs');
 const pins=bundledReviewedPairSourcePins(),index=await bundledReviewedPairIndex();
 assert.equal(pins.length,1959);assert.equal(index.records,1959);assert.ok(pins.slice(0,1941).every(r=>r.target===null));assert.equal(pins.slice(1941).filter(r=>r.state==='approved-complete'&&typeof r.target==='string').length,18);
 assert.equal(pins.filter(r=>r.state==='source-only').length,7);
 assert.equal(pins.filter(r=>r.state==='structural-role-verified').length,616);
 const heading='Step 1:',record=pins.find(r=>r.role==='printed-step-heading'&&r.sourceSHA===H(heading));assert.ok(record);
 const context={maintenanceContext:true,nativePageLines:[heading],documentScope:null};
 const label=await reproveContextBatchRelation(heading,record.targetSHA,new Map(),context,record);
 assert.equal(H(label),record.targetSHA);
 for(const bad of ['Step 1: Open the valve.','Step X:','Step 1','step 1:'])assert.equal(await reproveContextBatchRelation(bad,record.targetSHA,new Map(),context,record),null);
 assert.equal(await reproveContextBatchRelation(heading,record.targetSHA,new Map(),context,{...record,role:'short-complete-action'}),null);
 assert.equal(bundledReviewedPairRoleProof({...record,targetSHA:H('foreign')}),null);
 assert.equal(await reproveContextBatchRelation(heading,record.targetSHA,new Map(),context,record,()=>false),null);
 const doc=make([previous,heading,next]),unit=doc.sections[0].units[1],lookup=await prepare(index,doc);
 const receipt=lookup.get(unit);assert.ok(receipt);
 const draft=contextBatchDraft(receipt,unit);assert.equal(draft.a.verifiedProcedure,false);assert.equal(draft.a.pageBoundRecovery,true);assert.equal(receipt.automaticStore,false);
});

test('new named header and closed label roles hold foreign model, continuation, action and forged identity',async()=>{
 const {exactReviewedNamedHeader,exactReviewedClosedLabel}=await import('../src/reviewed-pair-role-reproof.mjs');
 const {safeLabels}=await import('../src/core.mjs');
 const {bundledReviewedPairIndex,bundledReviewedPairSourcePins}=await import('../src/reviewed-pair-bundled.mjs');
 const {reproveContextBatchRelation}=await import('../src/reviewed-pair-app-bridge.mjs');
 const pins=bundledReviewedPairSourcePins(),ix=await bundledReviewedPairIndex();
 assert.equal(ix.records,1959);assert.equal(pins.filter(r=>r.state==='named-header-verified').length,72);assert.equal(pins.filter(r=>r.state==='typed-label-verified').length,553);
 const heading='LAM 9600 METAL ETCH PM PROCEDURE (CONT’D)',role='named-maintenance-procedure-header';
 assert.equal(exactReviewedNamedHeader(heading,'LAM 9600 金屬蝕刻保養程序（續）',role),true);
 for(const wrong of ['LAM 9601 金屬蝕刻保養程序（續）','LAM 9600 金屬蝕刻保養程序'])assert.equal(exactReviewedNamedHeader(heading,wrong,role),false);
 assert.equal(exactReviewedNamedHeader(heading+' REMOVE COVER','LAM 9600 金屬蝕刻保養程序（續）',role),false);
 assert.equal(exactReviewedNamedHeader(heading,'LAM 9600 金屬蝕刻保養程序（續）','named-equipment-module-heading'),false);
 const s='This Document For Reference Only',t=safeLabels(s),record=pins.find(r=>r.state==='typed-label-verified'&&r.sourceSHA===H(s));assert.ok(record);
 assert.equal(exactReviewedClosedLabel(s,t,record.role),true);
 assert.equal(exactReviewedClosedLabel(s+' Remove cover',t,record.role),false);
 assert.equal(exactReviewedClosedLabel(s,t,'objective-heading'),false);
 assert.equal(await reproveContextBatchRelation(s,record.targetSHA,new Map(),{nativePageLines:[s],maintenanceContext:false},record),t);
 assert.equal(await reproveContextBatchRelation(s,record.targetSHA,new Map(),{nativePageLines:[s],maintenanceContext:false},{...record,targetSHA:H('wrong')}),null);
 const doc=make([previous,s,next]),map=await prepare(ix,doc);assert.equal(map.has(doc.sections[0].units[1]),false,'closed label role does not waive exact native page/adjacent context');
});

test('corrected printed LAM model case explicitly revokes the single stale previous registry target',async()=>{
 const {bundledReviewedPairSourcePins}=await import('../src/reviewed-pair-bundled.mjs');
 const pins=bundledReviewedPairSourcePins(),rows=pins.filter(r=>r.edition==='d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3'&&r.page===1&&r.ordinal===5);
 assert.equal(rows.length,1);assert.equal(rows[0].sourceSHA,'333d05f4c7f4a6ddfa932150a259671e0799e941c565b8bec843679b848f23eb');
 assert.equal(rows[0].targetSHA,'a9d6698dd75eba35de120d3ce61773185d8d18ea00a4ef50145f68602d3124f7');
 assert.notEqual(rows[0].targetSHA,'567dbb247b56341d416b91993185d370c7eb79e8815bd8beaa0c467c997c21a6');
 assert.equal(rows[0].reviewEvidenceSHA,'371c624ef118f3474bed5e820d2719b0ee81eda0a8105c64df68850cac5759e1');assert.equal(rows[0].target,null);
});

test('prior fallback passes the actual default glossary pre-provider seam but rejects current glossary changes and corrections',async()=>{
 const {parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const row={edition:'a'.repeat(64),page:1,ordinal:2,sourceSHA:H(source),targetSHA:H(target),target:null,sourceNativeSHA:H('source-native'),sourceGeometrySHA:H('source-geometry'),nativeAnchorSHA:H('native-anchor'),contextSHA:await reviewedPairContextSHA({profile:'fab',scope:null,previousSHA:H(previous),sourceSHA:H(source),nextSHA:H(next)}),profile:'fab',scope:null,role:'complete-native-prose',state:'context-verified-relation',reviewEvidenceSHA:H('synthetic-prior-independent-review')};
 const index=await buildReviewedPairIndex([row],{verifyReview:r=>JSON.stringify(r)===JSON.stringify(row)?row.state:null,verifyApprovedFallback:async(r,doc,unit)=>({text:target,current:()=>doc.sections[0].units[1]===unit})});
 const doc=make([previous,source,next],row.edition),units=doc.sections[0].units,u=units[1],terms=parseGlossary(defaultTerms('fab')),context={nativePageLines:units.map(u=>u.text),maintenanceContext:true,documentScope:null};
 const args={doc,units,terms,context,current:()=>true,overridden:()=>false};const good=await prepareContextBatchPage(index,args);assert.equal(good.get(u)?.reviewedFallback,true);assert.equal(contextBatchDraft(good.get(u),u).a.verifiedProcedure,false);
 const changed=new Map(terms);changed.set('chamber','測試現行詞義');assert.equal((await prepareContextBatchPage(index,{...args,terms:changed})).has(u),false);assert.equal((await prepareContextBatchPage(index,{...args,overridden:v=>v===u})).has(u),false);
});
