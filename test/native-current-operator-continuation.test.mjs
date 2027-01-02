import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {waitForCurrentNativeDisplayOperators} from '../src/native-recovered-display-binding.mjs';
function fixture(){let active=true,cancelled=0,resumes=0,refused=0,id=0,queue=new Map();const task={_internalRenderTask:{cancelled:false,operatorList:{lastChunk:false}},cancel(){cancelled++;this._internalRenderTask.cancelled=true;}};
 const close=waitForCurrentNativeDisplayOperators(task,()=>active,()=>refused++,fn=>{const i=++id;queue.set(i,fn);return i;},i=>queue.delete(i));
 task.onContinue(()=>resumes++);
 return {task,close,queue,step(){const [i,fn]=queue.entries().next().value;queue.delete(i);fn();},revoke(){active=false;},counts:()=>({cancelled,resumes,refused})};
}
test('slow actual operator stream is not rejected by arbitrary elapsed time, only its complete actual list resumes',()=>{
 const a=fixture();for(let i=0;i<5000;i++)a.step();assert.deepEqual(a.counts(),{cancelled:0,resumes:0,refused:0});a.task._internalRenderTask.operatorList.lastChunk=true;a.step();assert.deepEqual(a.counts(),{cancelled:0,resumes:1,refused:0});a.close();assert.equal(a.queue.size,0);
 for(const path of ['ordinary-exact-recovered-visual','ordinary-recovered-group-preview','ordinary-rotated-preview-source']){
  const s=fs.readFileSync(new URL('../src/'+path+'.mjs',import.meta.url),'utf8');assert.match(s,/waitForCurrentNativeDisplayOperators\(task,/);assert.doesNotMatch(s,/Date\.now\(\)\+3000/);
 }
});
test('actual source revocation/cancel and already settled task stop pending continuation',()=>{
 const a=fixture();a.revoke();a.step();assert.deepEqual(a.counts(),{cancelled:1,resumes:0,refused:1});assert.equal(a.queue.size,0);
 const b=fixture();b.close();assert.equal(b.queue.size,0);assert.deepEqual(b.counts(),{cancelled:0,resumes:0,refused:0});
});
