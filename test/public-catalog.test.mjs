import test from 'node:test';
import assert from 'node:assert/strict';
import {searchPublicCatalog,validSku,mergeVerifiedCatalog,renderablePublicRows,applyCatalogFacts} from '../src/public-catalog.mjs';
const vendor='https://www.foamtecintlwcc.com', link=vendor+'/product/ht4580d/';
const candidate={id:3219,title:'HT4580D',url:link,subtype:'product'};
const product={id:3219,title:{rendered:'HT4580D'},link,content:{protected:false,rendered:'<p>800 Diamond Grit</p>\n'}};
const replies=(...rows)=>async (url,opts)=>{
 assert.equal(new URL(url).origin,vendor);
 assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error'); assert.equal(opts.referrerPolicy,'no-referrer');
 return new Response(JSON.stringify(rows.shift()),{headers:{'content-type':'application/json'}});
};
test('reject raw text, unapproved queries and missing permission before network', async ()=>{
 const no=async()=>assert.fail('unexpected connection');
 for(const input of ['HT4580D private','/HT4580D','HT4580D\nsecret','LAM 4520','HT4580D?foo','HT4580D\n',' HT4580D'])assert.equal(validSku(input),null);
 await assert.rejects(searchPublicCatalog({sku:'HT4580D',approved:false},no));
 await assert.rejects(searchPublicCatalog({sku:'file.pdf',approved:true},no));
});
test('find exact public SKU via search, then independently verify product record and material',async()=>{
 const result=await searchPublicCatalog({sku:'HT4580D',approved:true},replies([{...candidate,title:'HT4580D-10'},candidate],product));
 assert.deepEqual(result,{sku:'HT4580D',grit:800,material:'diamond',zh:'800 Grit 鑽石研磨墊',source:link});
 assert.deepEqual(mergeVerifiedCatalog([result],result),[result]);
 assert.equal(renderablePublicRows([result,{...result,source:'https://untrusted.test/'}]).length,1);
});
test('reject suffix, foreign URL, unverified spec and duplicate exact records',async()=>{
 for(const rows of [[{...candidate,title:'HT4580D-10'}],[{...candidate,url:'https://untrusted.test/'}],[candidate,{...candidate,id:3220}]])assert.equal(await searchPublicCatalog({sku:'HT4580D',approved:true},replies(rows)),null);
 for(const p of [{...product,title:{rendered:'HT4580D-10'}},{...product,content:{protected:false,rendered:'<p>800 Diamond Grit</p><p>silicon</p>'}},{...product,content:{protected:true,rendered:'<p>800 Diamond Grit</p>'}}])assert.equal(await searchPublicCatalog({sku:'HT4580D',approved:true},replies([candidate],p)),null);
});
test('reuse checked names only where explicit document supplier, SKU, material and grit agree',async()=>{
 const fact=await searchPublicCatalog({sku:'HT4580D',approved:true},replies([candidate],product));
 const sections=(...text)=>[{units:text.map(x=>({text:x}))}];
 const original=new Map();
 assert.equal(applyCatalogFacts(original,sections('Foamtec International','HT4580D 800 Grit Diamond ScrubPAD'),[fact]).get('ht4580d'),'800 Grit 鑽石研磨墊（HT4580D）');
 for(const lines of [['HT4580D 800 Grit Diamond ScrubPAD'],['Foamtec International','HT4580D 360 Grit Diamond ScrubPAD'],['Foamtec International','HT4580D-10 800 Grit Diamond ScrubPAD'],['Foamtec International','HT4580D 800 Grit Diamond ScrubBELT'],['Foamtec International','HT4580D 800 Grit Diamond ScrubPAD','HT4580D 360 Grit Diamond ScrubPAD']]) assert.equal(applyCatalogFacts(original,sections(...lines),[fact]).size,0);
 assert.equal(applyCatalogFacts(original,sections('Foamtec International','HT4580D ScrubPAD'),[fact]).get('ht4580d'),'800 Grit 鑽石研磨墊（HT4580D）');
 const conflict=applyCatalogFacts(new Map([['ht4580d','360 號']]),sections('Foamtec International','HT4580D 360 Grit Diamond ScrubPAD'),[fact]);
 assert.equal(conflict.has('ht4580d'),false);
 assert.equal(conflict.conflicts.has('ht4580d'),true);
 assert.equal(original.size,0);
});

test('find current official manual links only; reject sibling model or injected URL',async()=>{
 const {discoverPublicManuals}=await import('../src/public-catalog.mjs');
 const url=vendor+'/wp-content/uploads/2023/09/lam-4520-oxide-etch.pdf';
 const row={slug:'lam-4520-oxide-etch',source_url:url,mime_type:'application/pdf'};
 const fetcher=replies([row,{...row,slug:'lam-4520xle-oxide-etch'},{...row,source_url:'https://untrusted.test/not.pdf'}]);
 assert.deepEqual(await discoverPublicManuals({model:'LAM 4520',approved:true},fetcher),[{name:row.slug,url}]);
 await assert.rejects(discoverPublicManuals({model:'LAM 4520 private',approved:true},async()=>assert.fail('network')));
});

