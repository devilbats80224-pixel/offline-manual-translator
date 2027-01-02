import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,parseGlossary,screenPublicReferenceReading,localGenerationHeldDraft,isMozillaVectorItemHeld,isMozillaEmptyTarget} from '../src/core.mjs';
import {verifiedTaiwanTechnicalLabel,publicTaiwanTechnicalEvidence} from '../src/public-taiwan-technical-evidence.mjs';
import {explicitOrdinaryPublicSource} from '../src/public-ordinary-source-provenance.mjs';
import {createExplicitPublicSentenceFallback,safeExplicitPublicSourceOwner,approvedExplicitPublicDraft} from '../src/public-sentence-fallback.mjs';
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

test('public current owner may lack punctuation, preserves numeric/condition and avoids added directives',()=>{
 assert.ok(safeExplicitPublicSourceOwner('Spin coater operating panel'));assert.ok(safeExplicitPublicSourceOwner('Set the rotational speed to 2500 rpm.'));
 assert.equal(safeExplicitPublicSourceOwner('access token: abc123'),false);assert.equal(safeExplicitPublicSourceOwner('Contact someone@example.com'),false);assert.equal(safeExplicitPublicSourceOwner('a'.repeat(501)),false);
 assert.equal(approvedExplicitPublicDraft('The coating surface is uniform.','塗佈表面均勻。'),'塗佈表面均勻。');
 assert.equal(approvedExplicitPublicDraft('The coating surface is uniform.','立即啟動設備。'),null);
 assert.equal(approvedExplicitPublicDraft('Set the rotational speed to 2500 rpm.','將轉速設定為 250 rpm。'),null);
 assert.equal(approvedExplicitPublicDraft('Do not start the spin coater.','啟動旋轉塗佈機。'),null);
 const terms=parseGlossary('wafer = 晶圓');
 assert.equal(screenPublicReferenceReading('Inspect the wafer.','檢查 wafer。',terms),'檢查 晶圓。');
 assert.equal(screenPublicReferenceReading('Inspect the wafer.','檢查晶片。',terms),null);
 assert.equal(screenPublicReferenceReading('Inspect the wafer.','檢查晶圓 remaining English',terms),null);
});
test('same exact public owner cannot request twice; distinct owner reuses only untrusted reference with new current gate',async()=>{
 const origin=explicitOrdinaryPublicSource('33394eb525789f904f3a31a84da64577f03bd0775cf01f4b080026a3ca3efe0a',214944,2),source='The coating surface is uniform',a={text:source,orig:source},b={text:source,orig:source},section={p:1,units:[a,b]},file={name:'verified-public-control.pdf'},doc={sections:[section]},job={doc,file};
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};let calls=0,live=true;
 const fallback=createExplicitPublicSentenceFallback({storage,readOrigin:(d,f)=>d===doc&&f===file?origin:null,fetcher:async()=>{calls++;return new Response(JSON.stringify({responseStatus:200,responseData:{translatedText:'塗佈表面均勻'}}));}});
 const input={job,section,source,failed:{untranslated:true,issue:'natural-reading-screen-rejected'},current:()=>true,enabled:true};
 const first=await fallback({...input,unit:a}),second=await fallback({...input,unit:b,current:()=>live});
 assert.ok(first?.current()&&second?.current()&&first.reviewOnly&&second.reviewOnly);assert.equal(calls,1);assert.equal(await fallback({...input,unit:a}),null);
 live=false;assert.equal(second.current(),false);live=true;assert.equal(second.current(),false);assert.equal(first.current(),true);
});
test('vendor actual free quota permits >1600 public bytes, not >5000 daily characters',async()=>{
 const source='The coating surface is uniform.',unit={text:source,orig:source},section={p:1,units:[unit]},file={name:'verified-public-control.pdf'},doc={sections:[section]},job={doc,file};
 const origin=explicitOrdinaryPublicSource('33394eb525789f904f3a31a84da64577f03bd0775cf01f4b080026a3ca3efe0a',214944,2),day=new Date().toISOString().slice(0,10);
 let state=JSON.stringify({day,bytes:2000,chars:2000}),calls=0;const storage={getItem:()=>state,setItem:(k,v)=>{state=v;}};
 const fallback=createExplicitPublicSentenceFallback({storage,readOrigin:()=>origin,fetcher:async()=>{calls++;return new Response(JSON.stringify({responseStatus:200,responseData:{translatedText:'塗佈表面均勻。'}}));}});
 const input={job,section,unit,source,failed:{untranslated:true,issue:'natural-reading-screen-rejected'},current:()=>true,enabled:true};
 assert.ok(await fallback(input));assert.equal(calls,1);assert.equal(JSON.parse(state).chars,2000+source.length);
 state=JSON.stringify({day,bytes:4980,chars:4980});assert.equal(await fallback({...input,job:{doc,file}}),null);assert.equal(calls,1);
});

