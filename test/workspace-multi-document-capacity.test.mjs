import test from 'node:test';import assert from 'node:assert/strict';import {makeWorkspace,readWorkspace,workspaceReceiptFailure,readReceipt} from '../src/workspace.mjs';
import {openAsBlob} from 'node:fs';import {mkdtemp,open,rm} from 'node:fs/promises';import {join} from 'node:path';
const job=(file,i=0)=>({file,sections:[{label:'Text',lines:['Source '+i],result:['來源 '+i],unresolved:[false]}],imageSections:[],repairs:[],glossary:'g'});
test('a single exact workspace preserves more than 64 independent source documents and all source bytes',async()=>{
 const jobs=Array.from({length:65},(_,i)=>job(new File(['Source '+i],i+'.txt',{type:'text/plain'}),i));
 const blob=await makeWorkspace(jobs,'g','auto'),reopened=await readWorkspace(blob);assert.equal(reopened.jobs.length,65);for(let i=0;i<jobs.length;i++){assert.equal(await reopened.jobs[i].file.text(),await jobs[i].file.text());assert.deepEqual(reopened.jobs[i].sections[0].result,jobs[i].sections[0].result);}
 await assert.rejects(makeWorkspace([],'g','auto'),err=>workspaceReceiptFailure(err).code==='job-count');
});
test('workspace accepts actual file-backed sparse files over old file and total budgets, verifies actual byte boundaries',async()=>{
 const dir=await mkdtemp(join(process.cwd(),'.workspace-size-test-')),path=join(dir,'sparse.txt'),size=64*1024*1024;
 try{
  const h=await open(path,'wx');try{await h.truncate(size);await h.write(Buffer.from('start'),0,5,0);await h.write(Buffer.from('end'),0,3,size-3);}finally{await h.close();}
  const source=await openAsBlob(path),files=[new File([source],'one.txt',{type:'text/plain'}),new File([source],'two.txt',{type:'text/plain'})];assert.ok(files.every(f=>f.size>60*1024*1024));
  const snapshot=await makeWorkspace(files.map((f,i)=>job(f,i)),'g','auto');assert.ok(snapshot.size>125*1024*1024);
  const restored=await readWorkspace(snapshot);for(const {file} of restored.jobs){assert.equal(file.size,size);assert.equal(await file.slice(0,5).text(),'start');assert.equal(await file.slice(-3).text(),'end');}
  await assert.rejects(readWorkspace(snapshot.slice(0,-1)),/文件長度/);await assert.rejects(readWorkspace(new Blob([snapshot,'x'])),/尾端資料/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('actual receipt/member counts, long text and manual repairs survive without arbitrary limits; invalid indices and lengths still reject',async()=>{
 const row={label:'頁',lines:Array(8001).fill('source'),result:Array(8001).fill('來源')};
 const long='x'.repeat(500001),many=Array.from({length:6001},()=>({label:'頁',lines:['x'],result:['中']}));
 assert.equal(readReceipt([row])[0].lines.length,8001);assert.equal(readReceipt(many).length,6001);assert.equal(readReceipt([{label:'頁',lines:[long],result:[long]}])[0].lines[0],long);
 const boxes=Array.from({length:25},(_,i)=>({i,box:[i,0,i+1,1],figure:[0,0,25,2]})),image={...row,labelBoxes:boxes};assert.equal(readReceipt([image])[0].labelBoxes.length,25);assert.throws(()=>readReceipt([{...image,labelBoxes:[...boxes,boxes[0]]}]),/位置/);assert.throws(()=>readReceipt([{...row,result:['x']}]),/段落/);
 const repairs=Array.from({length:201},(_,i)=>({page:401+i,box:{x:.1,y:.2,w:.3,h:.4},source:'s'.repeat(1401),translation:'中'.repeat(2201)}));
 const j={...job(new File(['source'],'x.pdf')),doc:{sections:Array(601).fill({})},repairs};
 const w=await readWorkspace(await makeWorkspace([j],'g','auto'));assert.deepEqual(w.jobs[0].repairs,repairs);
 await assert.rejects(makeWorkspace([{...j,doc:{sections:Array(600).fill({})}}],'g','auto'),/頁碼/);
 const invalidHeader=new Uint8Array([255,255,255,255,0]);await assert.rejects(readWorkspace(new Blob([invalidHeader])),/檔頭/);
});
