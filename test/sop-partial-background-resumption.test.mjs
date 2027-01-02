import {currentMountedPreparedNativePreviewFile} from '../src/pdf-preview-scope.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
function eligible(job,partial,fullSopOffline=true){
 const start=app.indexOf('function ordinaryVisualCompletionEligible('),end=app.indexOf('function publishOrdinaryVisualCompletion(',start);
 return new Function('j','partial','fullSopOffline','currentMountedPreparedNativePreviewFile',`
 const jobs=[j],syntheticPublic=false,__LITE__=false,loading=false,ordinaryMultiFileAdmission=false,cancelled=false;
 const $=()=>({checked:false}),activeGlossary=()=>j.glossary,retainedPreviewIncludes=()=>true,ordinaryCommittedPageReady=()=>true,currentAuthenticatedPartialSopArchive=()=>partial;
 ${app.slice(start,end)}
 return ordinaryVisualCompletionEligible(j);`)(job,partial,fullSopOffline,currentMountedPreparedNativePreviewFile);
}
test('authenticated partial SOP automatically admits the existing ordinary page producer, not manual page selection',()=>{
 const job={glossary:'current',doc:{renderComparison(){},sections:Array.from({length:7},(_,i)=>({p:i+1}))}},partial={archivePages:[1,2,3,4,5,7],heldPages:[6]};
 assert.equal(eligible(job,partial),true);
 assert.equal(eligible(job,null),false);
 assert.equal(eligible(job,null,false),true);
 assert.equal(eligible({...job,opening:true},partial),false);
});
test('Save consumes only the still-current independently complete fresh page already produced before Save',()=>{
 const source='a'.repeat(64),body={},image={},doc={fileDigest:source},job={doc,sections:Array.from({length:7},(_,i)=>i===5?body:{}),imageSections:Array.from({length:7},(_,i)=>i===5?image:{})};
 let live=true,proved=true,plan={archivePages:[1,2,3,4,5,7],heldPages:[6]};
 const frame={page:6,sourceSHA:source,current:()=>live,partial:false,reusedArchive:false},proof={complete:true,current:()=>proved},q={doc,generation:{current:()=>live},complete:new Set([6]),frames:new Map([[6,frame]]),freshSopFrames:new Map([[6,{frame,proof,body,image}]])},states=new WeakMap([[job,q]]);
 const start=app.indexOf('function readCurrentPartialSopFreshFrame('),end=app.indexOf('function ordinaryVisualCompletionEligible(',start);
 const {read,ready}=new Function('ordinaryVisualCompletionStates','currentAuthenticatedPartialSopArchive','isCapturedVisualDraftFrame',app.slice(start,end)+'return {read:readCurrentPartialSopFreshFrame,ready:partialSopFreshPagesReady};')(states,()=>plan,f=>f===frame);
 assert.equal(ready(job),true);
 assert.equal(read(job,6)?.frame,frame);
 assert.equal(read(job,2),null,'unchanged page must use its own exact archive route');
 q.complete.clear();assert.equal(ready(job),false);q.complete.add(6);
 job.sections[5]={};assert.equal(read(job,6),null);job.sections[5]=body;
 proved=false;assert.equal(ready(job),false);proved=true;
 frame.reusedArchive=true;assert.equal(ready(job),false);frame.reusedArchive=false;
 live=false;assert.equal(read(job,6),null);live=true;
 plan=null;assert.equal(read(job,6),null);
});
