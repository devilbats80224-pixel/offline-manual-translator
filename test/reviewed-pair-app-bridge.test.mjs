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
  // This isolated batch bridge test has no separately re-proved recovered
  // owner. The actual shared branch must continue to ordinary provider when
  // neither exact source route supplies a current receipt.
  'const recoveredTargets=new Map(),abrasiveBath=null,nativeObjective=null,remembered=null,lexicalLabel=null,builtinText=null,autoHit=null,controlledDraft=null,panelLabel=null;'+declaration+branch+'return provider();');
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
 assert.equal(pins.length,1971);assert.equal(index.records,1971);assert.equal(H(JSON.stringify(pins.slice(0,1959))),'22c204e42dcec4979c10cd28b0540e42cbf69d0240f583e0d3410c18fb8b6651');assert.equal(H(JSON.stringify(pins.slice(1959,1967))),'d05875ce1aefb40eccf088a73940dd6b2c267368e7947e04040bd910a8fdb9d3');assert.equal(pins[1967].sourceSHA,'2962b7334a56a5208c7ca2ee5142319537fff3fa1018d5dfb670e0da78911781');assert.equal(pins[1967].targetSHA,'c133fa4b87d002399b8b88e465a81e1ce1c6f30514cdb940fab88b695a170d35');assert.ok(pins.slice(0,1941).every(r=>r.target===null));assert.equal(pins.slice(1941).filter(r=>r.state==='approved-complete'&&typeof r.target==='string').length,30);
 assert.deepEqual(pins.slice(1968).map(r=>[r.ordinal,r.sourceSHA,r.targetSHA,r.contextSHA]),[
  [6,'64b8f1892802075d38d1aa3af25eb324d5cb882ae67aa7cd2d666bc55f0664b6','9e6586c296b9f024a2afc77c39296595b6716c1c0f3828339b8e700841d207bf','45b4468553172e8f535f63241ce8490f94bdcef22192c9b908fdb46c6f905abb'],
  [8,'6545d82c68a391ff0123fd4b6c13bf010c451f7b31271294cf5979a50c9c34fb','e9f3eca9993ac809f048378fc69b7614ec519c0104dc3276a3174ca779ce087d','d480a8315569ffd17a072b5ed04245f577575f44b861e3294609ae57eae74ed7'],
  [14,'d38db904ab97b77da311ce2559cbe3bb392f614f659fcc7736ce1a06825db1af','d6f593a8df9b9b19f7d2cf73995c0fb41569c9abf065e5175241b26be2e68302','f85a5cae99502ec477f22998fb9fd140567c37fb79096a2e8f2d6195540865de']
 ]);
 assert.ok(pins.slice(1968).every(r=>r.edition==='c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3'&&r.page===3&&r.scope==='fab:amat-wxz-wxp'&&r.reviewEvidenceSHA==='1b2c4a974d6a6e67acb65bae26adbb69521fca0778973a0acbd722eb88aadbbb'));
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
 assert.equal(ix.records,1971);assert.equal(pins.filter(r=>r.state==='named-header-verified').length,72);assert.equal(pins.filter(r=>r.state==='typed-label-verified').length,553);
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

