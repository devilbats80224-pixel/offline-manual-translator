import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {findScopedCorrection,fileCorrectionScope} from '../src/translation-memory.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {revalidatePrintedIdentityCandidate,revalidateReviewedPdfPage,captureReviewedMemorySource,reviewedMemoryOverridePresent,reviewedMemoryShouldRefresh} from '../src/reviewed-memory-revalidation.mjs';

// Synthetic repeated product role, independent of a private manual or TM.
const source='Figure below shows how much more deposition the Foamtec International MiraWIPE™ can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE™ FINAL IPA WIPE PROCEDURE the most CRITICAL STEP of the PM procedure.';
const context={maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false};
const terms=()=>parseGlossary(defaultTerms('fab'));
const mark=s=>(s.match(/MiraWIPE™/gu)??[]).length;
test('stale exact TM reading yields to the current independent complete role without inference or learning authority',async()=>{
 const canonical=await renderText(source,terms(),()=>assert.fail('no inference'),context);
 const prior=canonical.text.replace(/MiraWIPE™(?=[^M]*$)/u,'');
 assert.equal(mark(source),2);assert.equal(mark(prior),1);
 assert.deepEqual(translationIssues(source,prior,true),['mirawipe-material-role','changed-trademark']);
 const next=await revalidatePrintedIdentityCandidate({source,prior,terms:terms(),profile:'fab',context,current:()=>true});
 assert.equal(next.prior,prior);assert.equal(next.draft.text,canonical.text);
 assert.equal(mark(next.draft.text),2);assert.deepEqual(translationIssues(source,next.draft.text,true),[]);
 const incomplete=canonical.text.replace(/MiraWIPE™ 高纖無塵布(?=[^M]*$)/u,'MiraWIPE™');
 assert.deepEqual(translationIssues(source,incomplete,true),['mirawipe-material-role']);
 assert.equal(reviewedMemoryShouldRefresh(next,source,incomplete),true);assert.equal(reviewedMemoryShouldRefresh(next,source,canonical.text),false);
 const more=await revalidatePrintedIdentityCandidate({source,prior:incomplete,terms:terms(),profile:'fab',context,current:()=>true});assert.equal(more.draft.text,canonical.text);
 assert.equal(next.draft.verifiedProcedure,true);assert.equal(next.draft.review,false);assert.equal(next.draft.pageBoundRecovery,true);
 assert.equal(await revalidatePrintedIdentityCandidate({source,prior:canonical.text,terms:terms(),profile:'fab',context,current:()=>true}),null);
});
test('unsupported source or role, absent independent proof, and live drift never promote stale TM',async()=>{
 const canonical=await renderText(source,terms(),()=>assert.fail('no inference'),context);
 const prior=canonical.text.replace(/MiraWIPE™(?=[^M]*$)/u,'');
 const unsupported=source.replace('most CRITICAL STEP','most RELEVANT STEP');
 for(const [s,profile] of [[unsupported,'fab'],[source,'unknown']]){
  const next=await revalidatePrintedIdentityCandidate({source:s,prior,terms:terms(),profile,context,current:()=>true});
  assert.equal(next.draft.text,prior);assert.equal(next.draft.review,true);assert.equal(next.draft.untranslated,true);assert.equal(next.draft.verifiedProcedure,undefined);
 }
 let n=0;await assert.rejects(()=>revalidatePrintedIdentityCandidate({source,prior,terms:terms(),profile:'fab',context,current:()=>++n===1}),/source context changed/u);
 const foreign=await revalidateReviewedPdfPage({edition:'0'.repeat(64),page:1,units:[{text:source,orig:source}],terms:terms(),profile:'fab',
  context:{...context,documentDigest:'0'.repeat(64),sourcePage:1,nativePageLines:[source]}});
 assert.equal(foreign.actions.size,0);assert.equal(foreign.readings.size,0);
});
test('fresh, restored, partial and warm consumers use the same current source-bound TM guard; no auto proposal',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.equal([...app.matchAll(/await revalidateReviewedPdfPage\(/gu)].length,4);
 assert.doesNotMatch(app,/await lookupReviewedPdfPage\(/u);
 assert.match(app,/const refreshedReviewed=.*reviewedMemory\.actions\.get\(u\)[\s\S]*?reviewedMemoryCurrent:reviewedMemory\.current/u);
 assert.match(app,/reviewedMemoryShouldRefresh\(refreshedMemory,u.text,restoredRow\.result\[k\]\)[\s\S]*?restoredRow\.result\[k\]=refreshedMemory\.draft\.text/u);
 assert.match(app,/reviewedMemoryShouldRefresh\(refreshedMemory,u.text,cached\.result\[k\]\)[\s\S]*?revisedResults\[k\]=refreshedMemory\.draft\.text/u);
 assert.match(app,/reviewedMemoryPage&&drafts\.some\(d=>d\.reviewedMemoryCurrent&&!d\.reviewedMemoryCurrent\(\)\)/u);
 assert.match(app,/!automaticPage&&!reviewedMemoryPage&&!contextBatchPage&&!paragraphPage&&!splitClipDrafts.length&&!footerPageDrafts\.length&&!labelGroupDrafts.length&&!knownPrivateHeldDrafts.length&&lines\.length%3===0/u);
 assert.equal([...app.matchAll(/sourceCurrent:reviewedMemorySource\(/gu)].length,4);
 assert.match(app,/if\(receipt\[i\]!==originalReceipt\|\|!reviewedMemory.current\(\)\|\|restoreLabelCurrent.some\(check=>!check\(\)\)\)[\s\S]*?receipt\[i\]=restoredRow;\s*for\(const commit of stagedPuts\)commit\(\)/u);
 assert.match(app,/saved\.sourceCurrent\(\)\?saved:null/u);
 assert.equal([...app.matchAll(/overridden:u=>reviewedMemoryOverride\(j,u\)/gu)].length,4);
 assert.doesNotMatch(app,/\$\('learning-collect'\)\.checked/u);
 assert.match(app,/refreshedReviewed\.draft,remembered:null,builtinText:refreshedReviewed\.draft\.untranslated\?null:refreshedReviewed\.draft\.text,autoHit:null/u);
 assert.match(app,/verifiedProcedure===true&&!a\.pageBoundRecovery&&!a\.review&&!a\.issue&&remembered===null&&builtinText===null&&autoHit===null[\s\S]*?offerAutomaticProposal/u);
 assert.match(app,/verifiedProcedure===true&&!a\.pageBoundRecovery/u);
});

test('both named and exact file correction presence block stale reuse even when accepted lookup excludes the raw correction',()=>{
 const scope='fab:amat-endura-buffer',exact=fileCorrectionScope('fab','1'.repeat(64));
 const ordinary='Open the chamber for inspection.';
 const correction={scope:exact,source:ordinary,translation:'開啟腔室以檢查。'};
 assert.equal(findScopedCorrection([correction],scope,ordinary),null);
 assert.equal(findScopedCorrection([correction],exact,ordinary),correction.translation);
 assert.equal(reviewedMemoryOverridePresent([correction],scope,exact,ordinary),true);
 assert.equal(reviewedMemoryOverridePresent([{...correction,scope}],scope,exact,ordinary),true);
 const rejected={...correction,translation:'使用牽引工具。'};
 assert.equal(findScopedCorrection([rejected],exact,ordinary),null);
 assert.equal(reviewedMemoryOverridePresent([rejected],scope,exact,ordinary),true);
 assert.equal(reviewedMemoryOverridePresent([{...correction,scope:'fab:amat-endura-transfer'}],scope,exact,ordinary),false);
 assert.equal(reviewedMemoryOverridePresent([{...correction,source:ordinary+' Additional.'}],scope,exact,ordinary),false);
 assert.equal(reviewedMemoryOverridePresent([],scope,exact,ordinary),false);
});

test('known-negative immutable reviewed scope avoids all whole-document source scans, not just inference',async()=>{
 // Exact source edition from the actual 18-page fixed corpus replay. This
 // legacy reviewed catalogue has no record; the shared TM index is separate.
 const edition='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
 const sections=Array.from({length:18},(_,i)=>({p:i+1,units:[{text:'Inspect the test fixture.',orig:'Inspect the test fixture.'}]}));
 let captures=0,overrides=0,checks=0;
 const doc={fileDigest:edition,sections};
 for(const section of sections){
  const sourceCurrent=captureReviewedMemorySource({doc,section,terms:terms(),profile:'fab',current:()=>{checks++;return true;},
   revision:()=>{captures++;return [];},readTerms:terms,readProfile:()=> 'fab'});
  const result=await revalidateReviewedPdfPage({edition,page:section.p,units:section.units,terms:terms(),profile:'fab',
   sourceCurrent,overridden:()=>{overrides++;return false;}});
  assert.equal(result.readings.size,0);assert.equal(result.actions.size,0);assert.equal(result.current(),true);
 }
 assert.deepEqual({captures,overrides,checks},{captures:0,overrides:0,checks:0});
 // A catalogue-positive edition/page still constructs the original scope
 // fence, even if the supplied source does not match any reviewed group.
 doc.fileDigest='1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51';
 const section=sections[4],sourceCurrent=captureReviewedMemorySource({doc,section,terms:terms(),profile:'fab',
  revision:()=>{captures++;return [];},current:()=>true,readTerms:terms,readProfile:()=> 'fab'});
 const result=await revalidateReviewedPdfPage({edition:doc.fileDigest,page:5,units:section.units,terms:terms(),profile:'fab',sourceCurrent,
  overridden:()=>{overrides++;return false;}});
 assert.equal(result.readings.size,0);assert.equal(result.actions.size,0);
 assert.ok(captures>0);assert.ok(overrides>0);
});
