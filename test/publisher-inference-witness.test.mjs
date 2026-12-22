import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
test('publisher-only witness does not alter queued work or expose any message data',()=>{
 class FakeWorker extends EventTarget {
  constructor(_uri,opts){super();this.args=opts;}
  postMessage(...args){this.sent=args;return 42;}
  terminate(){return 43;}
 }
 const g={Worker:FakeWorker,performance:{now:()=>t}};
 let t=100;
 installPublisherInferenceWitness(g);
 const w=new g.Worker('blob:local',{name:'offline-translation-aux'});
 const m={type:'translate',id:44,text:'private phrase'};
 const transfer=[{}];
 assert.equal(w.postMessage(m,transfer),42);
 assert.equal(w.sent[0],m);assert.equal(w.sent[1],transfer);
 t=350;
 assert.deepEqual(g.__publisherInferenceWitness(),[{lane:'auxiliary',starts:1,prepares:0,ready:0,
  requests:1,replies:0,errors:0,stop:0,pending:1,oldestMs:250}]);
 w.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:44,value:'Chinese result'}}));
 const s=g.__publisherInferenceWitness();
 assert.equal(s[0].pending,0);assert.equal(s[0].replies,1);
 assert.doesNotMatch(JSON.stringify(s),/private phrase|Chinese result|44|blob/);
 assert.equal(new g.Worker('blob:else',{name:'other'}).postMessage(m),42);
 assert.equal(g.__publisherInferenceWitness()[0].requests,1);
 assert.equal(w.terminate(),43);
 assert.equal(g.__publisherInferenceWitness()[0].stop,1);
});
test('packaged worker fingerprint includes the actual boot witness source',()=>{
 const build=readFileSync(new URL('../build.mjs',import.meta.url),'utf8');
 assert.match(build,/const nativeWorkerFiles=\[[\s\S]+?['"]normal-witness['"][\s\S]+?\.map\(/u);
});
