import test from 'node:test';
import assert from 'node:assert/strict';
import {sopFocusPageSpan,openSopPageFocusReply} from '../src/sop-page-focus.mjs';
test('cold focus starts and ends on the exact requested ordinal',()=>{
 assert.deepEqual(sopFocusPageSpan(2,18),{start:1,stop:2});
 assert.deepEqual(sopFocusPageSpan(18,18),{start:17,stop:18});
 for(const invalid of [0,1.5,19,'2',NaN])assert.equal(sopFocusPageSpan(invalid,18),null);
});

test('the accepted one-way focus channel is started before posting and stops after closure',()=>{
 const calls=[];let ended=false;
 const port={start(){calls.push('start');},postMessage(p){calls.push(p);}};
 const send=openSopPageFocusReply(port,{id:'test-request',page:2,ended:()=>ended});
 send('reading');
 ended=true;send('preview');
 assert.deepEqual(calls,['start',{type:'sop:page-focus:v1',id:'test-request',page:2,phase:'reading'}]);
 assert.equal(openSopPageFocusReply(port,{id:'closed',page:3,ended:()=>true}),null);
 assert.equal(calls.length,2);
});
