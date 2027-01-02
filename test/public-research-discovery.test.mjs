import test from 'node:test';
import assert from 'node:assert/strict';
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
import {prepareNamedPublicResearch,prepareCurrentPublicResearch,createPublicResearchDiscovery} from '../src/public-research-discovery.mjs';

const entry=manifest.rows.find(x=>x.id==='foamtec-01');
const source='Advanced plasma impedance matching network';
function input(){
 const u={text:source,orig:source};
 const sections=Array.from({length:entry.pages},(_,i)=>({p:i+1,units:i===0?[u]:[]}));
 return {job:{file:{name:'public.pdf',size:entry.bytes},doc:{fileDigest:entry.sha256,sections}},section:sections[0],unit:u,failed:{untranslated:true},current:()=>true,originCurrent:()=>true};
}
test('named public queries include new OEMs, models, parts and technical terms without a dictionary',()=>{
 for(const q of ['Oxford Instruments PlasmaPro 100','Edwards nEXT 85 turbopump','Hitachi SU9000','silicon photonics','匹配網路'])assert.ok(prepareNamedPublicResearch({query:q,explicit:true}));
 for(const q of ['private key','API token xyz','file.pdf','https://x.com','john@example.com','confidential sample','C:\\Users\\secret',''])assert.equal(prepareNamedPublicResearch({query:q,explicit:true}),null);
 assert.equal(prepareNamedPublicResearch({query:'Oxford Instruments',explicit:false}),null);
});
test('actual canonical origin (not merely historical21) admits current unresolved original owner only',()=>{
 const a=input();assert.ok(prepareCurrentPublicResearch(a));
 assert.equal(prepareCurrentPublicResearch({...a,failed:{untranslated:false}}),null);
 assert.equal(prepareCurrentPublicResearch({...a,unit:{...a.unit}}),null);
 a.unit.orig='other';assert.equal(prepareCurrentPublicResearch(a),null);a.unit.orig=source;
 a.job.file.size++;assert.equal(prepareCurrentPublicResearch(a),null);a.job.file.size--;
 a.job.doc.fileDigest='f'.repeat(64);assert.equal(prepareCurrentPublicResearch(a),null);a.job.doc.fileDigest=entry.sha256;
 a.job.doc.sections[1].units=[{text:'Confidential'}];assert.equal(prepareCurrentPublicResearch(a),null);
});
test('independent citation discovery shares requests; one provider failure cannot abort another; no translation authority',async()=>{
 const sent=[];let release;const barrier=new Promise(r=>release=r);
 const discovery=createPublicResearchDiscovery({fetcher:async(url,opts)=>{
  sent.push([String(url),opts]);await barrier;
  if(new URL(url).hostname==='api.crossref.org')throw Error('unavailable');
  return new Response(JSON.stringify({query:{search:[{pageid:123,title:'Oxford Instruments PlasmaPro 100'},{pageid:456,title:'Unrelated topic'},{pageid:0,title:'fake'}]}}),{headers:{'content-type':'application/json'}});
 }});
 const claim=prepareNamedPublicResearch({query:'Oxford Instruments PlasmaPro 100',explicit:true});
 const a=discovery.lookup(claim),b=discovery.lookup(claim);release();
 const [x,y]=await Promise.all([a,b]);assert.deepEqual(x,y);assert.equal(sent.length,2);
 assert.deepEqual(x.sources.map(r=>[r.authority,r.url]),[['reference-only','https://en.wikipedia.org/?curid=123']]);
 assert.deepEqual(x.unavailable,['crossref']);assert.ok(sent.every(([,opt])=>opt.credentials==='omit'&&opt.referrerPolicy==='no-referrer'));
 assert.ok(!JSON.stringify(x).includes('target'));
 await discovery.lookup(claim);assert.equal(sent.length,2);
 assert.equal(await discovery.lookup(Object.freeze({query:'private sent'})),null);
});
test('stale source or newly restricted source does not transmit, and stale active result is discarded',async()=>{
 let calls=0;let release;const barrier=new Promise(r=>release=r);
 const discovery=createPublicResearchDiscovery({fetcher:async()=>{calls++;await barrier;return new Response(JSON.stringify({query:{search:[]}}),{headers:{'content-type':'application/json'}})}});
 const a=input(),claim=prepareCurrentPublicResearch(a);a.unit.text='changed';
 assert.equal(await discovery.lookup(claim),null);assert.equal(calls,0);
 a.unit.text=source;const live=prepareCurrentPublicResearch(a);const p=discovery.lookup(live);a.unit.text='changed';release();
 assert.equal(await p,null);
});

