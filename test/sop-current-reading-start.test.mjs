import test from 'node:test';import assert from 'node:assert/strict';
import {sopCurrentReadingStart,startSopCurrentReading} from './sop-current-reading-start.mjs';
const doc=(save,go)=>({getElementById:id=>id==='save'?save:go});
test('existing ready exact reading does not click a hidden or redundant Go; unfinished reading must start',()=>{
 assert.equal(sopCurrentReadingStart(doc({disabled:false},{disabled:true,hidden:true})),'already-ready');
 assert.equal(sopCurrentReadingStart(doc({disabled:true},{disabled:false,hidden:false})),'start');
 assert.equal(sopCurrentReadingStart(doc({disabled:true},{disabled:true,hidden:true})),null);
 assert.equal(sopCurrentReadingStart(doc(null,null)),null);
});
test('start dispatch distinguishes genuine ready, start, late readiness and actual failed control',async()=>{
 let clicked=0,disposed=0,late=null;
 const make=(state,error)=>({waitForFunction:async()=>({jsonValue:async()=>state,dispose:async()=>{disposed++;}}),locator:()=>({click:async()=>{clicked++;if(error)throw error;}}),evaluate:async()=>late});
 assert.equal(await startSopCurrentReading(make('already-ready')),'already-ready');assert.equal(clicked,0);
 assert.equal(await startSopCurrentReading(make('start')),'started');assert.equal(clicked,1);
 const timeout=Object.assign(Error('click timeout'),{name:'TimeoutError'});late='already-ready';assert.equal(await startSopCurrentReading(make('start',timeout)),'became-ready');
 late=null;await assert.rejects(startSopCurrentReading(make('start',timeout)),/click timeout/);assert.equal(disposed,4);
});
