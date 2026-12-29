import test from 'node:test';
import assert from 'node:assert/strict';
import {createExplicitPublicSentenceFallback,isExplicitPublicSentenceFailure} from '../src/sentence-backup-lite.mjs';
test('controlled no-model fixture must never grant an explicit public sentence request',async()=>{
 let calls=0;const fail=()=>{calls++;throw Error('fixture cannot use provider');};
 const request=createExplicitPublicSentenceFallback({storage:{getItem:fail},fetcher:fail,readOrigin:fail});
 assert.equal(isExplicitPublicSentenceFailure({reason:'explicit'}),false);
 assert.equal(await request('test',{enabled:true,current:()=>true,fetcher:fail}),null);assert.equal(calls,0);
});