test('public metadata survives reopening, never raw query or translation approval; clear is explicit',async()=>{
 const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
 let calls=0;const fetcher=async url=>{calls++;return new Response(JSON.stringify(new URL(url).hostname==='api.crossref.org'?{message:{items:[{DOI:'10.1234/test',title:['Advanced plasma impedance matching network for processing']}]}}:{query:{search:[]}}),{headers:{'content-type':'application/json'}});};
 const claim=prepareCurrentPublicResearch(input());
 const first=createPublicResearchDiscovery({fetcher,storage});const r=await first.lookup(claim);
 assert.equal(r.sources.length,1);assert.equal(calls,2);
 const raw=JSON.parse([...db.values()][0]);assert.match(raw[0].queryKey,/^[a-f0-9]{64}$/u);
 assert.deepEqual(Object.keys(raw[0]).sort(),['queryKey','sources']);
 assert.deepEqual(Object.keys(raw[0].sources[0]).sort(),['authority','provider','title','url']);
 assert.equal(raw[0].sources[0].authority,'reference-only');
 first.cancel();assert.equal(db.size,1);
 const second=createPublicResearchDiscovery({fetcher,storage});assert.equal((await second.lookup(claim)).sources.length,1);assert.equal(calls,2);
 second.clear();assert.equal(db.size,0);
});

test('actual app fallback is after failed owner only; intake and known/local/native-held results do not dispatch',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('function queuePublicMaintenance(job,section,drafts=[]){'),end=app.indexOf('// A translated page',start);
 const sent=[],catalog=[];
 const invoke=new Function('fullSopOffline','syntheticPublic','documentDisallowsEgress','$','startPublicFor','jobs','cancelled','publicCatalog','readOrdinaryPublicLayoutOrigin','verifiedPublicSource','choosePublicResearchExcerpts',app.slice(start,end)+'return queuePublicMaintenance;')(
  false,false,()=>false,()=>({checked:true}),(...args)=>catalog.push(args),[],false,{researchCurrent:x=>sent.push(x),searchExcerpt:()=>{}},()=>true,()=>false,()=>[]);
 const a=input();invoke(a.job);assert.equal(sent.length,0);
 const drafts=[
  {u:{text:'source1'},a:{untranslated:false}},
  {u:{text:'source2'},a:{untranslated:true},remembered:'approved'},
  {u:{text:'source3'},a:{untranslated:true,sourceConflict:true}},
  {u:{text:'source4'},a:{untranslated:true,pageBoundRecovery:true}},
  {u:{text:'source5'},a:{untranslated:true},priorSeedReceipt:{}},
  {u:a.unit,a:a.failed}
 ];
 invoke(a.job,a.section,drafts);
 assert.deepEqual(sent.map(x=>x.unit),[a.unit]);assert.deepEqual(catalog[0][1],[drafts.at(-1)]);
 assert.match(app,/queuePublicMaintenance\(j,s,drafts\);/u);
});

test('actual typed search UI accepts any explicit named public manufacturer, no fallback glossary write',async t=>{
 const {initPublicCatalog}=await import('../src/public-catalog-ui.mjs');
 const map=new Map(),mem=new Map(),sent=[];
 const node=()=>({checked:false,value:'',children:[],textContent:'',addEventListener(){},replaceChildren(...a){this.children=a;},append(...a){this.children.push(...a);}});
 const $=k=>map.get(k)??(map.set(k,node()),map.get(k));
 for(const [k,v] of Object.entries({document:{createElement:node,createTextNode:s=>({text:s})},localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)},fetch:async(url,opt)=>{
  sent.push(new URL(url));return new Response(JSON.stringify(new URL(url).hostname==='api.crossref.org'?{message:{items:[]}}:{query:{search:[{title:'Oxford Instruments',pageid:42}]}}),{headers:{'content-type':'application/json'}});
 }})){const original=Object.getOwnPropertyDescriptor(globalThis,k);t.after(()=>{if(original)Object.defineProperty(globalThis,k,original);else delete globalThis[k];});Object.defineProperty(globalThis,k,{configurable:true,value:v});}
 const learned=[];const catalog=initPublicCatalog($,{onLearned:(...x)=>learned.push(x)});
 $('public-discovery-query').value='Oxford Instruments';await $('public-discovery-submit').onclick();
 assert.equal(sent.length,2);assert.equal($('public-discovery-results').children.length,1);
 assert.equal(new URL($('public-discovery-web').href).searchParams.get('q'),'Oxford Instruments');
 assert.equal(catalog.apply(new Map(),[],entry.sha256).has('Oxford Instruments'),false);
 assert.deepEqual(learned,[]);
});
