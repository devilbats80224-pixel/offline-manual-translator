import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createAutomaticExcerptFallback} from '../src/public-sentence-fallback.mjs';
const ordinary='A small blue marker sits beside a blank card.';
const sensitive='The password is a fictional secret.';
const output='一個小藍色標記位於空白卡片旁。';
const fresh=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const job=(lines=[ordinary,sensitive,'Wafer'],name='ordinary.docx')=>({file:{name},doc:{sections:[{units:lines.map(text=>({text}))}]}});
const input=(j,n=0,extra={})=>({job:j,section:0,ordinal:n,unit:j.doc.sections[0].units[n],failed:{untranslated:true},current:()=>true,terms:new Map(),...extra});
const mock=()=>new Response(JSON.stringify({responseStatus:200,responseData:{translatedText:output}}));
test('ordinary source-owned short unit can be asked without edition allowlist; no sensitive identifiers, entire-file or duplicates',async()=>{
 let calls=[];const run=createAutomaticExcerptFallback({storage:fresh(),delay:async()=>{},fetcher:async(url,opts)=>{
 calls.push(url.searchParams.get('q'));assert.equal(opts.method,'GET');assert.equal(opts.body,undefined);assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');assert.deepEqual([...url.searchParams.keys()],['q','langpair']);return mock();
 }});
 const j=job();assert.equal(await run(input(j)),output);assert.equal(await run(input(j)),null);assert.equal(await run(input(j,1)),null);
 assert.equal(await run(input(job([ordinary],'single.docx'))),null);
 assert.equal(await run(input(job([ordinary,sensitive],'CONFIDENTIAL.docx'))),null);
 assert.equal(await run(input(job(),0,{current:()=>false})),null);
 assert.deepEqual(calls,[ordinary]);
});
test('anonymous quota is provider daily chars rather than 4/8 count; blocked network stays local',async()=>{
 let calls=0;const storage=fresh(),fetcher=async()=>{calls++;return mock();};
 const run=createAutomaticExcerptFallback({storage,delay:async()=>{},fetcher});
 const lines=['A small blue marker sits beside a blank card.','A bright orange flag sits beside a plain card.','A small green marker sits near a plain label.','A square paper card rests beside a blue marker.','A round paper marker rests beside a flat card.','A small bright marker sits near a white card.','Wafer'];
 const j=job(lines);for(let i=0;i<6;i++)await run(input(j,i));assert.equal(calls,6);
 let reason=null;storage.setItem('paperflow.public-sentence-budget.v1',JSON.stringify({day:new Date().toISOString().slice(0,10),bytes:4999}));
 assert.equal(await run(input(job(),0,{onUnavailable:x=>reason=x})),null);assert.equal(reason,'quota');
 const offline=createAutomaticExcerptFallback({storage:fresh(),online:()=>false,fetcher});
 reason=null;assert.equal(await offline(input(job(),0,{onUnavailable:x=>reason=x})),null);assert.equal(reason,'network');assert.equal(calls,6);
});
test('provider 429 fences remaining daily requests even when local counted chars are below quota',async()=>{
 let calls=0;const storage=fresh(),run=createAutomaticExcerptFallback({storage,delay:async()=>{},fetcher:async()=>{calls++;return new Response('',{status:429});}}),notices=[];
 await run(input(job(),0,{onUnavailable:x=>notices.push(x)}));
 await run(input(job(),0,{onUnavailable:x=>notices.push(x)}));
 assert.equal(calls,1);assert.deepEqual(notices,['quota','quota']);
});