import canonicalManifest from '../src/public-manual-source-manifest.json' with {type:'json'};
import {verifiedPublicQuerySource} from '../src/verified-public-query.mjs';
test('all exact canonical51 public origin metadata is admitted only with matching bytes/pages, old curated21 scope unchanged',()=>{
 const rows=canonicalManifest.rows;assert.equal(rows.length,51);assert.equal(rows.filter(r=>verifiedPublicQuerySource(r.sha256)!==null).length,21);
 for(const r of rows){assert.deepEqual(explicitOrdinaryPublicSource(r.sha256,r.bytes,r.pages),{sha256:r.sha256,bytes:r.bytes,pages:r.pages,url:r.sourceUrl});assert.equal(explicitOrdinaryPublicSource(r.sha256,r.bytes+1,r.pages),null);assert.equal(explicitOrdinaryPublicSource(r.sha256,r.bytes,r.pages+1),null);}
});
test('typed local vector owner held remains source only while separate next owner can complete',async()=>{
 const held=localGenerationHeldDraft('Inspect the wafer.',{code:'MOZILLA_VECTOR_ITEM_HELD'});
 assert.ok(isMozillaVectorItemHeld(held));assert.equal(isMozillaEmptyTarget(held),false);assert.equal(held.text,'Inspect the wafer.');assert.equal(held.verifiedProcedure,false);assert.equal(localGenerationHeldDraft('Source',{code:'UNKNOWN'}),null);
 let calls=0;const terms=parseGlossary('');const next=await renderText('The coating surface is uniform.',terms,async()=>{calls++;return '塗佈表面均勻。';},{authoredWholeSource:true});
 assert.equal(next.untranslated,false);assert.equal(calls,1);
});

test('actual ordinary current glossary displays plain configured Chinese, preserves explicit bilingual and identity, no inference',async()=>{
 const terms=parseGlossary('wafer = 晶圓\nchamber = 腔室\ncustom sample holder = 樣品固定座\ncustom reference label = 參考標籤（custom reference label）\nZX-123 = ZX-123');
 let calls=0;
 for(const [source,target] of [['Wafer','晶圓'],['Chamber','腔室'],['photoresist','光阻'],['custom sample holder','樣品固定座'],['custom reference label','參考標籤（custom reference label）'],['ZX-123','ZX-123']]){
  const value=await renderText(source,terms,()=>{calls++;throw Error('known source must not infer');},{maintenanceContext:true});
  assert.equal(value.text,target);assert.notEqual(value.untranslated,true);
 }
 const branded=await renderText('MiraWIPE®',terms,()=>{calls++;throw Error('known brand must not infer');},{maintenanceContext:true});assert.match(branded.text,/MiraWIPE®/u);assert.match(branded.text,/高纖無塵布/u);
 assert.equal(calls,0);
 assert.equal(screenPublicReferenceReading('Inspect the wafer.','檢查 wafer。',terms),'檢查 晶圓。');
 assert.equal(screenPublicReferenceReading('Inspect the chamber.','檢查 chamber。',terms),'檢查 腔室。');
});
