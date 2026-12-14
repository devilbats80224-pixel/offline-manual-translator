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
 const doc=initPublicCatalog($);
 const digest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
 const text='Inspect the graphite electrode for plasma etch.';
 const sections=[{units:[{text}]}];
 await doc.searchExcerpt({documentDigest:'f'.repeat(64),sections,page:1,text});
 assert.equal(sent.length,0,'unknown source may not send the text');
 await doc.searchExcerpt({documentDigest:digest,sections,page:1,text});
 assert.equal(sent.length,1);
 assert.equal(new URL(sent[0].url).searchParams.get('query.bibliographic'),text);
 assert.equal($( 'public-excerpt-status').textContent,'找到來源，已補進本機詞庫。');
 assert.ok(!mem.get(publicEvidenceKey).includes(text),'must not retain the raw public query in the glossary');
 const restarted=initPublicCatalog($);
 assert.equal(restarted.apply(new Map(),sections,digest).get('graphite electrode'),'石墨電極');
 await restarted.searchExcerpt({documentDigest:digest,sections,page:1,text});
 assert.equal(sent.length,1,'same confirmed research does not query again');
 $('public-catalog-clear').onclick();
 assert.equal(restarted.apply(new Map(),sections,digest).has('graphite electrode'),false);
 assert.equal(mem.has(publicEvidenceKey),false);
});
