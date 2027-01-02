import test from 'node:test';
import assert from 'node:assert/strict';
import {ordinaryEquipmentPlan} from '../src/ordinary-equipment-lookup.mjs';
import {discoverPublicManuals} from '../src/public-catalog.mjs';
import {createAutomaticExcerptFallback,eligibleAutomaticExcerptSource} from '../src/public-sentence-fallback.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {parseGlossary} from '../src/core.mjs';

const source='Once the etch is complete, transfer the wafers back into the cassette.',phrase='Inspection procedure for the lid:',wrongModel='Prepare the sample for inspection.';
const docs=[
 ['AMAT P5000 PE-CVD SOP',source],['AMAT P5000 PE-CVD operating procedures',source],
 ['AMAT P5000 PE-CVD SOP','Press the Home button.'],['AMAT P5000 PE-CVD SOP',wrongModel],
 ['AMAT P5000 Chamber A TEOS SOP',source],['AMAT P5000 PE-CVD SOP',source],
 ['TFT-LCD G5 TEL RIE-PC CHAMBER',phrase],['TFT-LCD G5 TEL RIE-PC CHAMBER',phrase],
 ['KLA Tencor P15 Step Profilometer',phrase],['KLA Tencor P15 Step Profilometer',phrase],
];
const job=lines=>({file:{name:'fixture.pdf'},doc:{sections:[{units:lines.map(text=>({text}))}]}});
const input=j=>({job:j,section:0,ordinal:1,unit:j.doc.sections[0].units[1],failed:{untranslated:true},current:()=>true,terms:new Map()});
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('local-memory fixture documents contain six lawful public model lookups and one eligible short source, not whole documents',async()=>{
 const terms=parseGlossary(defaultTerms('fab')),calls=[];
 for(const lines of docs)for(const item of ordinaryEquipmentPlan(job(lines)).filter(x=>x.kind==='catalog-model'&&!terms.has(x.query.toLowerCase()))){
  await discoverPublicManuals({model:item.query,approved:true},async(url,opts)=>{
   const u=new URL(url);assert.equal(u.origin,'https://www.foamtecintlwcc.com');assert.equal(u.pathname,'/wp-json/wp/v2/media');assert.equal(u.searchParams.get('search'),'amat-p5000');assert.deepEqual([...u.searchParams.keys()],['search','per_page','_fields']);assert.equal(opts.method??'GET','GET');assert.equal(opts.body,undefined);calls.push(u.pathname);return new Response('[]',{headers:{'content-type':'application/json'}});
  });
 }
 assert.equal(calls.length,6);assert.deepEqual(docs.map(x=>x[1]).filter(eligibleAutomaticExcerptSource),[wrongModel]);
 const run=createAutomaticExcerptFallback({storage:storage(),online:()=>true,fetcher:async(url,opts)=>{
  assert.equal(url.origin,'https://api.mymemory.translated.net');assert.equal(url.pathname,'/get');assert.deepEqual([...url.searchParams.keys()],['q','langpair']);assert.equal(url.searchParams.get('q'),wrongModel);assert.equal(opts.method,'GET');assert.equal(opts.body,undefined);assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');calls.push(url.pathname);return new Response(JSON.stringify({responseStatus:200,responseData:{translatedText:'準備樣品以供檢查。'}}));
 }});
 assert.equal(await run(input(job(docs[3]))),'準備樣品以供檢查。');assert.equal(calls.length,7);
 assert.deepEqual(ordinaryEquipmentPlan(job(['CONFIDENTIAL',...docs[3]])),[]);
 assert.equal(await run(input(job([docs[3][0],'The password is a fictional secret.']))),null);assert.equal(calls.length,7);
});
test('same ordinary short source has no external attempt or budget write in disconnected state',async()=>{
 const s=storage(),attempts=[],notices=[],run=createAutomaticExcerptFallback({storage:s,online:()=>false,fetcher:async()=>{attempts.push('unexpected');throw Error('offline transport must not be invoked');}});
 assert.equal(await run({...input(job(docs[3])),onUnavailable:x=>notices.push(x)}),null);assert.deepEqual(notices,['network']);assert.deepEqual(attempts,[]);assert.equal(s.getItem('paperflow.public-sentence-budget.v1'),null);
});
