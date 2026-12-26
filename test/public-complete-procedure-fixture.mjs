// Actual native source fixture only. No provider, no owner admission or
// native paint proof. Execute the same app's fresh/restore/partial branches.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,completePublicProcedureCandidate} from '../src/public-technical-phrases.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const segment=(begin,end,from=0)=>{const a=app.indexOf(begin,from),b=app.indexOf(end,a);assert.ok(a>=0&&b>a);return app.slice(a,b);};
export async function verifyPublicCompleteProcedureFixture(doc,section,group,lexicalConflict){
 const rows=group.rows,expected=rows.map(r=>r.target),units=rows.map(r=>section.units[r.index]);
 assert.ok(units.every((u,i)=>completePublicProcedureCandidate(u.text,expected[i])));
 let blocked=null;
 const token=await preparePublicTechnicalPhrasePage(doc,section,{overridden:u=>u===blocked||lexicalConflict(u)});
 const pending=rows.map((r,i)=>({u:units[i],k:r.index,reading:publicTechnicalPhraseReading(token,units[i])}));
 assert.deepEqual(pending.map(x=>x.reading?.text),expected);
 assert.ok(pending.every(x=>x.reading.sourceOnly&&!x.reading.ownerApproved&&!x.reading.paintAuthority&&!x.reading.primaryOnly));
 const select=new Function('publicTechnical','u','publicTechnicalPhraseReading','preserveInstruction',segment('const technical=publicTechnicalPhraseReading(publicTechnical,u);','const domainReading=readApprovedDomainRelation'));
 const drafts=pending.map(x=>select(token,x.u,publicTechnicalPhraseReading,()=>false));
 assert.ok(drafts.every(x=>x.a.publicTechnicalToken===token&&x.a.verifiedProcedure===false&&x.a.pageBoundRecovery&&x.autoHit===null));
 const common={publicTechnicalPhraseReading,guardDomainSenseDraft,commitPublicPrimaryBodyReadings,preserveInstruction:()=>false,safety:()=>false,stageSafety:()=>false,proposeNativePaperSafetyLabel:()=>false,reviewedMemory:{current:()=>true},footerCurrent:[],storedChecked:false,associationToken:null,focus:false,liveReader:(_job,{row})=>{assert.equal(row[0],section.p-1);assert.ok(Number.isInteger(row[1])&&row[1]>=0);const index=rows.findIndex(r=>section.units[r.index]===row[2]);assert.ok(index>=0);assert.equal(row[3],row[4]?row[2].text:expected[index]);}};
 // These isolated exact group-only branches have no ordinary stored-row
 // draft check preceding publicPending. Mirror production initial false;
 // the separate ordinary stored-row tests exercise the true guard.
 // No association ledger is created by this source-only extracted branch;
 // the real live row notification is checked at the fixture boundary.
 const restoreStart=app.indexOf('const publicCurrent=publicPending.every(');
 const restoreEnd=app.indexOf('    }\n    // An approved reading',restoreStart);assert.ok(restoreStart>=0&&restoreEnd>restoreStart);
 // This isolated complete-procedure fixture stages no source-only
 // logical row. Bind its genuine empty lane without removing the actual
 // guard; the stale nonempty owner negative uses that same app seam.
 const restore=new Function(...Object.keys(common),'receipt','j','publicPending','publicTechnical','keepOriginal','split','let provePublicResult=true,i=0;const originalReceipt=receipt[i],restoredRow={...originalReceipt,result:[...originalReceipt.result],unresolved:[...originalReceipt.unresolved]},stagedMemory=true,stagedPuts=[],put=(u,t)=>stagedPuts.push(()=>u.put(t)),restoreFooterDrafts=[],restoreLabelCurrent=split?.labelCurrent??[],receiptCurrent=()=>receipt[i]===originalReceipt;const restoreSplitUnits=split?.units??new Set(),restoreSplitReadings=[],restoreLogicalOwners=split?.owners??new Map(),restoreSplitCurrent=()=>true;'+app.slice(restoreStart,restoreEnd));
 const partial=new Function(...Object.keys(common),'publicPending','publicTechnical','revisedResults','revisedUnresolved','stagedPuts','signal','partial','let foreignHomeReview=false,addedIncomplete=0,keptOriginal=0;'+segment('const publicCurrent=publicPending.every(','if(addedIncomplete)j.incomplete=',restoreEnd));
 const fresh=new Function(...Object.keys(common),'drafts','j','$','canonicalMiraWipeReading','clearReviewedContextualNative','lines','texts','unresolved','hints','terms','signal','s','i','return (async()=>{let keptOriginal=0,review=false,caution=false,automaticPage=false,syntheticPublic=false,speculative=false;'+segment('const publicPageDrafts=drafts.filter(','        if(!focus&&exactPrivateSlotsFor(j))')+'})()');
 const body=()=>({lines:section.units.map(u=>u.text),result:section.units.map(()=> 'old target'),unresolved:section.units.map(()=>false),review:false});
 const clear=()=>{for(const u of units)u.put(null);};
 const mark=()=>{for(const u of units)u.put('old target');};
 const check=(out,stale)=>{assert.deepEqual(rows.map(r=>out[r.index]),stale?units.map(u=>u.text):expected);for(const [i,u] of units.entries())assert.equal(u.tr||null,stale?null:expected[i]);};
 const run=async stale=>{
  mark();const receipt=[body()];restore(...Object.values(common),receipt,{},pending,token,()=>{});check(receipt[0].result,stale);
  mark();const revised=body();partial(...Object.values(common),pending,token,revised.result,revised.unresolved,[],{aborted:false},{current:()=>true});check(revised.result,stale);
  clear();const texts=[],hints=[];await fresh(...Object.values(common),drafts,{doc},()=>({checked:false,dataset:{}}),canonicalMiraWipeReading,()=>{},[],texts,[],hints,new Map(),{aborted:false},section,section.p-1);
  assert.deepEqual(texts,stale?units.map(u=>u.text):expected);assert.deepEqual(hints,[]);for(const [i,u] of units.entries())assert.equal(u.tr||null,stale?null:expected[i]);
 };
 try{
  mark();const heldReceipt=[body()],heldBefore=heldReceipt[0];
  assert.throws(()=>restore(...Object.values(common),heldReceipt,{},pending,token,()=>{},{units:new Set([pending[0].u]),owners:new Map([[pending[0].u,{current:()=>false}]])}),/原始字形來源已變更/);
  assert.equal(heldReceipt[0],heldBefore,'stale logical guard cannot commit complete-procedure restore');
  assert.ok(units.every(u=>u.tr==='old target'),'stale guard cannot commit staged native puts');
  const labelReceipt=[body()],labelBefore=labelReceipt[0];let labelChecks=0;
  assert.throws(()=>restore(...Object.values(common),labelReceipt,{},pending,token,()=>{},{labelCurrent:[()=>{labelChecks++;return false;}]}),/已核對譯文來源已變動/);
  assert.equal(labelChecks,1);assert.equal(labelReceipt[0],labelBefore);assert.ok(units.every(u=>u.tr==='old target'));

  await run(false);
  // Live correction against one member revokes the whole group, including
  // both companion steps in the original paired AppNote groups.
  blocked=units[0];assert.ok(units.every(u=>publicTechnicalPhraseReading(token,u)===null));await run(true);blocked=null;
  const neighbor=section.units.find(u=>!units.includes(u)),box=neighbor.boxes[0],x=box.x;
  box.x+=.01;try{assert.ok(units.every(u=>publicTechnicalPhraseReading(token,u)===null));assert.equal(await preparePublicTechnicalPhrasePage(doc,section,{overridden:lexicalConflict}),null);}finally{box.x=x;}
  assert.ok(units.every(u=>publicTechnicalPhraseReading(token,u)!==null));
  return rows.length;
 }finally{clear();}
}