test('one-use reviewed association commit distinguishes placement from current semantic reading and never grants generic learning',async()=>{
 const {beginReviewedPairCommit}=await import('../src/reviewed-pair-index.mjs');
 const ix=await fixtureIndex();
 const fixture=async()=>{const doc=make(),unit=doc.sections[0].units[1];let running=true,revision=0;const receipts=await prepare(ix,doc,()=>running),receipt=receipts.get(unit);assert.ok(receipt);
  return {doc,unit,receipt,stop:()=>{running=false;},change:()=>{revision++;},restore:()=>{revision=0;},current:()=>revision===0};};
 for(const placed of [false,true]){
  const x=await fixture(),{doc,unit,receipt,current}=x;
  assert.equal(beginReviewedPairCommit(receipt,{doc:{...doc},unit,target,current}),null);
  assert.equal(beginReviewedPairCommit(receipt,{doc,unit,target:'不同語義',current}),null);
  assert.equal(beginReviewedPairCommit({...receipt},{doc,unit,target,current}),null);
  const finish=beginReviewedPairCommit(receipt,{doc,unit,target,current});assert.ok(finish);if(placed)unit.tr=target;
  const proof=finish({placed});assert.ok(proof?.current());assert.equal(finish({placed}),null);
  assert.equal(proof.automaticStore,false);assert.equal(proof.paintAuthority,false);
  x.stop();assert.equal(receipt.current(),false);assert.equal(proof.current(),true);
  x.change();assert.equal(proof.current(),false);x.restore();assert.equal(proof.current(),false);
 }
 for(const mutation of ['wrong-target','foreign-source','nonselected-neighbor','revision','unplaced-target','wrong-placement-claim']){
  const x=await fixture(),{doc,unit,receipt,current}=x,finish=beginReviewedPairCommit(receipt,{doc,unit,target,current});assert.ok(finish);
  if(mutation==='wrong-target')unit.tr='不同語義';
  if(mutation==='foreign-source')unit.text+=' drift';
  if(mutation==='nonselected-neighbor')doc.sections[0].units[0].text+=' changed';
  if(mutation==='revision')x.change();
  if(mutation==='unplaced-target')unit.tr=target;
  assert.equal(finish({placed:mutation!=='unplaced-target'}),null);assert.equal(finish({placed:false}),null);
 }
 // Later changes to either the current source or committed target revoke
 // the privately minted witness, even after restoring the prior data.
 for(const which of ['source','target','neighbor']){
  const x=await fixture(),{doc,unit,receipt,current}=x,finish=beginReviewedPairCommit(receipt,{doc,unit,target,current});unit.tr=target;const proof=finish({placed:true});assert.ok(proof.current());
  const u=which==='neighbor'?doc.sections[0].units[2]:unit,key=which==='target'?'tr':'text',old=u[key];u[key]+=' drift';assert.equal(proof.current(),false);u[key]=old;assert.equal(proof.current(),false);
 }
});

