import test from 'node:test';import assert from 'node:assert/strict';import {makeWorkspace,readWorkspace,workspaceEntriesLimit,workspaceReceiptFailure} from '../src/workspace.mjs';
test('a single exact workspace preserves all 51 independent source documents, not just six',async()=>{
 const jobs=Array.from({length:51},(_,i)=>({file:new File(['Source '+i],i+'.txt',{type:'text/plain'}),sections:[{label:'Text',lines:['Source '+i],result:['來源 '+i],unresolved:[false]}],imageSections:[],repairs:[],glossary:'g'}));
 const blob=await makeWorkspace(jobs,'g','auto'),reopened=await readWorkspace(blob);assert.equal(reopened.jobs.length,51);for(let i=0;i<jobs.length;i++){assert.equal(await reopened.jobs[i].file.text(),await jobs[i].file.text());assert.deepEqual(reopened.jobs[i].sections[0].result,jobs[i].sections[0].result);}
 await assert.rejects(makeWorkspace(Array(workspaceEntriesLimit+1).fill(jobs[0]),'g','auto'),err=>workspaceReceiptFailure(err).code==='job-count');
});
