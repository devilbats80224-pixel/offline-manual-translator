import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';
import {verifiedTaiwanTechnicalLabel,publicTaiwanTechnicalEvidence} from '../src/public-taiwan-technical-evidence.mjs';
import {explicitOrdinaryPublicSource} from '../src/public-ordinary-source-provenance.mjs';
import {createExplicitPublicSentenceFallback} from '../src/public-sentence-fallback.mjs';
test('Taiwan independently sourced technical term is correct in actual substrate context; no inference',async()=>{
 const source='Spin coating',lines=['Apply photoresist to the wafer substrate.',source,'Inspect film thickness.'],terms=parseGlossary('');
 let calls=0;const value=await renderText(source,terms,async()=>{calls++;throw Error('known term must not infer');},{nativePageLines:lines});
 assert.equal(value.text,'旋轉塗佈');assert.equal(value.verifiedProcedure,true);assert.equal(calls,0);assert.equal(publicTaiwanTechnicalEvidence[0].sources.length,3);
 assert.equal(verifiedTaiwanTechnicalLabel(source,['Marketing plan',source],terms),null);assert.equal(verifiedTaiwanTechnicalLabel('Spin coater',lines,terms),null);
 const conflict=parseGlossary('spin coating = 使用者指定詞');assert.equal(verifiedTaiwanTechnicalLabel(source,lines,conflict),null);
});
test('exact explicit public origin metadata, user opt-in and current sentence only; old external scope unchanged',async()=>{
 const origin=explicitOrdinaryPublicSource('33394eb525789f904f3a31a84da64577f03bd0775cf01f4b080026a3ca3efe0a',214944,2);
 assert.ok(origin);assert.equal(explicitOrdinaryPublicSource(origin.sha256,214945,2),null);assert.equal(explicitOrdinaryPublicSource('0'.repeat(64),214944,2),null);
 const source='The coating surface is uniform.',unit={text:source,orig:source},section={p:1,units:[unit]},file={name:'public.pdf'},doc={sections:[section]},job={doc,file};
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)},queries=[];
 const fallback=createExplicitPublicSentenceFallback({storage,readOrigin:(d,f)=>d===doc&&f===file?origin:null,fetcher:async(u,o)=>{queries.push(u);return new Response(JSON.stringify({responseStatus:200,responseData:{translatedText:'塗佈表面均勻。'}}));}});
 const input={job,section,unit,source,failed:{untranslated:true,issue:'mozilla-empty-target'},current:()=>true,enabled:true};
 assert.equal(await fallback({...input,enabled:false}),null);assert.equal(await fallback({...input,failed:{untranslated:true,issue:'printed-role-current-terms-held'}}),null);const r=await fallback(input);assert.equal(r.text,'塗佈表面均勻。');assert.ok(r.reviewOnly);assert.equal(queries.length,1);assert.equal(await fallback(input),null);
 assert.equal(queries[0].searchParams.get('q'),source);unit.orig='foreign';assert.equal(r.current(),false);unit.orig=source;assert.equal(r.current(),false);
 const otherJob={doc,file};const wrongReading={...input,job:otherJob,failed:{untranslated:true,issue:'natural-reading-screen-rejected'}};
 const alternative=await fallback(wrongReading);assert.equal(alternative?.text,'塗佈表面均勻。');assert.ok(alternative.reviewOnly);assert.equal(queries.length,2);assert.equal(await fallback(wrongReading),null);
 assert.equal(await fallback({...wrongReading,job:{doc,file},failed:{untranslated:false,issue:'natural-reading-screen-rejected'}}),null);assert.equal(await fallback({...wrongReading,job:{doc,file:{name:'public.pdf'}}}),null);assert.equal(queries.length,2);
});
