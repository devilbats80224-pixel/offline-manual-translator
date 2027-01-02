import {readApprovedNativeRosterBodyReading} from '../src/current-approved-native-roster-body-reading.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {prepareAcceptedNativeBodyPage,readAcceptedNativeBodyOccurrence} from '../src/reviewed-accepted-page-associations.mjs';
import * as projection from '../src/native-main-body-projection.mjs';
const {prepareReconstructedFullRawDrafts,readPendingExactApprovedWholeComparison}=projection;
import {detectDocumentProfile} from '../src/document-profile.mjs';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
function fixture(id,page){
 const pack=packs.find(d=>d.id===id),lines=pack.body[page-1].lines.slice(),items=lines.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,35,1600-i*20],width:Math.min(str.length*3,520),height:10,hasEOL:true,fontName:'F1'})),raw={items};
 const section={p:page,label:'PDF 第 '+page+' 頁',view:{width:600,height:1800,rotation:0,viewBox:[0,0,600,1800],transform:[1,0,0,-1,0,1800]},units:items.map(r=>({orig:r.str,text:r.str,tr:null,boxes:[{...nativeLineSourceProjection([r]),noOverlay:false}]}))};
 recordNativeItemOwnership(raw,section,new Map(section.units.map((u,i)=>[u.boxes[0],[i]])));
 const sections=structuredClone(pack.nativeSkeleton);sections[page-1]=section;const doc={fileDigest:pack.rawSHA,sections,scannedPages:[],renderComparison(){}};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,pack.rawSHA);
 return {doc,section,raw,lines,profile:detectDocumentProfile(sections)};
}
function completion(x){
 const notes=[],reads=[],job={doc:x.doc};const c=app.indexOf('async function completeIndependentOwner(d)'),d=app.indexOf('return {units:s.units,revision,resolveDraft,completeIndependentOwner',c);assert.ok(c>=0&&d>c);
 const bindings={focus:false,syntheticPublic:false,coverageDoc:x.doc,s:x.section,index:x.section.p-1,batchCurrent:()=>true,selectionCurrent:()=>true,readAcceptedNativeBodyOccurrence,readApprovedNativeRosterBodyReading,readPendingExactApprovedWholeComparison,alternatePageContext:{},j:job,liveReader:(_j,row)=>reads.push(row),noteImmediateSemanticComparison:(_j,row)=>notes.push(row)};
 const run=new Function(...Object.keys(bindings),app.slice(c,d)+'return completeIndependentOwner;')(...Object.values(bindings));return {run,notes,reads};
}
test('actual approved native independent reading-only owner emits current comparison before siblings or page Save, without learning/retranslation',async()=>{
 const x=fixture('foamtec-15',2),terms=new Map(),accepted=prepareAcceptedNativeBodyPage({doc:x.doc,section:x.section,terms,context:{nativePageLines:x.lines,sourcePage:2,nativePageUnits:x.section.units,nativePageView:x.section.view,nativePageRotation:x.section.view.rotation,nativeDocumentRef:x.doc,nativeSectionRef:x.section,documentDigest:x.doc.fileDigest,maintenanceContext:true},current:()=>true,blocked:()=>false});
 assert.ok(accepted.size>0);const [u,r]=[...accepted.entries()][0],d={u,a:{text:r.target,sourceOnlyCandidate:true},acceptedCurrentBodyReceipt:r,fallbackCurrent:r.current},xrun=completion(x);
 const out=await xrun.run(d);assert.equal(xrun.notes.length,1);assert.equal(xrun.notes[0].source,u.orig);assert.equal(xrun.notes[0].target,r.target);assert.equal(xrun.notes[0].ownerBound,true);assert.equal(xrun.notes[0].journaled,false);assert.equal(out.immediateCompared.target,r.target);assert.equal(xrun.reads.length,1);
 const stale=completion(x);assert.equal((await stale.run({...d,acceptedCurrentBodyReceipt:{...r}})).immediateCompared,undefined);assert.equal(stale.notes.length,0);
 u.boxes[0].x++;const changed=completion(x);assert.equal((await changed.run(d)).immediateCompared,undefined);assert.equal(changed.notes.length,0);
});
test('genuine pre-commit whole reading emits one complete source-group comparison, not raw continuation duplicate or newly learned entry',async()=>{
 const x=fixture('rit-asml',8),tokens=await prepareReconstructedFullRawDrafts({doc:x.doc,section:x.section,terms:new Map(),profile:x.profile,current:()=>true,committedCurrent:()=>true,blocked:()=>false,blockedApprovedGroup:()=>false,established:async()=>false,automatic:async()=>false,translate:async()=>{assert.fail('known exact source');}});
 const head=x.section.units[17],tail=x.section.units[18],token=tokens.get(head);assert.ok(token?.approvedCurrentGroup);assert.equal(tokens.get(tail),token);const proof=readPendingExactApprovedWholeComparison(token,{doc:x.doc,section:x.section,unit:head});assert.ok(proof?.current());
 const xrun=completion(x);for(const u of [tail,head])await xrun.run({u,a:{text:u.orig,sourceOnlyCandidate:true,untranslated:true,nativeRawReconstructedBody:true},fullRawDraft:token,fallbackCurrent:token.current});
 assert.equal(xrun.notes.length,1);assert.deepEqual(xrun.notes[0].members,[{page:8,ordinal:17},{page:8,ordinal:18}]);assert.equal(xrun.notes[0].source,proof.source);assert.equal(xrun.notes[0].target,proof.target);assert.equal(xrun.notes[0].journaled,false);assert.equal(xrun.reads.length,0);
 assert.equal(readPendingExactApprovedWholeComparison({...token},{doc:x.doc,section:x.section,unit:head}),null);assert.equal(readPendingExactApprovedWholeComparison(token,{doc:x.doc,section:x.section,unit:tail}),null);
});
test('actual owner commit fallback reports its already-computed ledger comparison; known whole raw continuation does not report another whole',()=>{
 const begin=app.indexOf('if(!focus&&!freshRotatedGroup&&!(immediateCompared?.source===u.text'),end=app.indexOf('if(!syntheticPublic&&!speculative&&!publicPageDrafts.length',begin);assert.ok(begin>=0&&end>begin);
 const u={text:'original'},a={text:'正確目標'},calls=[],bindings={focus:false,freshRotatedGroup:null,immediateCompared:null,u,a,drafts:[{}],immediateWholeOwners:new Set(),ordinal:0,i:1,lines:['original'],j:{},liveReader:(_j,o)=>calls.push(o)};
 new Function(...Object.keys(bindings),app.slice(begin,end))(...Object.values(bindings));assert.equal(calls.length,1);assert.equal(calls[0].immediate,true);
 calls.length=0;bindings.drafts=[{fullRawDraft:{approvedCurrentGroup:true,current:()=>true}}];bindings.immediateWholeOwners.add(bindings.drafts[0].fullRawDraft);new Function(...Object.keys(bindings),app.slice(begin,end))(...Object.values(bindings));assert.equal(calls[0].immediate,false);
});