test('actual app committed-pair guard retains the exact source policy after batch end but revokes selection, terms, correction and session ABA',async()=>{
 const {beginReviewedPairCommit}=await import('../src/reviewed-pair-index.mjs'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('        const batchSelectionEpoch=nativeSelectionEpoch,bodyDocument=coverageDoc;'),b=app.indexOf('        const batchReadings=',a);assert.ok(a>0&&b>a);
 const getGuard=new Function('bindings',`const {j,coverageDoc,s,index,terms,batchTerms,batchSession,batchSessionState,automaticRevision,jobs,scope,exactScope,correctionSnapshot,catalog,coverageRevision,reviewedMemoryOverride,reviewedMemoryOverridePresent,privateEntriesFor,sourceConflictFor,findScopedCorrection,activePrivateEntriesFor}=bindings;let nativeSelectionEpoch=1,running=j,cancelled=false;const multi=false,bodyWorkOwners={has:job=>running===job};const signal={aborted:false};`+app.slice(a,b)+`return {batchCurrent,pairCommitCurrent,stop(){running=null;},selection(n){nativeSelectionEpoch=n;}};`);
 const ix=await fixtureIndex();
 for(const mode of ['selection','term','revision','correction','raw-private','session']){
  const doc=make(),unit=doc.sections[0].units[1],j={doc,sessionContextualEntries:[]},terms=new Map(),rev=['current'];let correction=false,raw=false;
  const guard=getGuard({j,coverageDoc:doc,s:doc.sections[0],index:0,terms,batchTerms:JSON.stringify([...terms]),batchSession:j.sessionContextualEntries,batchSessionState:'[]',automaticRevision:['current'],jobs:[j],scope:'test',exactScope:'exact',correctionSnapshot:[],catalog:[],coverageRevision:()=>rev,
   reviewedMemoryOverride:()=>correction,reviewedMemoryOverridePresent:entries=>entries.length>0,privateEntriesFor:()=>[],sourceConflictFor:()=>false,findScopedCorrection:()=>null,activePrivateEntriesFor:()=>raw?[{scope:'exact',source:unit.text,association:{version:2,edition:doc.fileDigest,page:1}}]:[]});
  const receipt=(await prepare(ix,doc,guard.batchCurrent)).get(unit);assert.ok(receipt);
  const finish=beginReviewedPairCommit(receipt,{doc,unit,target,current:()=>guard.pairCommitCurrent(unit)});assert.ok(finish);unit.tr=target;
  const proof=finish({placed:true});assert.ok(proof?.current());guard.stop();assert.equal(guard.batchCurrent(),false);assert.equal(proof.current(),true);
  const changes={selection:()=>{guard.selection(2);return ()=>guard.selection(1);},term:()=>{terms.set('chamber','其他');return ()=>terms.delete('chamber');},revision:()=>{rev[0]='drift';return ()=>{rev[0]='current';};},correction:()=>{correction=true;return ()=>{correction=false;};},'raw-private':()=>{raw=true;return ()=>{raw=false;};},session:()=>{j.sessionContextualEntries.push({});return ()=>j.sessionContextualEntries.pop();}};
  const restore=changes[mode]();assert.equal(proof.current(),false);restore();assert.equal(proof.current(),false);
 }
});

test('actual active SOP raw wrong-sense exact private slot reserves the fallback before bundled/model, foreign or memory-off does not',async()=>{
 const {unrelatedDomainSenseIssues}=await import('../src/domain-source-sense.mjs'),{reviewedMemoryOverridePresent}=await import('../src/reviewed-memory-revalidation.mjs'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const aa=app.indexOf('const activePrivateEntriesFor=');const ab=app.indexOf('const exactPrivateSlotsFor=',aa),a=app.indexOf('        const knownPrivateSlot='),b=app.indexOf('        // Only the committed exact pair',a),h=app.indexOf('          if(!abrasiveBath&&!nativeObjective&&remembered===null&&!lexicalLabel){const held=knownPrivateHold(u);if(held)return held;}'),he=app.indexOf('          const refreshedReviewed=',h);assert.ok(aa>=0&&ab>aa&&a>=0&&b>a&&h>=0&&he>h);
 const gate=new Function('bindings',`const {fullSopOffline,memoryOption,corrections,unrelatedDomainSenseIssues,j,scope,exactScope,coverageDoc,s,reviewedMemoryOverride,reviewedMemoryOverridePresent,sourceConflictFor,catalog,terms,correctionSnapshot,findScopedCorrection,batchCurrent,nativeSelectionEpoch,batchSelectionEpoch,alternatePageContext,pageSourceContextCurrent,coverageRevision}=bindings;const selectionCurrent=()=>nativeSelectionEpoch===batchSelectionEpoch;`+app.slice(aa,ab)+app.slice(a,b)+'return {knownPrivateSlot,knownPrivateHold,batchOwnerOverridden,batchOverridden,privateEntriesFor};');
 const fallback=new Function('coverageDoc','u','knownPrivateHold','provider','const abrasiveBath=null,nativeObjective=null,remembered=null,lexicalLabel=null;'+app.slice(h,he)+'return provider();');
 const doc=make(),u=doc.sections[0].units[1],ix=await fixtureIndex(),exactScope='fab:document-'+doc.fileDigest;
 const {captureImageCoverageContext,pageSourceContextCurrent}=await import('../src/upload-coverage.mjs'),revision=['exact'],sourceToken=captureImageCoverageContext(doc,1,revision);assert.ok(sourceToken);
 const conflictStart=app.indexOf('          if(conflict){\n            const held=knownPrivateHold(u);'),conflictEnd=app.indexOf('            let fallbackCurrent=null;',conflictStart);assert.ok(conflictStart>0&&conflictEnd>conflictStart);
 const conflictInvoke=new Function('u','knownPrivateHold','batchOwnerOverridden','translateDraft','readPrintedConflict','const conflict=true,catalog=null,terms=new Map(),renderContext={},lane=0,requestMeta=()=>null;return(async()=>{'+app.slice(conflictStart,conflictEnd)+'return a;}})();');
 const raw={scope:exactScope,source,translation:'保養前檢查大學。',association:{version:2,edition:doc.fileDigest,page:1}};assert.ok(unrelatedDomainSenseIssues(raw.source,raw.translation).length);
 for(const [mode,entry,expected] of [['sop',raw,true],['ordinary-off',raw,false],['sop',{...raw,association:{...raw.association,page:2}},false],['sop',{...raw,association:{...raw.association,edition:'f'.repeat(64)}},false],['sop',{...raw,source:'Other source.'},false]]){
  const j={doc,sessionContextualEntries:[entry]},bindings={fullSopOffline:mode==='sop',memoryOption:{checkbox:{checked:false}},corrections:[entry],unrelatedDomainSenseIssues,j,scope:'fab',exactScope,coverageDoc:doc,s:doc.sections[0],reviewedMemoryOverride:()=>false,reviewedMemoryOverridePresent,sourceConflictFor:()=>false,catalog:[],terms:new Map(),correctionSnapshot:[],findScopedCorrection:()=>null,batchCurrent:()=>true,nativeSelectionEpoch:1,batchSelectionEpoch:1,alternatePageContext:sourceToken,pageSourceContextCurrent,coverageRevision:()=>revision};
  const g=gate(bindings);assert.equal(g.privateEntriesFor(j).length,0);assert.equal(g.batchOverridden(u),expected);
  const result=await prepare(ix,doc,()=>true,g.batchOverridden);assert.equal(result.has(u),!expected);
  let provider=0;const draft=fallback(doc,u,g.knownPrivateHold,()=>{provider++;return null;});
  assert.equal(provider,expected?0:1);
  let conflictCalls=0;const conflictDraft=await conflictInvoke(u,g.knownPrivateHold,g.batchOwnerOverridden,()=>{conflictCalls++;return 'ordinary conflict draft';},async(_text,_catalog,_terms,translate,context)=>{assert.equal(context.partNumberOverride,g.batchOwnerOverridden(u));return translate(source,'primary');});
  assert.equal(conflictCalls,expected?0:1);
  if(expected){assert.equal(draft.a.text,source);assert.equal(draft.a.untranslated,true);assert.equal(draft.a.issue,'active-owner-known-held');assert.equal(draft.a.pageBoundRecovery,true);assert.ok(draft.fallbackCurrent());assert.ok(conflictDraft.fallbackCurrent());await Promise.resolve();
   const active=j.sessionContextualEntries;active.pop();assert.equal(draft.fallbackCurrent(),false);assert.equal(conflictDraft.fallbackCurrent(),false);active.push(entry);assert.equal(draft.fallbackCurrent(),false);assert.equal(conflictDraft.fallbackCurrent(),false);
   const {revokeStaleFallbackOwnerDrafts}=await import('../src/current-fallback-owner-draft.mjs');const revoked=revokeStaleFallbackOwnerDrafts([draft,conflictDraft]);assert.ok(revoked.every(d=>d.a.text===source&&d.a.untranslated===true&&d.a.issue==='current-source-owner-held'&&!d.fallbackCurrent));
  }else{assert.equal(conflictDraft,'ordinary conflict draft');}

 }
 const commitStart=app.indexOf('        const knownPrivateHeldDrafts='),publish=app.indexOf('        j.sections.push(entry);',commitStart),seal=app.indexOf('await sealTranslationAssociationPage(',commitStart);assert.ok(commitStart>0&&seal>commitStart&&publish>seal);
 assert.match(app.slice(commitStart,seal),/drafts=revokeStaleFallbackOwnerDrafts\(drafts/);assert.doesNotMatch(app.slice(seal,publish),/if\(!knownPrivateHeldCurrent\(\)\)throw Error/u);

});

test('actual body lookup accepted exact context links only same captured unit model requests',async()=>{
 const {recordLocalModelRequest,requestMeta,typedReviewedPairEligibilityObservation}=await import('../src/local-model-request-observation.mjs');
 const before=globalThis.__observeLocalModelRequests;globalThis.__observeLocalModelRequests=true;
 try{
  const ix=await fixtureIndex(),doc=make(),units=doc.sections[0].units,context={nativePageLines:units.map(u=>u.text),maintenanceContext:true};
  const receipts=await prepareContextBatchPage(ix,{doc,units,current:()=>true,overridden:()=>false,terms:new Map(),context,observeEligibility:true});assert.equal(receipts.get(units[1]).text,target);
  const first=typedReviewedPairEligibilityObservation(globalThis.__readReviewedPairEligibility());assert.equal(first.eligible['approved-current'],1);assert.equal(first.eligible['no-catalogue'],2);assert.equal(first.bodyRequests,0);
  recordLocalModelRequest('controlled request',requestMeta('body',context,units[1],'primary'));recordLocalModelRequest('controlled request',requestMeta('body',context,units[0],'primary'));recordLocalModelRequest('controlled request',requestMeta('body',{},units[1],'primary'));
  const result=typedReviewedPairEligibilityObservation(globalThis.__readReviewedPairEligibility());assert.deepEqual(result.sameCapturedOwnerContextRequests,{'approved-current':1,'no-catalogue':1});assert.equal(result.unboundBodyRequests,1);assert.equal(result.bodyRequests,3);
  assert.equal(/Inspect the chamber|controlled request|保養前檢查/u.test(JSON.stringify(result)),false);
 }finally{globalThis.__observeLocalModelRequests=before;}
});
