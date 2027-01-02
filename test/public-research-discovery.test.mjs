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
 const [x,y]=await Promise.all([a,b]);assert.deepEqual(x,y);assert.equal(sent.length,3);
 assert.deepEqual(x.sources.map(r=>[r.authority,r.url]),[['reference-only','https://en.wikipedia.org/?curid=123']]);
 assert.deepEqual(x.unavailable,['crossref']);assert.ok(sent.every(([,opt])=>opt.credentials==='omit'&&opt.referrerPolicy==='no-referrer'));
 assert.ok(!JSON.stringify(x).includes('target'));
 await discovery.lookup(claim);assert.equal(sent.length,3);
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
 assert.equal(r.sources.length,1);assert.equal(calls,3);
 const raw=JSON.parse([...db.values()][0]);assert.match(raw[0].queryKey,/^[a-f0-9]{64}$/u);
 assert.deepEqual(Object.keys(raw[0]).sort(),['queryKey','sources']);
 assert.deepEqual(Object.keys(raw[0].sources[0]).sort(),['authority','provider','title','url']);
 assert.equal(raw[0].sources[0].authority,'reference-only');
 first.cancel();assert.equal(db.size,1);
 const second=createPublicResearchDiscovery({fetcher,storage});assert.equal((await second.lookup(claim)).sources.length,1);assert.equal(calls,3);
 second.clear();assert.equal(db.size,0);
});

test('actual app fallback is after failed owner only; intake and known/local/native-held results do not dispatch',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('function queuePublicMaintenance(job,section,drafts=[]){'),end=app.indexOf('// A translated page',start);
 const sent=[],catalog=[];
 const invoke=new Function('fullSopOffline','syntheticPublic','documentDisallowsEgress','$','startPublicFor','jobs','cancelled','publicCatalog','readOrdinaryPublicLayoutOrigin','verifiedPublicSource','choosePublicResearchExcerpts','termsFor',app.slice(start,end)+'return queuePublicMaintenance;')(
  false,false,()=>false,()=>({checked:true}),(...args)=>catalog.push(args),[],false,{researchCurrent:x=>sent.push(x),searchExcerpt:()=>{}},()=>true,()=>false,()=>[],()=>new Map());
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
 assert.equal(sent.length,3);assert.equal($('public-discovery-results').children.length,1);
 assert.equal(new URL($('public-discovery-web').href).searchParams.get('q'),'Oxford Instruments');
 assert.equal(catalog.apply(new Map(),[],entry.sha256).has('Oxford Instruments'),false);
 assert.deepEqual(learned,[]);
});

test('real provider response shape contributes exact bilingual span to usable screened draft, never approval',async()=>{
 const {resolvePublicResearchReading}=await import('../src/public-research-discovery.mjs');
 const {screenPublicReferenceReading}=await import('../src/core.mjs');
 const a=input();a.unit.text=a.unit.orig='Inspect the impedance matching network in the plasma chamber.';
 const calls=[];
 const discovery=createPublicResearchDiscovery({fetcher:async(url)=>{
  const u=new URL(url);calls.push(u);
  if(u.hostname==='api.tavily.com')return new Response(JSON.stringify({results:[]}),{headers:{'content-type':'application/json'}});
  if(u.hostname==='api.crossref.org')return new Response(JSON.stringify({message:{items:[]}}),{headers:{'content-type':'application/json'}});
  assert.equal(u.searchParams.get('generator'),'search');assert.equal(u.searchParams.get('gsrsearch'),a.unit.text);
  return new Response(JSON.stringify({query:{pages:[{pageid:314,ns:0,title:'Impedance matching network',langlinks:[{lang:'zh',title:'阻抗匹配网络'}],extract:'An impedance matching network may be used in a plasma chamber.'}]}}),{headers:{'content-type':'application/json'}});
 }});
 const claim=prepareCurrentPublicResearch(a);
 const terms=new Map(),screen=raw=>screenPublicReferenceReading(a.unit.text,raw,terms,{fromPage:false});
 const result=await resolvePublicResearchReading({receipt:claim,discovery,raw:'檢查電漿腔室中的 impedance matching network。',screen,current:()=>true,direct:async()=>null});
 assert.equal(result?.text,'檢查電漿腔室中的 阻抗匹配網路。');
 assert.equal(result.kind,'public-bilingual-reference');assert.equal(result.reviewOnly,true);assert.ok(!Object.hasOwn(result,'verifiedProcedure'));
 const {tryTargetRepair}=await import('../src/upload-coverage.mjs');
 const draft=await tryTargetRepair({source:a.unit.text,draft:{text:a.unit.text,untranslated:true},maintenance:false,eligible:true,current:()=>result.current(),alternate:()=>({text:result.text,issue:'public-research-reading-draft'}),accept:()=>true});
 assert.equal(draft.untranslated,false);assert.equal(draft.review,true);assert.equal(draft.verifiedProcedure,false);assert.equal(draft.text,result.text);
 assert.equal(calls.length,3);await discovery.lookup(claim);assert.equal(calls.length,3);
 a.unit.text='changed';assert.equal(result.current(),false);
});

