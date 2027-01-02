import test from 'node:test';
import assert from 'node:assert/strict';
import {initPublicCatalog} from '../src/public-catalog-ui.mjs';
import {preflightPublicMaintenanceQueries} from '../src/public-excerpt-research.mjs';

const registered=[
 '4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f',
 '0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a',
 '165a2166ea9a43845734524ad03aeea8474becbdb2cded4d0d540d30cae1e48b',
 'bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67',
 '2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8',
 '055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',
 '80a9dbd7c3b4c7e74c3508572c1fb9231078e355896fdf477b501792a64c307e',
 'da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680',
];
const terms=['defect analysis','defect classification','defect inspection','defect reduction','vacuum seal'];
const asDocument=(documentDigest)=>{
 const generic='The semiconductor chamber is used to evaluate preclean wafer process uniformity.';
 const sections=[{units:[...terms.map(x=>({text:'Semiconductor plasma etch chamber '+x+' inspection.'})),{text:generic}]}];
 const typed=preflightPublicMaintenanceQueries(documentDigest,sections);
 assert.equal(typed.length,5);
 return {typed,generic:{documentDigest,sections,page:1,text:generic}};
};
const res=()=>new Response(JSON.stringify({message:{items:[]}}),{headers:{'content-type':'application/json'}});
async function withUi(fn){
 const restore=new Map(), nodes=new Map(), listeners=new Map();
 const set=(k,v)=>{restore.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value:v,writable:true,configurable:true});};
 const node=()=>({textContent:'',replaceChildren(){},append(){},addEventListener(){}});
 const storage=new Map(),requests=[],net={onLine:true};
 let release;
 const gate=new Promise(r=>{release=r;});
 set('document',{createElement:node,createTextNode:node});
 set('navigator',net);
 set('addEventListener',(type,callback)=>listeners.set(type,callback));
 set('localStorage',{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)});
 set('fetch',async url=>{
  const u=new URL(url);assert.equal(u.hostname,'api.crossref.org');
  requests.push(u.searchParams.get('query.bibliographic'));await gate;return res();
 });
 const $=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
 try{await fn({ui:initPublicCatalog($),requests,release,net,listeners,$});}
 finally{release();for(const [k,d] of restore)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}
}
test('eight registered manuals drain all 40 scoped lookups fairly, plus a generic lookup, exactly once',async()=>{
 await withUi(async({ui,requests,release})=>{
   const docs=registered.map(asDocument);
   const calls=docs.flatMap(d=>d.typed.map(t=>ui.searchExcerpt(t)));
   calls.push(ui.searchExcerpt(docs.at(-1).generic));
   calls.push(ui.searchExcerpt(docs[0].typed[0])); // exact duplicate
   calls.push(ui.searchExcerpt({...docs[0].typed[1],documentDigest:'0'.repeat(64)}));
   release();
   await Promise.all(calls);
   assert.equal(requests.length,41,'eligible searches cannot vanish even when the first response holds the queue');
   assert.deepEqual(terms.map(x=>requests.filter(q=>q===x+' semiconductor wafer plasma etch').length),[8,8,8,8,8]);
   assert.ok(requests.indexOf(docs.at(-1).generic.text)>=0&&requests.slice(requests.indexOf(docs.at(-1).generic.text)+1).some(q=>q!==docs.at(-1).generic.text),'generic lookup is independently dispatched while typed work remains');
 });
});
test('preflight calls queued offline resume online; cancellation discards undispatched work',async()=>{
 await withUi(async({ui,requests,release,net,listeners})=>{
   const d=asDocument(registered[0]);
   net.onLine=false;
   const a=ui.searchExcerpt(d.typed[0]);
   assert.equal(requests.length,0);
   net.onLine=true;listeners.get('online')?.();
   release();await a;
   assert.equal(requests.length,1,'verified offline work resumes with no second upload');
   net.onLine=false;const b=ui.searchExcerpt(d.typed[1]);
   ui.stopPending();await b;
   net.onLine=true;listeners.get('online')?.();
   assert.equal(requests.length,1,'canceled work stays canceled');
 });
});
test('all distinct failed public excerpts survive old edition count budgets and do not block other editions or typed work',async()=>{
 await withUi(async({ui,requests,release,net,listeners,$})=>{
   const a=asDocument(registered[0]),b=asDocument(registered[1]);
   const full=Array.from({length:19},(_,i)=>'The semiconductor chamber has a distinct public inspection reference '+(i+1)+'.');
   for(const text of full)a.generic.sections[0].units.push({text});
   net.onLine=false;
   const work=full.map(text=>ui.searchExcerpt({...a.generic,text}));
   assert.match($('public-excerpt-status').textContent,/尚未查詢/u);
   work.push(ui.searchExcerpt({...a.generic,text:full.at(-1)}),...a.typed.map(x=>ui.searchExcerpt(x)),ui.searchExcerpt(b.generic));
   net.onLine=true;listeners.get('online')?.();
   release();await Promise.all(work);
   assert.equal(requests.length,full.length+a.typed.length+1);
   assert.ok(full.every(text=>requests.filter(q=>q===text).length===1));
   assert.ok(requests.indexOf(b.generic.text)<full.length,'different edition must not wait out unrelated queued work');
 });
});
