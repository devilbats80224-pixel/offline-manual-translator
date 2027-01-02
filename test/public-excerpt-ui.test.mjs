import test from 'node:test';
import assert from 'node:assert/strict';
import {initPublicCatalog} from '../src/public-catalog-ui.mjs';
import {publicEvidenceKey} from '../src/public-excerpt-research.mjs';

test('the website searches and learns a public term without a click, then reopens it locally',async(t)=>{
 const mem=new Map(),elements=new Map(),sent=[];
 const el=()=>({checked:false,textContent:'',children:[],addEventListener(){},replaceChildren(...nodes){this.children=nodes;},append(...nodes){this.children.push(...nodes);}});
 const $=id=>elements.get(id)??(elements.set(id,el()),elements.get(id));
 const original=new Map(['document','localStorage','fetch'].map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
 t.after(()=>{for(const [name,d] of original){if(d)Object.defineProperty(globalThis,name,d);else delete globalThis[name];}});
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:el,createTextNode:text=>({text})}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}});
 Object.defineProperty(globalThis,'fetch',{configurable:true,value:async (url,options)=>{
  sent.push({url,options});
  return new Response(JSON.stringify({message:{items:[{DOI:'10.1234/evidence',title:['Graphite electrode performance in plasma etch'],publisher:'Synthetic test'}]}}),{headers:{'content-type':'application/json'}});
 }});
 const learned=[];
 const doc=initPublicCatalog($,{onLearned:(digest,sections)=>learned.push([digest,sections])});
 const digest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
 const text='Inspect the graphite electrode for plasma etch.';
 const sections=[{units:[{text}]}];
 await doc.searchExcerpt({documentDigest:'f'.repeat(64),sections,page:1,text});
 assert.equal(sent.length,0,'unknown source may not send the text');
 await doc.searchExcerpt({documentDigest:digest,sections,page:1,text});
 assert.equal(sent.length,1);
 assert.deepEqual(learned,[[digest,sections]],'confirmed public terms must wake the unfinished translation, not only update the glossary');
 assert.equal(new URL(sent[0].url).searchParams.get('query.bibliographic'),text);
 assert.equal($( 'public-excerpt-status').textContent,'找到來源，已保存文獻線索；不自動核准譯法。');
 assert.ok(!mem.get(publicEvidenceKey).includes(text),'must not retain the raw public query in the glossary');
 const restarted=initPublicCatalog($);
 assert.equal(restarted.apply(new Map(),sections,digest).get('graphite electrode'),'石墨電極');
 await restarted.searchExcerpt({documentDigest:digest,sections,page:1,text});
 assert.equal(sent.length,1,'same confirmed research does not query again');
 $('public-catalog-clear').onclick();
 assert.equal(restarted.apply(new Map(),sections,digest).get('graphite electrode'),'石墨電極','clearing references does not erase built-in reviewed technical terms');
 assert.equal(mem.has(publicEvidenceKey),false);
});

test('a slow lookup does not drop the next public passage; duplicates and unverified documents never dispatch',async(t)=>{
 const mem=new Map(),elements=new Map(),sent=[];
 const el=()=>({checked:false,textContent:'',children:[],addEventListener(){},replaceChildren(...nodes){this.children=nodes;},append(...nodes){this.children.push(...nodes);}});
 const $=id=>elements.get(id)??(elements.set(id,el()),elements.get(id));
 const original=new Map(['document','localStorage','fetch'].map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
 t.after(()=>{for(const [name,d] of original){if(d)Object.defineProperty(globalThis,name,d);else delete globalThis[name];}});
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:el,createTextNode:text=>({text})}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}});
 const firstSeen=Promise.withResolvers(),release=Promise.withResolvers();
 Object.defineProperty(globalThis,'fetch',{configurable:true,value:async (url)=>{
  sent.push(new URL(url).searchParams.get('query.bibliographic'));
  if(sent.length===1){firstSeen.resolve();await release.promise;}
  return new Response(JSON.stringify({message:{items:[]}}),{headers:{'content-type':'application/json'}});
 }});
 const doc=initPublicCatalog($),digest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
 const phrases=['Check the graphite electrode in the etch chamber.','Check optical emission spectroscopy by the plasma chamber.','Confirm the final plasma etch chamber label.'];
 const sections=phrases.map(text=>({units:[{text}]}));
 const search=(i,documentDigest=digest)=>doc.searchExcerpt({documentDigest,sections,page:i+1,text:phrases[i]});
 const first=search(0);
 await firstSeen.promise;
 const second=search(1),same=search(1),third=search(2),unverified=search(2,'f'.repeat(64));
 assert.deepEqual(sent,[phrases[0]],'only one outbound lookup may be in flight');
 release.resolve();
 await Promise.all([first,second,same,third,unverified]);
 assert.deepEqual(sent,phrases,'every distinct valid passage is kept; duplicate and unverified source never dispatch');
});