test('no source discovery result or slow unavailable provider never blocks independent usable direct translation',async()=>{
 const {resolvePublicResearchReading}=await import('../src/public-research-discovery.mjs');
 const a=input(),claim=prepareCurrentPublicResearch(a);
 let finish;const waiting=new Promise(r=>finish=r);let directCalled=0;
 const discovery=createPublicResearchDiscovery({fetcher:async()=>{await waiting;return new Response(JSON.stringify({query:{pages:[]}}),{headers:{'content-type':'application/json'}});}});
 const result=await resolvePublicResearchReading({receipt:claim,discovery,raw:null,screen:value=>value==='先進電漿阻抗匹配網路'?value:null,current:()=>true,direct:async()=>{directCalled++;return '先進電漿阻抗匹配網路';}});
 assert.equal(result?.text,'先進電漿阻抗匹配網路');assert.equal(result.kind,'direct-alternate');assert.equal(directCalled,1);
 finish();await discovery.lookup(claim);
 const noHit=createPublicResearchDiscovery({fetcher:async()=>new Response(JSON.stringify({query:{pages:[]}}),{headers:{'content-type':'application/json'}})});
 const missing=await resolvePublicResearchReading({receipt:claim,discovery:noHit,raw:null,screen:()=>null,current:()=>true,direct:async()=>null});
 assert.equal(missing,null,'never invent targets for truly unavailable sources');
});

test('retrieved title alone cannot translate a conflicting or contextless sense',async()=>{
 const {resolvePublicResearchReading}=await import('../src/public-research-discovery.mjs');
 const a=input();a.unit.text=a.unit.orig='Inspect the impedance matching network in the plasma chamber.';
 const claim=prepareCurrentPublicResearch(a),discovery=createPublicResearchDiscovery({fetcher:async url=>new Response(JSON.stringify(new URL(url).hostname==='api.crossref.org'?{message:{items:[]}}:{query:{pages:[{pageid:314,ns:0,title:'Impedance matching network',langlinks:[{lang:'zh',title:'阻抗匹配网络'}],extract:'A network for radio frequency antenna broadcasting.'}]}}),{headers:{'content-type':'application/json'}})});
 assert.equal(await resolvePublicResearchReading({receipt:claim,discovery,raw:'檢查 impedance matching network。',screen:v=>v.includes('網路')?v:null,current:()=>true}),null);
});

test('actual body pipeline tries local native and already-computed natural reading before online, and exposes only review draft',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const local=app.indexOf('const prior=a,local=typeof localPrimaryReading');
 const native=app.indexOf('const native=await nativeFallback.translate(source,failed',local);
 const online=app.indexOf('const online=await publicTechnicalReference',native);
 const generic=app.indexOf('const assisted=await publicCatalog.researchReading',online);
 assert.ok(local>0&&local<native&&native<online&&online<generic);
 assert.match(app.slice(generic,generic+3000),/public-research-reading-draft/u);
 assert.match(app.slice(generic,generic+3000),/if\(a!==prior\)\{fallbackCurrent=same;cacheableFresh=false;\}/u);
});

