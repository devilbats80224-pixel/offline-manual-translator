import test from 'node:test';
import assert from 'node:assert/strict';
import {installKnownReuseWorkerWitness} from './reused-maintenance-worker-witness.mjs';
const setup=()=>{
 class Native extends EventTarget{
  constructor(...args){super();this.args=args;}
  postMessage(...args){this.sent=args;return 17;}
 }
 const g={Worker:Native};installKnownReuseWorkerWitness(g);return g;
};
function send(w,action,n,payload={}){
 const m={workerId:'Worker-0-abcde',jobId:'Job-'+n+'-abcde',action,payload},transfer=[];
 assert.equal(w.postMessage(m,transfer),17);assert.equal(w.sent[0],m);assert.equal(w.sent[1],transfer);
 w.dispatchEvent(new MessageEvent('message',{data:{workerId:m.workerId,jobId:m.jobId,action,status:'resolve',data:'private text never emitted'}}));
}
function init(w,language='eng'){
 send(w,'load',0);
 send(w,'loadLanguage',1,{langs:language,options:{langPath:'https://paperflow-ocr.invalid/resources',cacheMethod:'none'}});
 send(w,'initialize',2);
}
test('real-shaped OCR protocol is independently classified; model and unknown workers are not silently excluded',()=>{
 const g=setup(),w=new g.Worker('blob:test');
 init(w);send(w,'setParameters',3);send(w,'recognize',4,{image:'private pixels'});
 assert.deepEqual(g.__knownReuseWorkerWitness(),{starts:1,translationStarts:0,translationMessages:0,ocrStarts:1,ocrRecognize:1,unknownStarts:0,unknownStages:[]});
 const model=new g.Worker('blob:model',{name:'offline-translation'});model.postMessage({type:'prepare'});
 new g.Worker('blob:unknown');
 const wrong=new g.Worker('blob:wrong');init(wrong,'fra');send(wrong,'recognize',3);
 const witness=g.__knownReuseWorkerWitness();assert.deepEqual({...witness,unknownStages:undefined},{starts:4,translationStarts:1,translationMessages:1,ocrStarts:1,ocrRecognize:1,unknownStarts:2,unknownStages:undefined});assert.equal(witness.unknownStages[1].firstInvalid,'initialization-protocol');
 assert.doesNotMatch(JSON.stringify(g.__knownReuseWorkerWitness()),/private|blob|Worker-/u);
});
test('incomplete, malformed, or unmatched OCR protocol cannot count as known OCR',()=>{
 const g=setup(),w=new g.Worker('blob:test');init(w);
 assert.equal(g.__knownReuseWorkerWitness().unknownStarts,1);
 w.postMessage({workerId:'Worker-0-abcde',jobId:'Job-3-abcde',action:'recognize',payload:{}});
 w.dispatchEvent(new MessageEvent('message',{data:{workerId:'Worker-0-abcde',jobId:'Job-4-abcde',action:'recognize',status:'resolve'}}));
 assert.equal(g.__knownReuseWorkerWitness().ocrStarts,0);
});