test('disabling automatic search discards queued passages and the active response cannot repopulate the glossary',async(t)=>{
 const mem=new Map(),elements=new Map(),sent=[];
 const el=()=>({checked:false,textContent:'',children:[],addEventListener(){},replaceChildren(...nodes){this.children=nodes;},append(...nodes){this.children.push(...nodes);}});
 const $=id=>elements.get(id)??(elements.set(id,el()),elements.get(id));
 const descriptors=new Map(['document','localStorage','fetch'].map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
 t.after(()=>{for(const [name,d] of descriptors){if(d)Object.defineProperty(globalThis,name,d);else delete globalThis[name];}});
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:el,createTextNode:text=>({text})}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}});
 const started=Promise.withResolvers(),release=Promise.withResolvers();
 Object.defineProperty(globalThis,'fetch',{configurable:true,value:async url=>{
  sent.push(new URL(url).searchParams.get('query.bibliographic'));started.resolve();
  await release.promise;
  return new Response(JSON.stringify({message:{items:[{DOI:'10.1234/evidence',title:['Graphite electrode performance in plasma etch']}]}}),{headers:{'content-type':'application/json'}});
 }});
 const doc=initPublicCatalog($),documentDigest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
 const phrases=['Inspect graphite electrode performance in plasma etch.','Check optical emission spectroscopy in plasma etch.'];
 const sections=phrases.map(text=>({units:[{text}]}));
 const first=doc.searchExcerpt({documentDigest,sections,page:1,text:phrases[0]});
 await started.promise;
 const next=doc.searchExcerpt({documentDigest,sections,page:2,text:phrases[1]});
 $('public-auto').checked=false;
 $('public-auto').onchange();
 await next;
 release.resolve();
 await first;
 assert.deepEqual(sent,[phrases[0]]);
 assert.equal(mem.has(publicEvidenceKey),false);
});

test('three vetted new terms in one paragraph are searched once each and reused after reload',async(t)=>{
 const mem=new Map(),els=new Map(),sent=[];
 const node=()=>({checked:false,textContent:'',dataset:{},children:[],setAttribute(k,v){if(k==='data-evidence-authority')this.dataset.evidenceAuthority=v;},addEventListener(){},replaceChildren(...nodes){this.children=nodes;},append(...nodes){this.children.push(...nodes);}});
 const $=key=>els.get(key)??(els.set(key,node()),els.get(key));
 const descriptors=new Map(['document','localStorage','fetch'].map(n=>[n,Object.getOwnPropertyDescriptor(globalThis,n)]));
 t.after(()=>{for(const [key,value] of descriptors){if(value)Object.defineProperty(globalThis,key,value);else delete globalThis[key];}});
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:node,createTextNode:text=>({text})}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}});
 Object.defineProperty(globalThis,'fetch',{configurable:true,value:async(url)=>{
  const query=new URL(url).searchParams.get('query.bibliographic');
  const term=query.replace(' semiconductor wafer plasma etch','');sent.push(term);
  return new Response(JSON.stringify({message:{items:[{DOI:'10.1234/'+term.replaceAll(' ','-'),title:[term+' in semiconductor wafer plasma etching']}]}}),{headers:{'content-type':'application/json'}});
 }});
 const {preflightPublicMaintenanceQueries}=await import('../src/public-excerpt-research.mjs');
 const documentDigest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
 const text='In the semiconductor plasma etch chamber, compare defect reduction, defect analysis, and defect classification.';
 const sections=[{units:[{text},{text}]}];
 const queries=preflightPublicMaintenanceQueries(documentDigest,sections);
 assert.deepEqual(queries.map(x=>x.discoverTerm),['defect reduction','defect analysis','defect classification']);
 const ui=initPublicCatalog($);
 await Promise.all([...queries,...queries].map(q=>ui.searchExcerpt(q)));
 assert.deepEqual(sent,queries.map(x=>x.discoverTerm));
 const visible=$('public-excerpt-results').children;
 assert.ok(visible.some(row=>row.dataset.evidenceAuthority==='reference-only'&&row.children.some(item=>typeof item==='string'&&item.includes('defect reduction'))),'each completed candidate has a durable visible non-approval status independent of the shared queue status');
 const restarted=initPublicCatalog($);
 const peer='f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677';
 assert.deepEqual([...restarted.apply(new Map(),sections,peer).keys()],sent);
 assert.equal(restarted.apply(new Map(),[{units:[{text:'Textile fabric defect classification'}]}],peer).size,0);
 assert.equal(restarted.apply(new Map(),sections,'f'.repeat(64)).size,0);
 assert.ok(!mem.get(publicEvidenceKey).includes(text));
});