test('optional keyless general web search sends only eligible query; retains public cited href as evidence, never target',async()=>{
 const sent=[],db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
 const q='Edwards nEXT 85 turbopump',claim=prepareNamedPublicResearch({query:q,explicit:true});
 const discovery=createPublicResearchDiscovery({storage,fetcher:async(url,opts)=>{
  sent.push({url,opts});
  const results=[{title:'Edwards nEXT 85 turbopump official documentation',url:'https://www.edwardsvacuum.com/en/product/next',content:'NOT STORED',target:'WRONG'},
   {title:q,url:'http://www.example.org/insecure'},{title:q,url:'https://example.org@localhost/unsafe'},{title:q,url:'https://127.0.0.1/private'},{title:'Unrelated article',url:'https://example.org/irrelevant'}];
  return new Response(JSON.stringify(new URL(url).hostname==='api.tavily.com'?{results}:{}),{headers:{'content-type':'application/json'}});
 }});
 const r=await discovery.lookup(claim),web=sent.find(x=>x.url==='https://api.tavily.com/search');
 assert.deepEqual(r.sources,[{title:'Edwards nEXT 85 turbopump official documentation',url:'https://www.edwardsvacuum.com/en/product/next',authority:'reference-only',provider:'tavily'}]);
 assert.equal(web.opts.method,'POST');assert.equal(web.opts.headers['X-Tavily-Access-Mode'],'keyless');assert.deepEqual(JSON.parse(web.opts.body),{query:q});assert.equal(web.opts.credentials,'omit');assert.equal(web.opts.referrerPolicy,'no-referrer');assert.equal(web.opts.redirect,'error');assert.ok(!('Authorization' in web.opts.headers));
 const retained=[...db.values()][0];assert.doesNotMatch(retained,/NOT STORED|WRONG/);
 await discovery.lookup(claim);assert.equal(sent.length,3);
 const reopened=createPublicResearchDiscovery({storage,fetcher:()=>assert.fail('citation already available')});assert.deepEqual((await reopened.lookup(claim)).sources,r.sources);
});
test('keyless 429 disables only keyless lane for current session; no retries, independent sources continue',async()=>{
 const hosts=[];
 const discovery=createPublicResearchDiscovery({fetcher:async(url)=>{
  const host=new URL(url).hostname;hosts.push(host);
  if(host==='api.tavily.com')return new Response('{}',{status:429,headers:{'content-type':'application/json','Retry-After':'900'}});
  return new Response(JSON.stringify(host==='api.crossref.org'?{message:{items:[{DOI:'10.1234/test',title:['Oxford Instruments vacuum']}]}}:{}),{headers:{'content-type':'application/json'}});
 }});
 const a=prepareNamedPublicResearch({query:'Oxford Instruments vacuum',explicit:true}),b=prepareNamedPublicResearch({query:'Oxford Instruments plasma',explicit:true});
 const r=await discovery.lookup(a);assert.equal(r.sources.length,1);assert.deepEqual(r.unavailable,['tavily']);
 const next=await discovery.lookup(b);assert.equal(next.sources.length,1);assert.deepEqual(next.unavailable,['tavily']);
 assert.equal(hosts.filter(x=>x==='api.tavily.com').length,1);assert.equal(hosts.filter(x=>x==='api.crossref.org').length,2);
});
test('optional keyless CORS failure does not delay direct local translation or give false authority',async()=>{
 const {resolvePublicResearchReading}=await import('../src/public-research-discovery.mjs');
 const a=input(),claim=prepareCurrentPublicResearch(a);
 const discovery=createPublicResearchDiscovery({fetcher:async url=>{if(new URL(url).hostname==='api.tavily.com')throw new TypeError('CORS failed');return new Response('{}',{headers:{'content-type':'application/json'}});}});
 const direct=await resolvePublicResearchReading({receipt:claim,discovery,raw:null,screen:x=>x==='先進電漿阻抗匹配網路'?x:null,current:()=>true,direct:async()=> '先進電漿阻抗匹配網路'});
 assert.equal(direct?.text,'先進電漿阻抗匹配網路');assert.equal(direct.reviewOnly,true);
 assert.deepEqual((await discovery.lookup(claim)).unavailable,['tavily']);
});

