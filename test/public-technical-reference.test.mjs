import test from 'node:test';import assert from 'node:assert/strict';import {createPublicTechnicalReferenceLookup,currentPublicTechnicalReference,bindPublicTechnicalLookupOption} from '../src/public-technical-reference.mjs';
import {translationIssues} from '../src/translation-quality.mjs';import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const make=(source='Spin coating',around=['Prepare the photoresist on the wafer substrate.','Inspect the film thickness.'],name='public-technical-label.pdf')=>{
 const unit={text:source,orig:source},section={p:1,units:[...around.map(text=>({text,orig:text})),unit]},job={file:{name},doc:{sections:[section]}};
 return {job,section,unit,source,terms:new Map(),failed:{untranslated:true},enabled:true,current:()=>true,accept:(en,zh)=>printedNumericInvariant(en,zh).exact&&!translationIssues(en,zh,false).length&&admitsDomainSentence(en,zh)};
};
const actualShape={query:{pages:[{pageid:2436311,ns:0,title:'Spin coating',langlinks:[{lang:'zh',title:'旋转涂覆'}],extract:'Spin coating deposits a uniform film onto a substrate.',description:'Industrial procedure'}]}};
test('actual local generic source claim, exact public term query and source reference; private, numeric and wrong contexts never leave device',async()=>{
 const requests=[];const lookup=createPublicTechnicalReferenceLookup({fetcher:async(u,o)=>{requests.push({u,o});return new Response(JSON.stringify(actualShape),{headers:{'content-type':'application/json'}});}});
 const x=make(),r=await lookup(x);assert.equal(r.text,'旋轉塗佈');assert.equal(currentPublicTechnicalReference(r).pageid,2436311);
 assert.equal(requests.length,1);const {u,o}=requests[0];assert.equal(u.origin,'https://en.wikipedia.org');assert.equal(u.pathname,'/w/api.php');assert.equal(u.searchParams.get('titles'),'spin coating');assert.equal(u.searchParams.get('origin'),'*');assert.equal(o.credentials,'omit');assert.equal(o.referrerPolicy,'no-referrer');assert.doesNotMatch(u.href,/wafer|substrate|photoresist|public-technical-label/iu);
 assert.equal((await lookup(make())).text,r.text);assert.equal(requests.length,1);
 for(const bad of [make('Spin coating CEE-200'),make('Secret spin coating'),make('Spin coating',undefined,'Confidential.pdf'),make('Spin coating',['Marketing plan']),{...make(),enabled:false},{...make(),failed:{untranslated:false}}])assert.equal(await lookup(bad),null);
 const changed=make();changed.terms.set('spin coating','旋轉塗布');assert.equal(await lookup(changed),null);assert.equal(requests.length,1);
 x.unit.text='different';assert.equal(r.current(),false);x.unit.text=x.source;assert.equal(r.current(),false);
});
test('wrong title, foreign description or ambiguous language link never gives a translated draft',async()=>{
 for(const edit of [p=>p.title='Wrong page',p=>p.extract='A company sells shoes.',p=>p.langlinks.push({lang:'zh',title:'其他'}),p=>p.langlinks[0].title='example 99']){
  const j=structuredClone(actualShape);edit(j.query.pages[0]);const lookup=createPublicTechnicalReferenceLookup({fetcher:async()=>new Response(JSON.stringify(j),{headers:{'content-type':'application/json'}})});
  assert.equal(await lookup(make()),null);
 }
});
test('actual current fails during network await or acceptance; no stale public target',async()=>{
 let live=true;const x=make();x.current=()=>live;
 const lookup=createPublicTechnicalReferenceLookup({fetcher:async()=>{live=false;return new Response(JSON.stringify(actualShape),{headers:{'content-type':'application/json'}});}});
 assert.equal(await lookup(x),null);
 const y=make();y.accept=()=>{y.unit.text='foreign';return true;};assert.equal(await createPublicTechnicalReferenceLookup({fetcher:async()=>new Response(JSON.stringify(actualShape),{headers:{'content-type':'application/json'}})})(y),null);
});

test('generic public lookup defaults on and remembers explicit opt-out; storage failure retains default',()=>{
 const data=new Map(),read=()=>({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}),make=()=>{let fn;return {checked:true,addEventListener(name,cb){assert.equal(name,'change');fn=cb;},change(){fn();}};};
 const first=make();assert.ok(bindPublicTechnicalLookupOption(first,read));assert.equal(first.checked,true);first.checked=false;first.change();
 const reopened=make();bindPublicTechnicalLookupOption(reopened,read);assert.equal(reopened.checked,false);reopened.checked=true;reopened.change();const third=make();bindPublicTechnicalLookupOption(third,read);assert.equal(third.checked,true);
 const unavailable=make();assert.ok(bindPublicTechnicalLookupOption(unavailable,()=>{throw Error('unavailable');}));assert.equal(unavailable.checked,true);unavailable.change();
});