test('explicit isolated contextual receiver does not read shared catalog, preferences or evidence; old offline flags remain compatible',async t=>{
 const calls=[],elements=new Map(),el=()=>({checked:false,textContent:'',children:[],addEventListener(){},replaceChildren(...nodes){this.children=nodes;},append(...nodes){this.children.push(...nodes);}}),$=id=>elements.get(id)??(elements.set(id,el()),elements.get(id));
 const originals=new Map(['document','localStorage','fetch'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));t.after(()=>{for(const [k,d] of originals){if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}});
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:el,createTextNode:text=>({text})}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem(k){calls.push(['get',k]);return null;},setItem(k){calls.push(['set',k]);},removeItem(k){calls.push(['remove',k]);}}});Object.defineProperty(globalThis,'fetch',{configurable:true,value:()=>{calls.push(['fetch']);throw Error('network denied');}});
 const isolated=initPublicCatalog($,{allowNetwork:false,allowStorage:false});const sections=[{units:[{text:'Check the HT2345 part and chamber.'}]}];isolated.updateDocument(sections);isolated.startFor(sections);await isolated.searchExcerpt({documentDigest:'a'.repeat(64),sections,page:1,text:sections[0].units[0].text});isolated.apply(new Map(),sections,'a'.repeat(64));$('public-auto').onchange();$('public-lookup').onclick();$('public-catalog-clear').onclick();assert.deepEqual(calls,[]);
 initPublicCatalog($,{allowNetwork:false});assert.ok(calls.some(([kind])=>kind==='get'));assert.ok(calls.every(([kind])=>kind==='get'));
});

test('fixed ordinary catalog has no checkbox and ignores an obsolete saved off preference',async t=>{
 const mem=new Map([['paperflow.verified-public-catalog.v1.auto.enabled','off']]),elements=new Map(),sent=[];
 const el=()=>({textContent:'',children:[],addEventListener(){},replaceChildren(...nodes){this.children=nodes;},append(...nodes){this.children.push(...nodes);}});
 const $=id=>{assert.notEqual(id,'public-auto','fixed workflow must not even access a checkbox');return elements.get(id)??(elements.set(id,el()),elements.get(id));};
 const originals=new Map(['document','localStorage','fetch'].map(name=>[name,Object.getOwnPropertyDescriptor(globalThis,name)]));
 t.after(()=>{for(const [name,d] of originals){if(d)Object.defineProperty(globalThis,name,d);else delete globalThis[name];}});
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:el,createTextNode:text=>({text})}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}});
 Object.defineProperty(globalThis,'fetch',{configurable:true,value:async url=>{sent.push(url);return new Response(JSON.stringify({message:{items:[]}}),{headers:{'content-type':'application/json'}});}});
 const catalog=initPublicCatalog($,{fixedAutomatic:true});
 const documentDigest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82',text='Inspect graphite electrode performance in plasma etch.';
 await catalog.searchExcerpt({documentDigest,sections:[{units:[{text}]}],page:1,text});assert.equal(sent.length,1);
 const offline=initPublicCatalog($,{fixedAutomatic:true,allowNetwork:false,allowStorage:false});await offline.searchExcerpt({documentDigest,sections:[{units:[{text}]}],page:1,text});assert.equal(sent.length,1);
});
