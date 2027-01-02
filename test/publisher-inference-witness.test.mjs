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
 assert.equal(g.__observeLocalModelRequests,true);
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

test('Lam and VAT exact fixtures enable the same private inference observer',async()=>{
 const {publisherNeedsInferenceWitness}=await import('./publisher-inference-witness.mjs');
 assert.equal(publisherNeedsInferenceWitness('lam9400'),true);
 assert.equal(publisherNeedsInferenceWitness('lam9600vat'),true);
 assert.equal(publisherNeedsInferenceWitness('wxp-buffer'),false);
 const harness=readFileSync(new URL('./public-publisher-save-browser.mjs',import.meta.url),'utf8');
 assert.match(harness,/if\(publisherNeedsInferenceWitness\(id\)\)await context\.addInitScript\(installPublisherInferenceWitness\)/u);
 assert.match(harness,/const inference=publisherNeedsInferenceWitness\(id\)\?/u);
 assert.match(harness,/typedModelRequestObservation\(await page\.evaluate\(\(\)=>window\.__readLocalModelRequests/u);
});

test('selected body observation reports only the first requested card timestamp, not neighboring rows or text',async()=>{
 const {installPublisherSelectedBodyWitness}=await import('./publisher-inference-witness.mjs');
 let t=100,callback,observed=false,stopped=false;
 const row={tagName:'SECTION',get textContent(){throw Error('do not read source');}},results={children:[]};
 class Observer{
  constructor(f){callback=f;}
  observe(target,opts){assert.equal(target,results);assert.deepEqual(opts,{childList:true});observed=true;}
  disconnect(){stopped=true;}
 }
 const g={MutationObserver:Observer,performance:{now:()=>t},document:{readyState:'complete',getElementById:id=>id==='results'?results:null}};
 installPublisherSelectedBodyWitness(2,g);
 assert.ok(observed);assert.deepEqual(g.__publisherSelectedBodyWitness(),{pageNumber:2,selectedBodyCardFirstObservedMs:null});
 t=220;results.children.push(row);callback();
 assert.deepEqual(g.__publisherSelectedBodyWitness(),{pageNumber:2,selectedBodyCardFirstObservedMs:null});
 t=340;results.children.push(row);callback();
 assert.ok(stopped);assert.deepEqual(g.__publisherSelectedBodyWitness(),{pageNumber:2,selectedBodyCardFirstObservedMs:240});
});

test('publisher witness keeps every actually pending current worker request regardless of admission concurrency',()=>{
 class FakeWorker extends EventTarget{postMessage(){}terminate(){}}
 const g={Worker:FakeWorker,performance:{now:()=>1}};installPublisherInferenceWitness(g);const w=new g.Worker('blob:local',{name:'offline-translation'});
 for(let id=0;id<25;id++)w.postMessage({type:'translate',id});
 assert.equal(g.__publisherInferenceWitness()[0].pending,25);
 for(let id=0;id<25;id++)w.dispatchEvent(new MessageEvent('message',{data:{id,type:'result'}}));
 assert.equal(g.__publisherInferenceWitness()[0].pending,0);assert.equal(g.__publisherInferenceWitness()[0].replies,25);
});