test('automatic explicit named field permits the failed public term only, not private document content or known results',async()=>{
 const sent=[],q='vacuum chamber calibration',a=input();
 a.job.file.name='ordinary.docx';a.job.doc.fileDigest='b'.repeat(64);a.unit.text=a.unit.orig='Technical term: '+q;
 a.originCurrent=()=>false;a.section.units.push({text:'Password: fiction',orig:'Password: fiction'},{text:'Serial number: ZX-7781',orig:'Serial number: ZX-7781'});
 const named=prepareCurrentPublicResearch(a);assert.ok(named);assert.equal(named.query,q);
 const discovery=createPublicResearchDiscovery({fetcher:async(url,opts)=>{sent.push({url,body:opts.body});return new Response('{}',{headers:{'content-type':'application/json'}});}});
 await discovery.lookup(named);assert.equal(sent.length,3);
 assert.ok(sent.every(x=>!JSON.stringify(x).includes('fiction')&&!JSON.stringify(x).includes('ZX-7781')&&!JSON.stringify(x).includes('ordinary.docx')&&!JSON.stringify(x).includes('Technical term')));
 assert.equal(prepareCurrentPublicResearch({...a,known:new Map([[q,'已知']])}),null);
 assert.equal(prepareCurrentPublicResearch({...a,failed:{untranslated:false}}),null);
 const old=a.unit.text;a.unit.text=a.unit.orig='Manufacturer: Oxford Instruments';assert.equal(prepareCurrentPublicResearch(a)?.query,'Oxford Instruments');
 a.unit.text=a.unit.orig='Model: Edwards nEXT 85';assert.equal(prepareCurrentPublicResearch(a)?.query,'Edwards nEXT 85');
 a.unit.text=a.unit.orig='Technical term: employee ID 123';assert.equal(prepareCurrentPublicResearch(a),null);
 a.unit.text=a.unit.orig='Some private unpublished passage';assert.equal(prepareCurrentPublicResearch(a),null);
 a.unit.text=a.unit.orig=old;a.job.file.name='confidential.docx';assert.equal(prepareCurrentPublicResearch(a),null);
 assert.equal(await discovery.lookup(named),null);
});