test('local-only suggestions require a printed supplier and recognized use, keep full SKU and never export raw context',async()=>{
 const {suggestPublicQueries}=await import('../src/public-catalog.mjs');
 const sections=(...texts)=>[{units:texts.map(text=>({text}))}];
 const fields=suggestPublicQueries(sections('Confidential for display only','Foamtec International','Vacuum Chamber: LAM 4520 oxide etch chamber','(1) HT4580D-10 800 Grit Diamond ScrubPAD','ACME HT1111 Internal login keypad','(1) HT4754 UltraSOLV Sponge'));
 assert.deepEqual(fields,{models:['LAM 4520'],skus:['HT4580D-10']});
 assert.deepEqual(suggestPublicQueries(sections('AMAT 5200','HT4580D Diamond ScrubPAD')),{models:[],skus:[]});
 assert.deepEqual(suggestPublicQueries(sections('Foamtec International','LAM 4520XLE 5','not a sku: HT4580D','HT4580D1 800 Grit Diamond ScrubPAD'),['HT4580D1']),{models:['LAM 4520XLE'],skus:[]});
});

test('recognizes the public AMAT 5500 TxZ platform variant without accepting arbitrary private suffixes',async()=>{
 const {suggestPublicQueries,validModel,discoverPublicManuals}=await import('../src/public-catalog.mjs');
 const sections=(...t)=>[{units:t.map(text=>({text}))}];
 assert.deepEqual(suggestPublicQueries(sections('Foamtec International','AMAT 5500 TxZ chamber','AMAT 5500 TxZ chamber procedure')), {models:['AMAT 5500 TXZ'],skus:[]});
 assert.equal(validModel('AMAT 5500 PROJECT ALPHA'),null);
 assert.equal(validModel('AMAT 5500 TXZ secret'),null);
 const hit={slug:'amat-5500-txz-example',source_url:vendor+'/wp-content/uploads/2023/09/amat-5500-txz-example.pdf',mime_type:'application/pdf'};
 assert.deepEqual(await discoverPublicManuals({model:'AMAT 5500 TXZ',approved:true},async(url,opts)=>{
  assert.equal(new URL(url).searchParams.get('search'),'amat-5500-txz');
  return replies([hit,{...hit,slug:'amat-5500-txzx-example'}])(url,opts);
 }),[{name:hit.slug,url:hit.source_url}]);
});

test('official manual evidence cache accepts only exact model and links, keeps no text, and expires',async()=>{
 const {renderablePublicManualHistory}=await import('../src/public-catalog.mjs');
 const now= Date.UTC(2026,11,13);
 const hit={name:'lam-4520-oxide-etch',url:vendor+'/wp-content/uploads/2023/09/lam-4520-oxide-etch.pdf',fullText:'private'};
 const a={model:'LAM 4520',checkedAt:now,links:[hit,{...hit,name:'lam-4520xle-oxide-etch'},{...hit,url:'https://evil.test/a.pdf'}],private:'never retained'};
 assert.deepEqual(renderablePublicManualHistory([a],now),[{model:a.model,checkedAt:now,links:[{name:hit.name,url:hit.url}]}]);
 assert.deepEqual(renderablePublicManualHistory([a],now+8*86400000),[]);
 assert.deepEqual(renderablePublicManualHistory([{...a,checkedAt:now+1000},{...a,links:[]}],now),[]);
});

test('type exact public abrasive tips separately and flag a contradictory abrasive rather than replacing it',async()=>{
 const {suggestPublicQueries}=await import('../src/public-catalog.mjs');
 const probe=async(sku,id,abrasive)=>{
  const link=vendor+'/product/'+sku.toLowerCase()+'/';
  return searchPublicCatalog({sku,approved:true},replies([{id,title:sku,subtype:'product',url:link}],{id,title:{rendered:sku},link,content:{protected:false,rendered:'<p>Rigid Large Dual Tip with Angle, 5.5 inch Handle 800 '+abrasive+' Grit</p>\n'}}));
 };
 const carbide=await probe('HT179080',3123,'SiC'),diamond=await probe('HT179080D',3141,'Diamond');
 assert.equal(carbide?.zh,'800 Grit 碳化矽研磨頭');
 assert.equal(diamond?.zh,'800 Grit 鑽石研磨頭');
 assert.equal(carbide?.kind,'TIP');
 assert.equal(diamond?.kind,'TIP');
 const doc=[{units:['Foamtec International','HT179080 800 Grit Diamond ScrubTIP','HT179080D 800 Grit Diamond ScrubTIP'].map(text=>({text}))}];
 assert.deepEqual(suggestPublicQueries(doc).skus,['HT179080','HT179080D']);
 const terms=applyCatalogFacts(new Map(),doc,[carbide,diamond]);
 assert.equal(terms.has('ht179080'),false);
 assert.ok(terms.conflicts.has('ht179080'));
 assert.equal(terms.get('ht179080d'),'800 Grit 鑽石研磨頭（HT179080D）');
 assert.equal(terms.conflicts.has('ht179080d'),false);
 const freshOffline=applyCatalogFacts(new Map(),doc,[]);
 assert.ok(freshOffline.conflicts.has('ht179080'),'catch the printed conflict even if the public API has not answered');
 assert.equal(freshOffline.get('ht179080d'),'800 Grit 鑽石研磨頭（HT179080D）');
 const wrongKind=[{units:[{text:'Foamtec International'},{text:'HT179080D 800 Grit Diamond ScrubPAD'}]}];
 assert.ok(applyCatalogFacts(new Map(),wrongKind,[diamond]).conflicts.has('ht179080d'));
 assert.throws(()=>mergeVerifiedCatalog([diamond],{...diamond,kind:undefined,zh:'800 Grit 鑽石研磨墊'}),/conflict/u);
});
