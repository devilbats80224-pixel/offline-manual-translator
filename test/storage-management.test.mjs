import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {describeLocalStorage, formatStorageSize, selectStorageCategory, clearStorageCategory} from '../src/storage-management.mjs';

test('inventory reads exact registered keys; distinguishes unavailable from empty', ()=>{
 const calls=[];
 const view=describeLocalStorage(()=>({getItem(k){calls.push(k);return k==='paperflow.cache'?'中a':null;}}),['paperflow.cache','paperflow.optional']);
 assert.deepEqual(calls,['paperflow.cache','paperflow.optional']);
 assert.deepEqual(describeLocalStorage(()=>({getItem:()=> '中a'}),['owned','owned']),{bytes:4,items:1});
 assert.deepEqual(view,{bytes:4,items:1});
 assert.deepEqual(describeLocalStorage(()=>({getItem:()=>null}),['only']),{bytes:0,items:0});
 assert.equal(describeLocalStorage(()=>{throw Error('blocked');},['only']),null);
 assert.match(formatStorageSize(2048),/2.*KiB/u);
});
test('one flat storage panel has exactly three choices and one ordinary cleanup button',async()=>{
 const html=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 const pane=html.slice(html.indexOf('<section id="storage-management"'),html.indexOf('<section data-utility="relations"'));
 assert.deepEqual([...pane.matchAll(/name="storage-category" value="([^"]+)"/gu)].map(m=>m[1]),['cache','history','memory']);
 assert.match(pane,/value="cache" checked/u);assert.equal((pane.match(/id="storage-clear-selected"/gu)??[]).length,1);
 for(const k of ['cache','history','memory'])assert.match(pane,new RegExp('id="storage-impact-'+k+'"[^>]*>[^<]*</small>','u'));
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/cache:\{warning:'[^']*原始檔[^']*不受影響/u);assert.match(app,/history:\{warning:'[^']*原始檔和詞庫不變/u);assert.match(app,/memory:\{warning:'[^']*內建共用詞庫、原始檔及已存譯文不變/u);assert.match(html,/id="storage-shared-estimate"/u);
 assert.equal((html.match(/id="storage-open"/gu)??[]).length,1);
});
test('one intentional category cleanup has one confirmation and never affects other categories',async()=>{
 const calls=[],actions=Object.fromEntries(['cache','history','memory'].map(k=>[k,{warning:k,run:async()=>{calls.push(k);return k+' cleared';}}]));
 assert.equal(selectStorageCategory([{value:'cache',checked:true},{value:'memory',checked:false}]),'cache');
 let approvals=0;assert.equal(await clearStorageCategory('cache',{actions,confirmAction:k=>{approvals++;assert.equal(k,'cache');return true;}}),'cache cleared');
 assert.deepEqual(calls,['cache']);assert.equal(approvals,1);
 assert.match(await clearStorageCategory('memory',{actions,confirmAction:()=>false}),/取消/u);
 assert.match(await clearStorageCategory('history',{actions,busy:()=>true,confirmAction:()=>{throw Error('must not prompt');}}),/稍後/u);
 assert.deepEqual(calls,['cache']);
 assert.equal(await clearStorageCategory('memory',{actions,busy:kind=>kind!=='memory',confirmAction:()=>true}),'memory cleared');assert.deepEqual(calls,['cache','memory']);
});

test('selective settings inventory removes only clicked exact local record and cancellation changes nothing',async t=>{
 const {mountLocalMemoryInventory}=await import('../src/storage-management.mjs');
 const make=()=>({children:[],value:'',textContent:'',append(...a){this.children.push(...a);},replaceChildren(...a){this.children=a;},addEventListener(_event,fn){this.input=fn;}});
 const map=new Map(),$=id=>map.get(id)??(map.set(id,make()),map.get(id)),old=Object.getOwnPropertyDescriptor(globalThis,'document');
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:make}});t.after(()=>{if(old)Object.defineProperty(globalThis,'document',old);else delete globalThis.document;});
 let rows=[{label:'本機核准',source:'Alpha',target:'甲',action:{id:'alpha'}},{label:'本機草稿',source:'Beta',target:'乙',action:{id:'beta'}}],confirmed=false,removed=[];
 const ui=mountLocalMemoryInventory({lookup:$,readRows:()=>rows,confirmAction:()=>confirmed,remove:async row=>{removed.push(row.action.id);rows=rows.filter(x=>x!==row);}});
 ui.render();assert.equal($('local-memory-list').children.length,2);
 await $('local-memory-list').children[0].children[1].onclick();assert.deepEqual(removed,[]);
 confirmed=true;$('local-memory-search').value='beta';$('local-memory-search').input();
 assert.equal($('local-memory-list').children.length,1);
 await $('local-memory-list').children[0].children[1].onclick();assert.deepEqual(removed,['beta']);assert.equal(rows[0].action.id,'alpha');
});

test('mobile header centers navigation; complete backup is the first visible settings action',async()=>{
 const html=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 assert.match(html,/\.app-header \.utility-toolbar button\{display:inline-flex;align-items:center;justify-content:center;text-align:center;/u);
 const start=html.indexOf('<section id="storage-management"'),a=html.indexOf('id="portable-backup-export"',start),b=html.indexOf('id="portable-backup-import"',start),c=html.indexOf('<fieldset class="storage-choices">',start);
 assert.ok(start<a&&a<b&&b<c);assert.match(html,/匯出完整備份<\/button>/u);assert.match(html,/匯入完整備份<input id="portable-backup-import"/u);
 assert.equal((html.match(/id="portable-backup-export"/gu)??[]).length,1);assert.equal((html.match(/id="portable-backup-import"/gu)??[]).length,1);
});