test('ordinary failed named source publishes actual Crossref result immediately while optional unrelated provider remains pending',async()=>{
 const {renderText,parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const q='vacuum chamber calibration',a=input();a.job.file.name='ordinary.docx';a.job.doc.fileDigest='b'.repeat(64);a.unit.text=a.unit.orig='Technical term: '+q;a.originCurrent=()=>false;
 a.section.units.push({text:'Password: fiction',orig:'Password: fiction'},{text:'Serial number: ZX-7781',orig:'Serial number: ZX-7781'});
 const terms=parseGlossary(defaultTerms('fab'));a.known=terms;
 a.failed=await renderText(a.unit.text,terms,async()=> 'unverified word sequence',{bodyPrintedRole:true,nativePageLines:a.section.units.map(u=>u.text)});assert.equal(a.failed.untranslated,true);
 const claim=prepareCurrentPublicResearch(a);assert.ok(claim);assert.equal(claim.query,q);
 let release;const optional=new Promise(r=>{release=r;}),sent=[],progress=[];let done=false;
 const response=x=>new Response(JSON.stringify(x),{headers:{'content-type':'application/json'}});
 const discovery=createPublicResearchDiscovery({fetcher:async(url,opts)=>{
  sent.push({url,body:opts.body});const host=new URL(url).hostname;
  if(host==='api.tavily.com'){await optional;return new Response('{}',{status:429,headers:{'content-type':'application/json'}});}
  if(host==='api.crossref.org')return response({message:{items:[{DOI:'10.1234/design.1',title:['Vacuum chamber calibration testing']}]}});
  return response({});
 }});
 const pending=discovery.lookup(claim,r=>progress.push(r)).then(r=>{done=true;return r;});
 // Yield only to currently runnable mock provider completions, not an
 // arbitrary duration or a real network wait.
 try{
  await new Promise(r=>setImmediate(r));
  assert.equal(done,false);assert.ok(progress.some(r=>r.sources.some(x=>x.title==='Vacuum chamber calibration testing')));
  assert.equal(discovery.records().filter(x=>x.title==='Vacuum chamber calibration testing').length,1);
  assert.equal(sent.filter(x=>new URL(x.url).hostname==='api.crossref.org').length,1);
  assert.ok(sent.every(x=>!JSON.stringify(x).includes('fiction')&&!JSON.stringify(x).includes('ZX-7781')&&!JSON.stringify(x).includes('ordinary.docx')));
 }finally{release();}
 const final=await pending;assert.equal(final.sources.length,1);assert.deepEqual(final.unavailable,['tavily']);assert.equal(done,true);
});

test('actual failed-owner route retains legacy exact bibliography when modern public admission is absent and requests all distinct typed terms',async()=>{
 const {readFile}=await import('node:fs/promises'),{choosePublicResearchExcerpts}=await import('../src/public-excerpt-research.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('function queuePublicMaintenance(job,section,drafts=[]){'),end=app.indexOf('// A translated page',start),sent=[],typed=[];
 let acceptModern=false;
 const run=new Function('fullSopOffline','syntheticPublic','documentDisallowsEgress','$','startPublicFor','jobs','cancelled','publicCatalog','readOrdinaryPublicLayoutOrigin','verifiedPublicSource','choosePublicResearchExcerpts','termsFor',app.slice(start,end)+'return queuePublicMaintenance;')(
  false,false,()=>false,()=>({checked:true}),()=>{},[],false,{researchCurrent:x=>{if(acceptModern){sent.push(x);return Promise.resolve();}return null;},searchExcerpt:x=>typed.push(x)},()=>acceptModern,()=>true,choosePublicResearchExcerpts,()=>new Map());
 const a=input(),phrase='Inspect the graphite electrode in the oxide etch chamber.';
 a.job.doc.fileDigest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';a.unit.text=a.unit.orig=phrase;
 run(a.job,a.section,[{u:a.unit,a:a.failed}]);assert.equal(sent.length,0);assert.deepEqual(typed.map(x=>[x.text,x.discoverTerm]),[[phrase,undefined]]);
 typed.length=0;acceptModern=true;run(a.job,a.section,[{u:a.unit,a:a.failed}]);assert.equal(sent.length,1);assert.equal(typed.length,0,'same exact source query should not use both routes');
 acceptModern=false;sent.length=0;a.unit.text=a.unit.orig='Plasma etch chamber: defect reduction, defect analysis, defect classification, and vacuum seal.';
 run(a.job,a.section,[{u:a.unit,a:a.failed}]);assert.deepEqual(typed.map(x=>x.discoverTerm).sort(),['defect analysis','defect classification','defect reduction','vacuum seal']);
 typed.length=0;run(a.job,a.section,[{u:a.unit,a:{untranslated:false}}]);assert.deepEqual(typed,[]);
});

test('current named Office owner has native source custody without a PDF page number',async()=>{
 const {bindLocalStructuredOfficeSource}=await import('../src/office-source-registry.mjs');
 const q='vacuum chamber calibration',a=input(),sent=[];
 a.job.file={name:'ordinary.docx',size:456};a.job.doc.fileDigest='b'.repeat(64);
 const rows=['Technical term: '+q,'Vendor P/N: HT179080D','Serial number: ZX-7781','Password: fiction'];
 const units=rows.map(source=>({text:source,orig:source}));a.section={label:'Word 正文 · 1–4',units};a.job.doc.sections=[a.section];a.unit=units[0];a.originCurrent=()=>false;
 assert.equal(prepareCurrentPublicResearch(a),null,'no authenticated native owner before bind');
 bindLocalStructuredOfficeSource(a.job.doc,units.map((unit,i)=>({unit,source:rows[i],identity:i,native:true,current:()=>true,write:()=>true})),'docx');
 assert.equal(a.section.p,undefined,'Office source sections do not have PDF geometry/page numbers');
 const claim=prepareCurrentPublicResearch(a);assert.ok(claim);assert.equal(claim.query,q);
 assert.equal(prepareCurrentPublicResearch({...a,unit:units[2]}),null);
 assert.equal(prepareCurrentPublicResearch({...a,unit:units[3]}),null);
 const discovery=createPublicResearchDiscovery({fetcher:async(url,opts)=>{sent.push({url,body:opts.body});return new Response('{}',{headers:{'content-type':'application/json'}});}});
 await discovery.lookup(claim);assert.equal(sent.length,3);assert.ok(sent.every(x=>!JSON.stringify(x).includes('fiction')&&!JSON.stringify(x).includes('ZX-7781')&&!JSON.stringify(x).includes('ordinary.docx')));
 const next=prepareCurrentPublicResearch(a);assert.ok(next);a.section.p=1;assert.equal(await discovery.lookup(next),null,'a fabricated PDF page revokes Office ownership');delete a.section.p;
 const third=prepareCurrentPublicResearch(a);assert.ok(third);a.section.units=[...units];assert.equal(await discovery.lookup(third),null,'replaced native unit array revokes source custody');
});
