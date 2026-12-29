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
