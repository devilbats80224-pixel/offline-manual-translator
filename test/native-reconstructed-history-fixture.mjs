// Exact application restoration call site, using freshly prepared actual
// native source tokens and a serialized prior physical hold. External
// competing authority is explicitly controlled; no provider/browser.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {restoreReconstructedReadingPage} from '../src/reconstructed-history-reading.mjs';
import {nativeReviewedSplitBodyProjectionRevoked} from '../src/native-reviewed-split-body-projection.mjs';
import {readSplitClipNativeInput,readSplitClipLogicalDraft,readAdjacentLogicalDraft,readAdjacentLogicalIntactMember} from '../src/native-split-clip-runtime.mjs';
import {nativeParagraphMemberEstablished} from '../src/core.mjs';
import {captureAutomaticMemberMemory} from '../src/automatic-translation-memory.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {verifiedRecoveryForPdfUnit} from '../src/native-unnumbered-recovery.mjs';
import {verifiedInstitutionHeaderLiteral} from '../src/printed-literal-policy.mjs';
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
export async function verifyNativeReconstructedHistory({doc,section,tokens,terms,singles,groups,negative=false,sop=false}){
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const begin=app.indexOf('     if(restoreSplitByUnit.size){\n      const restoreScope='),end=app.indexOf('     const publicPending=',begin);
 assert.ok(begin>=0&&end>begin);
 const held=new Set([...singles.map(r=>r[1]-1),...groups.flatMap(r=>r[4].map(m=>m[0]))]);
 const lines=section.units.map(u=>u.orig),originalReceipt=JSON.parse(JSON.stringify({lines,result:lines,unresolved:lines.map((_,i)=>held.has(i))}));
 const byUnit=new Map();
 for(const t of tokens)for(const u of section.units)if(readSplitClipNativeInput(t,doc,section.p,u))byUnit.set(u,t);
 const restoreSplitReadings=[],restoreSplitUnits=new Set(byUnit.keys()),restoreLogicalOwners=new Map();
 let blocked=null,live=true;
 const reviewedCorrections=[],restoredContext={documentDigest:doc.fileDigest,sourcePage:section.p,nativePageLines:section.units.map(u=>u.text),
  nativeDocumentLines:doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),maintenanceContext:true};
 const env={restoreSplitByUnit:byUnit,restoreSplitReadings,restoreSplitUnits,restoreLogicalOwners,restoreReconstructedReadingPage,
  memoryScopeFor:()=> 'fab:synthetic',j:{doc,automaticScope:'fab:synthetic',docConsumables:null,reviewedTerms:null},restoreTerms:terms,restoreSplitCurrent:()=>live,
  corrections:reviewedCorrections,reviewedCorrections,activeGlossary:()=>'',reviewedStamp:'',catalogStamp:()=>'',reviewedCatalog:'',reviewedTerms:'',
  reviewedMemoryOverride:(_j,u)=>u===blocked,sourceConflictFor:()=>null,reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],restoreExactScope:'fab:document-'+doc.fileDigest,
  bundledReviewedPairIndex:async()=>null,prepareContextBatchPage:async()=>new Map(),reviewedDoc:doc,sourcePage:section,restoredContext,originalReceipt,receiptCurrent:()=>true,
  builtin:new Map(),reviewedMemory:{actions:new Map()},publicTechnicalPhraseReading:()=>null,publicTechnical:null,readApprovedDomainRelation,verifiedRecoveryForPdfUnit,currentFilenameFooter:()=>false,
  verifiedInstitutionHeaderLiteral,nativeParagraphMemberEstablished,memoryOption:{checkbox:{checked:!sop}},captureAutomaticMemberMemory,automaticMemory:[]};
 const call=()=>new AsyncFunction(...Object.keys(env),app.slice(begin,end))(...Object.values(env));
 if(negative&&groups.length){
  // Reopened snapshot lacking one held member may not resurrect the whole
  // target, even if source tokens are valid. This runs before the positive.
  const m=groups[0][4].at(-1)[0];originalReceipt.unresolved[m]=false;
  await call();assert.ok(!restoreSplitReadings.some(r=>r.logicalOwner?.group?.sourceSHA===groups[0][2]));
  // This negative invocation may have created independent other readings;
  // only use a standalone helper in subsequent checks, not stale records.
  return {negative:1,singles:0,groups:0};
 }
 await call();
 const groupSet=new Set(restoreSplitReadings.map(r=>r.logicalOwner?.group).filter(Boolean));
 for(const [_,ordinal,,,target] of singles){
  const r=restoreSplitReadings.find(r=>r.ordinal===ordinal-1);
  assert.equal(r?.logicalOwner,null);assert.equal(readSplitClipLogicalDraft(r.token,doc,section.p,section.units[r.ordinal])?.reviewedRelation?.targetSHA,target);
 }
 for(const [_,first,source,target,members] of groups){
  const selected=[...groupSet].filter(g=>g.sourceSHA===source);assert.equal(selected.length,1);
  const g=selected[0],records=restoreSplitReadings.filter(r=>r.logicalOwner?.group===g);
  assert.equal(readAdjacentLogicalDraft(g,doc)?.reviewedRelation?.targetSHA,target);
  assert.equal(records.length,members.length);
  assert.ok(records.every(r=>restoreSplitUnits.has(section.units[r.ordinal])));
  for(const r of records)if(!r.token)assert.equal(readAdjacentLogicalIntactMember(g,doc,section.p,section.units[r.ordinal])?.sourceSHA,r.sourceSHA);
 }
 // Verify the same live app reading card renderer against reconstructed
 // records and the saved physical row. No history receipt target is used.
 const nativeSplitClipReadings=new WeakMap([[originalReceipt,restoreSplitReadings]]);
 const readStart=app.indexOf('function nativeSplitClipSection('),readEnd=app.indexOf('function nativeParagraphSection(',readStart);
 const view=new Function('j','body','nativeSplitClipReadings','readSplitClipNativeInput','termsFor','readSplitClipLogicalDraft','readAdjacentLogicalIntactMember','nativeReviewedSplitBodyProjectionRevoked',app.slice(readStart,readEnd)+'return nativeSplitClipSection(j,body);');
 const job={doc,sections:[originalReceipt]};
 const printed=view(job,originalReceipt,nativeSplitClipReadings,readSplitClipNativeInput,()=>terms,readSplitClipLogicalDraft,readAdjacentLogicalIntactMember,nativeReviewedSplitBodyProjectionRevoked);
 if(singles.length||groups.length)assert.ok(printed?.current());
 for(const [_,ordinal,,,target] of singles){
  const r=restoreSplitReadings.find(r=>r.ordinal===ordinal-1),index=restoreSplitReadings.indexOf(r);
  assert.equal(printed.targets[index],readSplitClipLogicalDraft(r.token,doc,section.p,section.units[r.ordinal]).text);
 }
 const cardStart=app.indexOf('  if(j){\n   const groups=[...new Set((nativeSplitClipReadings.get(s)'),cardEnd=app.indexOf('  // Fresh committed attempt metadata',cardStart);
 const card=new Function('j','s','nativeSplitClipReadings','readAdjacentLogicalDraft','document','el','main','nativeReviewedSplitBodyProjectionRevoked',app.slice(cardStart,cardEnd));
 const nodes=[],createElement=()=>({dataset:{},children:[],append(...x){this.children.push(...x);}});
 card(job,originalReceipt,nativeSplitClipReadings,readAdjacentLogicalDraft,{createElement},{append:x=>nodes.push(x)},null,nativeReviewedSplitBodyProjectionRevoked);
 assert.equal(nodes.length,groups.length);
 for(const n of nodes)assert.ok(n.children[1].textContent&&n.dataset.nativeAdjacentLogicalReading==='true');
 assert.ok(section.units.every(u=>u.tr===null));
 // Source conflict arriving after preparation revokes the entire group
 // even when it later disappears; do not resurrect a stale cached reading.
 if(groups.length){const g=[...groupSet][0],records=restoreSplitReadings.filter(r=>r.logicalOwner?.group===g);
  blocked=section.units[records.at(-1).ordinal];assert.equal(records[0].logicalOwner.current(),false);
  blocked=null;assert.equal(records[0].logicalOwner.current(),false);assert.equal(readAdjacentLogicalDraft(g,doc),null);}
 return {singles:singles.length,groups:groups.length,negative:groups.length?1:0};
}
