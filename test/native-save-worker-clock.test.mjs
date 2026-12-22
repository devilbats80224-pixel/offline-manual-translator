import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {workerClockSource,workerClockTag,sanitizeWorkerClock} from './native-save-worker-clock.mjs';

test('disposable worker probe sees admission versus native private reply without touching traffic',()=>{
 const events=[],listeners={},sent=[],secret='https://example.invalid/source';
 const ctx={self:{addEventListener:(kind,fn)=>{listeners[kind]=fn;}},
  performance:{timeOrigin:1700000000000,now:()=>100+events.length},
  console:{info:(tag,value)=>{assert.equal(tag,workerClockTag);events.push(sanitizeWorkerClock(JSON.parse(value)));}}};
 const {prefix,suffix}=workerClockSource();
 runInNewContext(`class MessagePort{postMessage(...args){this.sent.push(args);}}
 class OffscreenCanvas{getContext(kind){return kind;}}
 ${prefix}
 self.port=new MessagePort();
 self.other=new MessagePort();
 self.paint=new OffscreenCanvas();${suffix}`,ctx);
 ctx.self.port.sent=sent;
 ctx.self.other.sent=sent;
 ctx.self.other.postMessage({kind:'reviewed',raw:secret});
 assert.deepEqual(events.map(x=>x.stage),['boot-entry','boot-ready']);
 listeners.message({data:{kind:'review'},ports:[ctx.self.port]});
 assert.equal(ctx.self.paint.getContext('2d'),'2d');
 assert.deepEqual(events.map(x=>x.stage),['boot-entry','boot-ready','review-delivery','first-review-canvas']);
 const transfer=[new ArrayBuffer(2)];
 ctx.self.port.postMessage({kind:'reviewed',raw:secret},transfer);
 assert.equal(sent.at(-1)[1],transfer);
 assert.equal(events.at(-1).stage,'reply-enqueued');
 assert.equal(events.at(-1).reviewed,true);
 assert.ok(!JSON.stringify(events).includes(secret));
 assert.equal(sanitizeWorkerClock({stage:secret,at:1700000000000}),null);
});
